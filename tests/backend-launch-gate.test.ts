import { afterEach, describe, expect, it, vi } from 'vitest';
vi.mock('server-only', () => ({}));
vi.mock('../src/lib/server/db', () => ({ databaseConfigured: () => true, database: () => ({}) }));
import {
  commerceReady,
  defaultSettings,
  VALIDATED_RENDERER_AVAILABLE,
} from '../src/lib/server/settings';
afterEach(() => vi.unstubAllEnvs());
describe('manufacturing launch interlock', () => {
  it('keeps payments closed even when credentials, flags and operator approvals exist, until a validated renderer is actually integrated', () => {
    for (const name of ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET', 'NEXT_PUBLIC_SITE_URL'])
      vi.stubEnv(name, 'configured');
    vi.stubEnv('COMMERCE_ENABLED', 'true');
    const settings = {
      ...defaultSettings,
      pricingApproved: true,
      policiesApproved: true,
      manufacturingApproved: true,
      approvedGeometryAsset: 'original.3mf',
      nozzleDiameterMm: 0.4,
      minStrokeMm: 0.8,
    };
    expect(VALIDATED_RENDERER_AVAILABLE).toBe(false);
    expect(commerceReady(settings)).toBe(false);
  });
});
