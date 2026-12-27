import 'server-only';
import Stripe from 'stripe';
import { z } from 'zod';
import { createHash, randomUUID } from 'node:crypto';
import { configSchema, assessDesign } from '@/lib/design';
import { illustrationIds, getIllustration } from '@/lib/illustrations';
import { database } from './db';
import { commerceReady, getSettings } from './settings';
import { ServiceError } from './http';
import { manufacturingColorRequests } from './manufacturing-colors';
export const checkoutSchema = z.object({
  items: z
    .array(z.object({ design: configSchema, quantity: z.number().int().min(1).max(100) }))
    .min(1)
    .max(30),
  email: z.email().optional(),
  requestId: z.uuid(),
});
export function stripeClient() {
  if (!process.env.STRIPE_SECRET_KEY)
    throw new ServiceError('Secure checkout is not connected yet.', 503);
  return new Stripe(process.env.STRIPE_SECRET_KEY);
}
export async function createCheckout(input: z.infer<typeof checkoutSchema>) {
  if (
    input.items.some((item) =>
      assessDesign(item.design).some((issue) => issue.severity === 'error'),
    )
  )
    throw new ServiceError(
      'One or more lines are too long to read comfortably. Please shorten them in your design.',
    );
  const settings = await getSettings();
  if (!commerceReady(settings))
    throw new ServiceError(
      'The shop is preparing to take orders. Your design is saved in your cart; no payment has been taken.',
      503,
    );
  const db = database();
  for (const item of input.items) {
    if ((illustrationIds as readonly string[]).includes(item.design.illustrationId)) {
      const artwork = getIllustration(item.design.illustrationId);
      const snapshot = item.design.illustrationSnapshot;
      if (
        !snapshot ||
        snapshot.id !== artwork.id ||
        snapshot.label !== artwork.label ||
        snapshot.category !== artwork.category ||
        JSON.stringify(snapshot.paths) !== JSON.stringify(artwork.paths)
      )
        throw new ServiceError(
          'This illustration needs approval. Reopen the designer and review the current preview before checkout.',
          409,
        );
      item.design = configSchema.parse({
        ...item.design,
        illustrationSnapshot: {
          id: artwork.id,
          label: artwork.label,
          category: artwork.category,
          paths: [...artwork.paths],
        },
      });
    } else {
      const { data: artwork, error } = await db
        .from('illustrations')
        .select('id,label,category,svg_path')
        .eq('id', item.design.illustrationId)
        .eq('enabled', true)
        .single();
      if (error || !artwork)
        throw new ServiceError('An illustration is no longer available. Please edit this design.');
      const approved = {
        id: artwork.id,
        label: artwork.label,
        category: artwork.category,
        paths: [artwork.svg_path],
      };
      const snapshot = item.design.illustrationSnapshot;
      if (
        !snapshot ||
        snapshot.id !== approved.id ||
        snapshot.label !== approved.label ||
        snapshot.category !== approved.category ||
        JSON.stringify(snapshot.paths) !== JSON.stringify(approved.paths)
      )
        throw new ServiceError(
          'An illustration has changed since you approved this design. Reopen the designer and review the updated preview before checkout.',
          409,
        );
      item.design = configSchema.parse({ ...item.design, illustrationSnapshot: approved });
    }
  }
  const quantity = input.items.reduce((sum, item) => sum + item.quantity, 0);
  if (quantity > 100)
    throw new ServiceError('For more than 100 tags, please use the bulk order form.');
  const fingerprint = createHash('sha256')
    .update(JSON.stringify(input.items) + (input.email || ''))
    .digest('hex');
  const { data: orderId, error: draftError } = await db.rpc('create_order_draft', {
    p_id: randomUUID(),
    p_reference: `LULU-${randomUUID().slice(0, 8).toUpperCase()}`,
    p_request_id: input.requestId,
    p_fingerprint: fingerprint,
    p_email: input.email || null,
    p_subtotal: quantity * settings.unitPriceCents,
    p_manufacturing: {
      approvedGeometryAsset: settings.approvedGeometryAsset,
      nozzleDiameterMm: settings.nozzleDiameterMm,
      minStrokeMm: settings.minStrokeMm,
      printer: 'Bambu Lab H2S',
      mountingProfile: 'Coupon E',
      colorRequests: manufacturingColorRequests(input.items),
      baseThicknessMm: 5,
      raisedHeightMm: 0.8,
    },
    p_checkout: {
      shippingCents: settings.flatShippingCents,
      taxEnabled: process.env.STRIPE_TAX_ENABLED === 'true',
    },
    p_items: input.items.map((item) => ({ ...item, unit_price_cents: settings.unitPriceCents })),
  });
  if (draftError)
    throw new ServiceError(
      'This checkout could not be started. Refresh your cart and try again.',
      409,
    );
  const { data: order, error } = await db
    .from('orders')
    .select('*,order_items(*)')
    .eq('id', orderId)
    .single();
  if (error || !order) throw error || new Error('Order missing');
  const stripe = stripeClient();
  if (order.stripe_session_id) {
    const existing = await stripe.checkout.sessions.retrieve(order.stripe_session_id);
    if (existing.status === 'open' && existing.url) return existing.url;
    throw new ServiceError(
      'This checkout has already ended. Return to your cart to start a new checkout.',
      409,
    );
  }
  const origin = new URL(process.env.NEXT_PUBLIC_SITE_URL!).origin;
  const session = await stripe.checkout.sessions.create(
    {
      mode: 'payment',
      client_reference_id: orderId,
      customer_email: input.email,
      metadata: { order_id: orderId },
      shipping_address_collection: { allowed_countries: ['US'] },
      automatic_tax: { enabled: order.checkout_spec.taxEnabled === true },
      line_items: order.order_items.map(
        (item: {
          quantity: number;
          unit_price_cents: number;
          design: { line1: string; line2: string };
        }) => ({
          quantity: item.quantity,
          price_data: {
            currency: 'usd',
            unit_amount: item.unit_price_cents,
            product_data: {
              name: 'Personalized LuLu Garden Tag',
              description: `${item.design.line1} · ${item.design.line2}`,
            },
          },
        }),
      ),
      shipping_options: [
        {
          shipping_rate_data: {
            type: 'fixed_amount',
            fixed_amount: { amount: order.checkout_spec.shippingCents, currency: 'usd' },
            display_name: 'Standard shipping',
            tax_behavior: 'exclusive',
          },
        },
      ],
      success_url: `${origin}/order-confirmation?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/cart`,
    },
    { idempotencyKey: `checkout:${input.requestId}` },
  );
  const { error: updateError } = await db
    .from('orders')
    .update({ stripe_session_id: session.id })
    .eq('id', orderId)
    .eq('status', 'awaiting_payment');
  if (updateError) throw updateError;
  if (!session.url) throw new ServiceError('The payment provider could not open checkout.', 502);
  return session.url;
}
