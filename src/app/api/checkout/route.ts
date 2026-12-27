import { NextResponse } from 'next/server';
import { checkoutSchema, createCheckout } from '@/lib/server/checkout';
import { apiError, jsonBody, sameOrigin } from '@/lib/server/http';
import { rateLimit } from '@/lib/server/rate-limit';
export async function POST(request: Request) {
  try {
    sameOrigin(request);
    await rateLimit(request, 'checkout', 10);
    const input = await jsonBody(request, checkoutSchema);
    return NextResponse.json({ url: await createCheckout(input) });
  } catch (error) {
    return apiError(error);
  }
}
