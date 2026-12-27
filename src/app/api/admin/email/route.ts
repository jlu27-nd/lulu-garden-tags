import { NextResponse } from 'next/server';
import { z } from 'zod';
import { database, requireAdmin } from '@/lib/server/db';
import { apiError, jsonBody, sameOrigin, ServiceError } from '@/lib/server/http';
const retrySchema = z.object({
  jobId: z.uuid(),
  confirmNoDelivery: z.literal(true),
  note: z.string().trim().min(3).max(1000),
});
export async function GET() {
  try {
    await requireAdmin();
    const { data, error } = await database()
      .from('email_outbox')
      .select('id,order_id,kind,recipient,attempts,lease_until,sent_at,last_error,created_at')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw error;
    return NextResponse.json({ emails: data }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return apiError(error);
  }
}
export async function PATCH(request: Request) {
  try {
    sameOrigin(request);
    const actor = await requireAdmin();
    const input = await jsonBody(request, retrySchema);
    const { data, error } = await database().rpc('retry_email_job', {
      p_id: input.jobId,
      p_actor: actor.id,
      p_note: input.note,
    });
    if (error || !data)
      throw new ServiceError(
        'Only an unsent, previously attempted message with no active send lease can be queued again. Refresh the list.',
        409,
      );
    return NextResponse.json({ queued: true });
  } catch (error) {
    return apiError(error);
  }
}
