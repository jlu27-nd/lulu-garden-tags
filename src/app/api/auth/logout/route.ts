import { NextResponse } from 'next/server';
import { sessionClient } from '@/lib/server/db';
import { apiError, sameOrigin } from '@/lib/server/http';
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    const client = await sessionClient();
    await client.auth.signOut();
    return NextResponse.json({ signedOut: true });
  } catch (error) {
    return apiError(error);
  }
}
