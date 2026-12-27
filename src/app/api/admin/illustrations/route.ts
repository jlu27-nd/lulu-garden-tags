import { NextResponse } from 'next/server';
import { z } from 'zod';
import { illustrationIds } from '@/lib/illustrations';
import { database, requireAdmin } from '@/lib/server/db';
import { apiError, jsonBody, sameOrigin } from '@/lib/server/http';
const schema = z.object({
  id: z
    .string()
    .regex(/^[a-z][a-z0-9-]{2,60}$/)
    .refine(
      (id) => !(illustrationIds as readonly string[]).includes(id),
      'Choose a new ID; built-in illustration IDs are reserved.',
    ),
  label: z.string().min(2).max(80),
  category: z.string().min(2).max(80),
  species: z.array(z.string().max(160)).max(100).default([]),
  genera: z.array(z.string().max(80)).max(100).default([]),
  families: z.array(z.string().max(80)).max(100).default([]),
  svg_path: z
    .string()
    .min(4)
    .max(20000)
    .regex(/^[MmLlHhVvCcSsQqTtAaZz0-9eE.,+\-\s]+$/, 'Use SVG path commands only, without markup.'),
  enabled: z.boolean().default(true),
});
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    await requireAdmin();
    const input = await jsonBody(request, schema);
    const { error } = await database().from('illustrations').upsert(input);
    if (error) throw error;
    return NextResponse.json({ saved: true });
  } catch (error) {
    return apiError(error);
  }
}
