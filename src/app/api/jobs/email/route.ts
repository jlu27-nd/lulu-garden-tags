import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { database } from '@/lib/server/db';
import { apiError, ServiceError } from '@/lib/server/http';
export async function GET(request: Request) {
  try {
    if (
      !process.env.CRON_SECRET ||
      request.headers.get('authorization') !== `Bearer ${process.env.CRON_SECRET}`
    )
      throw new ServiceError('Unauthorized', 401);
    if (!process.env.RESEND_API_KEY || !process.env.RESEND_FROM_EMAIL)
      throw new ServiceError('Transactional email is not configured.', 503);
    const db = database();
    const { data: jobs, error } = await db.rpc('claim_email_jobs');
    if (error) throw error;
    const resend = new Resend(process.env.RESEND_API_KEY);
    let sent = 0;
    for (const job of jobs || []) {
      const shipping = job.kind === 'shipping_confirmation';
      const result = await resend.emails.send(
        {
          from: process.env.RESEND_FROM_EMAIL,
          to: job.recipient,
          subject: shipping
            ? `Your LuLu order ${job.payload.reference} is on its way`
            : `LuLu order ${job.payload.reference} received`,
          text: shipping
            ? `Your garden tags have been handed to the carrier. Track your shipment: ${job.payload.trackingUrl || 'Tracking will update shortly.'}`
            : `Thank you for your order. Your reference is ${job.payload.reference}. We will review your design before manufacturing. Track your order at ${process.env.NEXT_PUBLIC_SITE_URL}/track-order using this email address.`,
        },
        { idempotencyKey: `lulu-email-${job.id}` },
      );
      if (result.error)
        await db.from('email_outbox').update({ last_error: result.error.name }).eq('id', job.id);
      else {
        const { error: saveError } = await db
          .from('email_outbox')
          .update({ sent_at: new Date().toISOString(), last_error: null })
          .eq('id', job.id);
        if (saveError) throw saveError;
        sent++;
      }
    }
    return NextResponse.json({ sent });
  } catch (error) {
    return apiError(error);
  }
}
