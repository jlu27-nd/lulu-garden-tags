import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sessionClient } from '@/lib/server/db';
import { apiError, jsonBody, sameOrigin, ServiceError } from '@/lib/server/http';
import { rateLimit } from '@/lib/server/rate-limit';
const schema = z.object({ email: z.email(), password: z.string().min(1).max(1024) });
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    await rateLimit(request, 'operator-login', 5, 300);
    const input = await jsonBody(request, schema);
    const client = await sessionClient();
    const { data, error } = await client.auth.signInWithPassword(input);
    if (error || !data.user)
      throw new ServiceError('The email or password was not recognized.', 401);
    if (data.user.app_metadata.role !== 'admin') {
      await client.auth.signOut();
      throw new ServiceError('This account does not have operator access.', 403);
    }
    return NextResponse.json({ signedIn: true });
  } catch (error) {
    return apiError(error);
  }
}
