import { describe, expect, it, afterEach, vi } from 'vitest';
import { z } from 'zod';
import { jsonBody, sameOrigin, ServiceError } from '../src/lib/server/http';
afterEach(() => vi.unstubAllEnvs());
describe('API request boundaries', () => {
  it('blocks missing or foreign origins for mutating browser requests', () => {
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://lulu.example');
    expect(() => sameOrigin(new Request('https://lulu.example/api/checkout'))).toThrow(
      ServiceError,
    );
    expect(() =>
      sameOrigin(
        new Request('https://lulu.example/api/checkout', {
          headers: { origin: 'https://evil.example' },
        }),
      ),
    ).toThrow(ServiceError);
    expect(() =>
      sameOrigin(
        new Request('https://lulu.example/api/checkout', {
          headers: { origin: 'https://lulu.example' },
        }),
      ),
    ).not.toThrow();
  });
  it('rejects malformed JSON cleanly', async () => {
    await expect(
      jsonBody(
        new Request('http://localhost/api', { method: 'POST', body: '{' }),
        z.object({ name: z.string() }),
      ),
    ).rejects.toThrow('Please send valid JSON.');
  });
  it('rejects oversized declared bodies', async () => {
    await expect(
      jsonBody(
        new Request('http://localhost/api', {
          method: 'POST',
          headers: { 'content-length': '999999' },
          body: '{}',
        }),
        z.object({}),
      ),
    ).rejects.toMatchObject({ status: 413 });
  });
});
