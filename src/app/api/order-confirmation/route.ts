import { NextResponse } from 'next/server';
import { database } from '@/lib/server/db';
import { apiError, ServiceError } from '@/lib/server/http';
import { rateLimit } from '@/lib/server/rate-limit';
export async function GET(request: Request) {
  try {
    await rateLimit(request, 'confirmation', 20);
    const sessionId = new URL(request.url).searchParams.get('session_id');
    if (!sessionId || !/^cs_(test_|live_)?[a-zA-Z0-9]{10,200}$/.test(sessionId))
      throw new ServiceError('A valid checkout session is required.');
    const { data, error } = await database()
      .from('orders')
      .select('reference,status')
      .eq('stripe_session_id', sessionId)
      .single();
    if (error || !data)
      throw new ServiceError('Your payment is still being checked. Please try again shortly.', 404);
    return NextResponse.json(
      {
        reference: data.reference,
        paid: data.status !== 'awaiting_payment' && data.status !== 'cancelled',
        status: data.status,
      },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return apiError(error);
  }
}
