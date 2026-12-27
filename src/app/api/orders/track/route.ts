import { NextResponse } from 'next/server';
import { z } from 'zod';
import { database } from '@/lib/server/db';
import { apiError, jsonBody, sameOrigin, ServiceError } from '@/lib/server/http';
import { rateLimit } from '@/lib/server/rate-limit';
import { publicStatus } from '@/lib/server/order-state';
const schema = z.object({ reference: z.string().trim().min(5).max(50), email: z.email().max(254) });
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    await rateLimit(request, 'tracking', 8, 300);
    const input = await jsonBody(request, schema);
    const { data: order, error } = await database()
      .from('orders')
      .select('id,reference,status,created_at')
      .eq('reference', input.reference.toUpperCase())
      .ilike('email', input.email.replaceAll('%', '\\%').replaceAll('_', '\\_'))
      .single();
    if (error || !order)
      throw new ServiceError('We could not find an order with those details.', 404);
    const { data: shipment } = await database()
      .from('shipments')
      .select('tracking_number,tracking_url,carrier,tracking_status')
      .eq('order_id', order.id)
      .maybeSingle();
    return NextResponse.json(
      {
        order: {
          reference: order.reference,
          status: publicStatus(order.status),
          createdAt: order.created_at,
          trackingNumber: shipment?.tracking_number || null,
          trackingUrl: shipment?.tracking_url || null,
          carrier: shipment?.carrier || null,
          trackingStatus: shipment?.tracking_status || null,
        },
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return apiError(error);
  }
}
