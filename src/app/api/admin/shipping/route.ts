import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireAdmin } from '@/lib/server/db';
import { apiError, jsonBody, sameOrigin } from '@/lib/server/http';
import { shippingRates, purchaseLabel, refreshTracking } from '@/lib/server/shipping';
const schema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('rates'), orderId: z.uuid() }),
  z.object({
    action: z.literal('label'),
    orderId: z.uuid(),
    rateId: z.string().min(1).max(200),
    confirmPurchase: z.literal(true),
  }),
  z.object({ action: z.literal('tracking'), orderId: z.uuid() }),
]);
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    await requireAdmin();
    const input = await jsonBody(request, schema);
    if (input.action === 'rates')
      return NextResponse.json({ rates: await shippingRates(input.orderId) });
    if (input.action === 'label')
      return NextResponse.json({ shipment: await purchaseLabel(input.orderId, input.rateId) });
    return NextResponse.json({ shipment: await refreshTracking(input.orderId) });
  } catch (error) {
    return apiError(error);
  }
}
