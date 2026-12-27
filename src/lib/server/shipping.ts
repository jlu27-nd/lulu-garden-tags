import 'server-only';
import { z } from 'zod';
import { database } from './db';
import { ServiceError } from './http';
const addressSchema = z.object({
  name: z.string().min(1),
  street1: z.string().min(1),
  street2: z.string().optional(),
  city: z.string().min(1),
  state: z.string().min(1),
  zip: z.string().min(1),
  country: z.string().length(2),
  phone: z.string().optional(),
  email: z.email().optional(),
});
const parcelSchema = z.object({
  length: z.string(),
  width: z.string(),
  height: z.string(),
  distance_unit: z.enum(['in', 'cm', 'mm']),
  weight: z.string(),
  mass_unit: z.enum(['lb', 'oz', 'g', 'kg']),
});
async function shippo(path: string, body?: unknown) {
  if (!process.env.SHIPPO_API_TOKEN) throw new ServiceError('Shipping is not connected yet.', 503);
  const response = await fetch(`https://api.goshippo.com${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `ShippoToken ${process.env.SHIPPO_API_TOKEN}`,
      'Content-Type': 'application/json',
      'Shippo-API-Version': '2018-02-08',
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(20000),
    cache: 'no-store',
  });
  if (!response.ok)
    throw new ServiceError('The shipping provider could not complete the request.', 502);
  return response.json();
}
export async function shippingRates(orderId: string) {
  const db = database();
  const { data: order } = await db
    .from('orders')
    .select('shipping_address,status')
    .eq('id', orderId)
    .single();
  if (!order || !['ready_to_ship'].includes(order.status))
    throw new ServiceError('Complete the quality check before arranging shipping.', 409);
  if (!process.env.SHIPPO_FROM_ADDRESS_JSON || !process.env.SHIPPO_PARCEL_JSON)
    throw new ServiceError(
      'Set the ship-from address and validated package dimensions first.',
      503,
    );
  const from = addressSchema.parse(JSON.parse(process.env.SHIPPO_FROM_ADDRESS_JSON));
  const parcel = parcelSchema.parse(JSON.parse(process.env.SHIPPO_PARCEL_JSON));
  const shipping = order.shipping_address;
  if (!shipping?.address) throw new ServiceError('This order has no shipping address.', 409);
  const to = addressSchema.parse({
    name: shipping.name,
    street1: shipping.address.line1,
    street2: shipping.address.line2 || '',
    city: shipping.address.city,
    state: shipping.address.state,
    zip: shipping.address.postal_code,
    country: shipping.address.country,
  });
  const shipment = await shippo('/shipments/', {
    address_from: from,
    address_to: to,
    parcels: [parcel],
    async: false,
  });
  const rates = z
    .array(
      z
        .object({
          object_id: z.string(),
          amount: z.string(),
          currency: z.string(),
          provider: z.string(),
          servicelevel: z.object({ name: z.string(), token: z.string() }),
        })
        .passthrough(),
    )
    .parse(shipment.rates || []);
  if (rates.length) {
    const { error } = await db
      .from('shipping_quotes')
      .upsert(rates.map((rate) => ({ rate_id: rate.object_id, order_id: orderId, detail: rate })));
    if (error) throw error;
  }
  return rates;
}
export async function purchaseLabel(orderId: string, rateId: string) {
  const db = database();
  const { data: order } = await db.from('orders').select('status').eq('id', orderId).single();
  if (!order || order.status !== 'ready_to_ship')
    throw new ServiceError('This order is not ready for a shipping label.', 409);
  const { data: rate } = await db
    .from('shipping_quotes')
    .select('*')
    .eq('order_id', orderId)
    .eq('rate_id', rateId)
    .single();
  if (!rate || Date.now() - Date.parse(rate.created_at) > 30 * 60 * 1000)
    throw new ServiceError('Get a fresh shipping quote before buying a label.', 409);
  // Reserve before the external purchase. Ambiguous timeouts require operator reconciliation rather than a second charge.
  const { error: reserveError } = await db
    .from('shipping_label_attempts')
    .insert({ order_id: orderId, rate_id: rateId });
  if (reserveError)
    throw new ServiceError(
      'A label purchase already exists for this order. Check Shippo before attempting another purchase.',
      409,
    );
  const transaction = await shippo('/transactions/', {
    rate: rateId,
    label_file_type: 'PDF',
    async: false,
  });
  const { error: attemptError } = await db
    .from('shipping_label_attempts')
    .update({ transaction_id: transaction.object_id, state: transaction.status })
    .eq('order_id', orderId);
  if (attemptError) throw attemptError;
  if (transaction.status !== 'SUCCESS')
    throw new ServiceError(
      'The label is not ready. Review this transaction in Shippo before retrying.',
      502,
    );
  const record = {
    order_id: orderId,
    shippo_transaction_id: transaction.object_id,
    carrier: rate.detail.provider,
    tracking_number: transaction.tracking_number,
    tracking_url: transaction.tracking_url_provider,
    label_url: transaction.label_url,
    tracking_status: 'PRE_TRANSIT',
  };
  const { error } = await db.from('shipments').insert(record);
  if (error) throw error;
  return record;
}
export async function refreshTracking(orderId: string) {
  const db = database();
  const { data: shipment } = await db
    .from('shipments')
    .select('*')
    .eq('order_id', orderId)
    .single();
  if (!shipment) throw new ServiceError('No shipment exists for this order.', 404);
  const transaction = await shippo(
    `/transactions/${encodeURIComponent(shipment.shippo_transaction_id)}`,
  );
  const status =
    typeof transaction.tracking_status === 'string'
      ? transaction.tracking_status
      : transaction.tracking_status?.status;
  const { error } = await db
    .from('shipments')
    .update({
      tracking_status: status || shipment.tracking_status,
      updated_at: new Date().toISOString(),
    })
    .eq('order_id', orderId);
  if (error) throw error;
  return { ...shipment, tracking_status: status || shipment.tracking_status };
}
