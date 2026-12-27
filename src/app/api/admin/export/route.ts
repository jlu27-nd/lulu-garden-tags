import { database, requireAdmin } from '@/lib/server/db';
import { apiError, ServiceError } from '@/lib/server/http';
import { configSchema, renderTagSvg } from '@/lib/design';
export async function GET(request: Request) {
  try {
    await requireAdmin();
    const id = new URL(request.url).searchParams.get('item');
    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) throw new ServiceError('Choose an order item.');
    const { data, error } = await database()
      .from('order_items')
      .select('design')
      .eq('id', id)
      .single();
    if (error || !data) throw new ServiceError('Order item not found.', 404);
    return new Response(renderTagSvg(configSchema.parse(data.design)), {
      headers: {
        'Content-Type': 'image/svg+xml',
        'Content-Disposition': `attachment; filename="DEVELOPMENT-proof-${id}.svg"`,
        'Cache-Control': 'no-store',
        'Content-Security-Policy': "sandbox; default-src 'none'; style-src 'unsafe-inline'",
      },
    });
  } catch (error) {
    return apiError(error);
  }
}
