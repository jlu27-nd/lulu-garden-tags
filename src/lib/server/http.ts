import { NextResponse } from 'next/server';
import { ZodError, type ZodType } from 'zod';
export class ServiceError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}
export function apiError(error: unknown) {
  if (error instanceof ZodError)
    return NextResponse.json(
      { error: 'Please check the form fields.', fields: error.flatten().fieldErrors },
      { status: 400 },
    );
  if (error instanceof ServiceError)
    return NextResponse.json({ error: error.message }, { status: error.status });
  console.error('Service request failed', error instanceof Error ? error.name : 'Unknown error');
  return NextResponse.json(
    { error: 'We could not complete that request. Please try again shortly.' },
    { status: 500 },
  );
}
export async function jsonBody<T>(request: Request, schema: ZodType<T>): Promise<T> {
  const declared = Number(request.headers.get('content-length') || 0);
  if (declared > 65536) throw new ServiceError('This request is too large.', 413);
  const body = await request.text();
  if (new TextEncoder().encode(body).byteLength > 65536)
    throw new ServiceError('This request is too large.', 413);
  try {
    return schema.parse(JSON.parse(body));
  } catch (error) {
    if (error instanceof SyntaxError) throw new ServiceError('Please send valid JSON.');
    throw error;
  }
}
export function sameOrigin(request: Request) {
  const origin = request.headers.get('origin');
  const expected = process.env.NEXT_PUBLIC_SITE_URL;
  if (
    !origin ||
    (expected ? origin !== new URL(expected).origin : origin !== new URL(request.url).origin)
  )
    throw new ServiceError('Request origin could not be verified.', 403);
}
