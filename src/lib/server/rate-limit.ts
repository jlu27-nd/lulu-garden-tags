import 'server-only';
import { createHash } from 'node:crypto';
import { database, databaseConfigured } from './db';
import { ServiceError } from './http';
const memory = new Map<string, { count: number; expires: number }>();
export async function rateLimit(request: Request, action: string, limit = 20, seconds = 60) {
  const ip =
    request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() ||
    request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    'unknown';
  const key = createHash('sha256').update(`${action}:${ip}`).digest('hex');
  if (databaseConfigured()) {
    const { data, error } = await database().rpc('consume_rate_limit', {
      p_key: key,
      p_limit: limit,
      p_seconds: seconds,
    });
    if (error) throw new ServiceError('Please try again shortly.', 503);
    if (!data)
      throw new ServiceError('Too many requests. Please wait a minute and try again.', 429);
    return;
  }
  // Public taxonomy remains usable in an unconfigured preview. This fallback is per process;
  // transactional and operator endpoints still require durable rate limiting in production.
  if (process.env.NODE_ENV === 'production' && action !== 'taxonomy')
    throw new ServiceError('This service is awaiting database setup.', 503);
  const now = Date.now();
  for (const [k, entry] of memory) if (entry.expires < now) memory.delete(k);
  const entry = memory.get(key) || { count: 0, expires: now + seconds * 1000 };
  if (++entry.count > limit)
    throw new ServiceError('Too many requests. Please wait a minute and try again.', 429);
  if (!memory.has(key) && memory.size >= 2000) memory.delete(memory.keys().next().value!);
  memory.set(key, entry);
}
