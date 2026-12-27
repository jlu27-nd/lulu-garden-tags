import { NextResponse } from 'next/server';
import { database, requireAdmin } from '@/lib/server/db';
import { apiError, sameOrigin, ServiceError } from '@/lib/server/http';
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    await requireAdmin();
    const form = await request.formData();
    const file = form.get('file');
    if (!(file instanceof File) || file.size === 0 || file.size > 4 * 1024 * 1024)
      throw new ServiceError('Choose an asset up to 4 MB.');
    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !['stl', '3mf', 'step', 'stp', 'svg', 'pdf'].includes(extension))
      throw new ServiceError('Choose a CAD, 3MF, SVG, or PDF file.');
    const path = `assets/${crypto.randomUUID()}.${extension}`;
    const { error } = await database()
      .storage.from('manufacturing')
      .upload(path, file, {
        contentType: extension === 'svg' ? 'image/svg+xml' : 'application/octet-stream',
        upsert: false,
      });
    if (error) throw error;
    return NextResponse.json({
      path,
      validated: false,
      message: 'Asset stored privately. This upload does not approve its manufacturing geometry.',
    });
  } catch (error) {
    return apiError(error);
  }
}
