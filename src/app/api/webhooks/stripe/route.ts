import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { stripeClient } from '@/lib/server/checkout';
import { database } from '@/lib/server/db';
import { apiError, ServiceError } from '@/lib/server/http';
export async function POST(request: Request) {
  try {
    const secret = process.env.STRIPE_WEBHOOK_SECRET;
    const signature = request.headers.get('stripe-signature');
    if (!secret) throw new ServiceError('Payment webhook is not configured.', 503);
    if (!signature) throw new ServiceError('Missing payment signature.', 400);
    let event: Stripe.Event;
    try {
      event = stripeClient().webhooks.constructEvent(await request.text(), signature, secret);
    } catch {
      throw new ServiceError('Invalid payment signature.', 400);
    }
    if (
      event.type === 'checkout.session.completed' ||
      event.type === 'checkout.session.async_payment_succeeded'
    ) {
      const session = event.data.object;
      if (session.payment_status === 'paid') {
        const orderId = session.metadata?.order_id;
        const email = session.customer_details?.email;
        if (!orderId || !email?.trim())
          throw new ServiceError('Payment is missing order details.', 422);
        if (
          !session.id ||
          !Number.isInteger(session.amount_subtotal) ||
          !Number.isInteger(session.amount_total) ||
          session.amount_subtotal === null ||
          session.amount_total === null ||
          session.amount_subtotal <= 0 ||
          session.amount_total < session.amount_subtotal ||
          session.currency !== 'usd'
        )
          throw new ServiceError('Payment amounts or currency are missing or invalid.', 422);
        const { error } = await database().rpc('fulfill_checkout', {
          p_event_id: event.id,
          p_session_id: session.id,
          p_order_id: orderId,
          p_subtotal: session.amount_subtotal,
          p_total: session.amount_total,
          p_currency: session.currency,
          p_email: email,
          p_payment_intent:
            typeof session.payment_intent === 'string'
              ? session.payment_intent
              : session.payment_intent?.id || null,
          p_shipping: session.collected_information?.shipping_details || null,
        });
        if (error) throw error;
      }
    }
    if (event.type === 'charge.refunded') {
      const charge = event.data.object;
      const paymentIntent =
        typeof charge.payment_intent === 'string'
          ? charge.payment_intent
          : charge.payment_intent?.id;
      if (paymentIntent) {
        const { error } = await database().rpc('record_refund', {
          p_event_id: event.id,
          p_payment_intent: paymentIntent,
          p_full: charge.refunded,
          p_amount: charge.amount_refunded,
        });
        if (error) throw error;
      }
    }
    return NextResponse.json({ received: true });
  } catch (error) {
    return apiError(error);
  }
}
