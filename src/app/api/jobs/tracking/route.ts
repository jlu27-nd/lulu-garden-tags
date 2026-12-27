import { NextResponse } from 'next/server';
import { database } from '@/lib/server/db';
import { refreshTracking } from '@/lib/server/shipping';
import { apiError, ServiceError } from '@/lib/server/http';
export async function GET(request: Request) {
  try {
    if (
      !process.env.CRON_SECRET ||
      request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`
    )
      throw new ServiceError('Unauthorized', 401);
    const db = database();
    const { data: orders, error } = await db
      .from('orders')
      .select('id')
      .eq('status', 'shipped')
      .order('updated_at')
      .limit(30);
    if (error) throw error;
    let updated = 0;
    for (const order of orders || []) {
      const shipment = await refreshTracking(order.id);
      if (shipment.tracking_status === 'DELIVERED') {
        const { error: transitionError } = await db.rpc('transition_order', {
          p_order_id: order.id,
          p_from: 'shipped',
          p_to: 'delivered',
          p_actor: null,
          p_note: 'Delivery confirmed by authenticated Shippo API poll',
        });
        if (transitionError) throw transitionError;
      }
      await db.from('orders').update({ updated_at: new Date().toISOString() }).eq('id', order.id);
      updated++;
    }
    return NextResponse.json({ updated });
  } catch (error) {
    return apiError(error);
  }
}
