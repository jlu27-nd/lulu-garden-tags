import { NextResponse } from 'next/server';
import { database, requireAdmin } from '@/lib/server/db';
import { apiError, jsonBody, sameOrigin } from '@/lib/server/http';
import { getSettings, settingsSchema } from '@/lib/server/settings';
export async function GET() {
  try {
    await requireAdmin();
    return NextResponse.json(
      { settings: await getSettings() },
      { headers: { 'Cache-Control': 'no-store' } },
    );
  } catch (error) {
    return apiError(error);
  }
}
export async function PUT(request: Request) {
  try {
    sameOrigin(request);
    const actor = await requireAdmin();
    const input = await jsonBody(request, settingsSchema);
    const { error } = await database()
      .from('shop_settings')
      .upsert({ id: 'store', value: input, updated_at: new Date().toISOString() });
    if (error) throw error;
    await database()
      .from('audit_log')
      .insert({
        actor_id: actor.id,
        action: 'settings_updated',
        detail: {
          manufacturingApproved: input.manufacturingApproved,
          pricingApproved: input.pricingApproved,
        },
      });
    return NextResponse.json({ saved: true });
  } catch (error) {
    return apiError(error);
  }
}
