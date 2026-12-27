import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import type { Taxonomy } from '@/lib/design';
import { rateLimit } from '@/lib/server/rate-limit';
import { ServiceError } from '@/lib/server/http';
export const runtime = 'nodejs';
const querySchema = z
  .string()
  .trim()
  .min(2)
  .max(100)
  .refine((value) => !/[\x00-\x1f\x7f]/.test(value));
const cache = new Map<string, { expires: number; results: Taxonomy[] }>();
const gbifRecord = z
  .object({
    key: z.number(),
    scientificName: z.string(),
    canonicalName: z.string().optional(),
    accepted: z.string().optional(),
    acceptedKey: z.number().optional(),
    genus: z.string().optional(),
    specificEpithet: z.string().optional(),
    family: z.string().optional(),
    taxonomicStatus: z.string().optional(),
    synonym: z.boolean().optional(),
  })
  .passthrough();
async function gbif(path: string) {
  const response = await fetch(`https://api.gbif.org/v1/${path}`, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(5000),
    next: { revalidate: 86400 },
  });
  if (!response.ok) throw new Error('Taxonomy provider unavailable');
  return response.json();
}
export async function GET(request: NextRequest) {
  const parsed = querySchema.safeParse(request.nextUrl.searchParams.get('q'));
  if (!parsed.success)
    return NextResponse.json({ error: 'Enter between 2 and 100 characters.' }, { status: 400 });
  const now = Date.now();
  try {
    await rateLimit(request, 'taxonomy', 30, 60);
  } catch (error) {
    return NextResponse.json(
      {
        results: [],
        error:
          error instanceof ServiceError
            ? error.message
            : 'Botanical search is unavailable. Manual entry remains available.',
      },
      { status: error instanceof ServiceError ? error.status : 503 },
    );
  }
  const query = parsed.data,
    key = query.toLowerCase(),
    cached = cache.get(key);
  if (cached && cached.expires > now)
    return NextResponse.json({
      results: cached.results.map((item) => ({
        ...item,
        originalInput: query,
      })),
      source: 'GBIF',
    });
  try {
    const data = z
      .object({ results: z.array(gbifRecord) })
      .parse(await gbif(`species/search?q=${encodeURIComponent(query)}&limit=12&rank=SPECIES`));
    const dedup = new Map<string, z.infer<typeof gbifRecord>>();
    for (const item of data.results) {
      const label = item.canonicalName ?? item.scientificName;
      if (!dedup.has(label)) dedup.set(label, item);
    }
    const results = await Promise.all(
      [...dedup.values()].slice(0, 6).map(async (item) => {
        let acceptedName = item.accepted ?? item.canonicalName ?? item.scientificName;
        if (item.synonym && item.acceptedKey) {
          try {
            const accepted = gbifRecord.parse(await gbif(`species/${item.acceptedKey}`));
            acceptedName = accepted.canonicalName ?? accepted.scientificName;
          } catch {
            /* Preserve synonym and ask for explicit customer choice even if resolution fails. */
          }
        }
        const name = item.canonicalName ?? item.scientificName;
        return {
          originalInput: query,
          scientificName: name,
          acceptedName,
          genus: item.genus ?? name.split(' ')[0] ?? '',
          specificEpithet: item.specificEpithet ?? name.split(' ')[1] ?? '',
          family: item.family ?? '',
          taxonId: String(item.key),
          source: 'GBIF' as const,
          confidence: null,
          status: item.synonym
            ? ('synonym' as const)
            : item.taxonomicStatus === 'ACCEPTED'
              ? ('accepted' as const)
              : ('unverified' as const),
        };
      }),
    );
    if (cache.size >= 200) cache.delete(cache.keys().next().value!);
    cache.set(key, { expires: now + 86400000, results });
    return NextResponse.json(
      { results, source: 'GBIF' },
      { headers: { 'Cache-Control': 'private, max-age=300' } },
    );
  } catch {
    return NextResponse.json(
      {
        results: [],
        error:
          'Botanical search is temporarily unavailable. You can enter your plant name manually.',
      },
      { status: 503 },
    );
  }
}
