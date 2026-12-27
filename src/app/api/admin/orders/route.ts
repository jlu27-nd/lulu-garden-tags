import { NextResponse } from 'next/server';
import { z } from 'zod';
import { database, requireAdmin } from '@/lib/server/db';
import { apiError, jsonBody, sameOrigin, ServiceError } from '@/lib/server/http';
import { canTransition, orderStatuses } from '@/lib/server/order-state';
const schema = z.object({
  orderId: z.uuid(),
  from: z.enum(orderStatuses),
  to: z.enum(orderStatuses),
  note: z.string().trim().min(3).max(2000),
});
export async function GET() {
  try {
    await requireAdmin();
    const { data, error } = await database()
      .from('orders')
      .select('*,order_items(*),shipments(*)')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw error;
    return NextResponse.json({ orders: data }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return apiError(error);
  }
}
export async function PATCH(request: Request) {
  try {
    sameOrigin(request);
    const actor = await requireAdmin();
    const input = await jsonBody(request, schema);
    if (!canTransition(input.from, input.to))
      throw new ServiceError('This manufacturing step is not available.', 409);
    const { data, error } = await database().rpc('transition_order', {
      p_order_id: input.orderId,
      p_from: input.from,
      p_to: input.to,
      p_actor: actor.id,
      p_note: input.note,
    });
    if (error || !data)
      throw new ServiceError(
        'The order changed or this step requires a shipping label. Refresh and try again.',
        409,
      );
    return NextResponse.json({ updated: true });
  } catch (error) {
    return apiError(error);
  }
}
