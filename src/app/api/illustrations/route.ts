import { NextResponse } from 'next/server';
import { database, databaseConfigured } from '@/lib/server/db';
export async function GET() {
  if (!databaseConfigured()) return NextResponse.json({ illustrations: [] });
  const { data, error } = await database()
    .from('illustrations')
    .select('id,label,category,species,genera,families,svg_path')
    .eq('enabled', true)
    .limit(300);
  return NextResponse.json({ illustrations: error ? [] : data });
}
