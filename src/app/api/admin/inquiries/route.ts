import { NextResponse } from 'next/server';
import { database, requireAdmin } from '@/lib/server/db';
import { apiError } from '@/lib/server/http';
export async function GET() {
  try {
    await requireAdmin();
    const { data, error } = await database()
      .from('inquiries')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) throw error;
    return NextResponse.json({ inquiries: data }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    return apiError(error);
  }
}
