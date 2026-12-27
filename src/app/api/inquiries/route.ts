import { NextResponse } from 'next/server';
import { z } from 'zod';
import { mkdir, appendFile } from 'node:fs/promises';
import path from 'node:path';
import { database, databaseConfigured } from '@/lib/server/db';
import { apiError, jsonBody, sameOrigin, ServiceError } from '@/lib/server/http';
import { rateLimit } from '@/lib/server/rate-limit';
const schema = z.object({
  name: z.string().trim().min(2).max(160),
  email: z.email().max(254),
  message: z.string().trim().min(10).max(5000),
  kind: z.enum(['contact', 'bulk']),
  quantity: z.number().int().min(1).max(100000).optional(),
  website: z.string().max(0).optional(),
});
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    await rateLimit(request, 'inquiry', 5, 300);
    const input = await jsonBody(request, schema);
    const record = { id: crypto.randomUUID(), ...input, created_at: new Date().toISOString() };
    if (databaseConfigured()) {
      const { error } = await database().from('inquiries').insert(record);
      if (error) throw error;
    } else if (process.env.NODE_ENV !== 'production') {
      const directory = path.join(process.cwd(), 'data');
      await mkdir(directory, { recursive: true, mode: 0o700 });
      await appendFile(path.join(directory, 'inquiries.jsonl'), JSON.stringify(record) + '\n', {
        mode: 0o600,
      });
    } else
      throw new ServiceError(
        'The inquiry form is awaiting shop setup. Please try again later.',
        503,
      );
    return NextResponse.json(
      {
        received: true,
        development: !databaseConfigured(),
        message: databaseConfigured()
          ? 'Thank you. Your inquiry has been saved for the LuLu team.'
          : 'Development preview: your inquiry was saved locally. It has not been emailed to the shop.',
      },
      { status: 201 },
    );
  } catch (error) {
    return apiError(error);
  }
}
