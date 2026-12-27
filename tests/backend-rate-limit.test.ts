import { afterEach, describe, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
vi.mock('../src/lib/server/db', () => ({ databaseConfigured: () => false, database: () => ({}) }));
import { rateLimit } from '../src/lib/server/rate-limit';
afterEach(() => vi.unstubAllEnvs());
describe('unconfigured preview boundaries', () => {
  it('allows bounded public taxonomy searches while keeping payment endpoints unavailable', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    const request = new Request('https://lulu.example/api/taxonomy', {
      headers: { 'x-forwarded-for': '192.0.2.11' },
    });
    await expect(rateLimit(request, 'taxonomy', 2)).resolves.toBeUndefined();
    await expect(rateLimit(request, 'taxonomy', 2)).resolves.toBeUndefined();
    await expect(rateLimit(request, 'taxonomy', 2)).rejects.toMatchObject({ status: 429 });
    await expect(rateLimit(request, 'checkout')).rejects.toMatchObject({ status: 503 });
  });
});
