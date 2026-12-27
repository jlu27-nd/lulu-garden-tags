import 'server-only';
import { z } from 'zod';
import { database, databaseConfigured } from './db';
export const settingsSchema = z.object({
  unitPriceCents: z.number().int().min(100).max(100000).default(1200),
  flatShippingCents: z.number().int().min(0).max(100000).default(600),
  contactEmail: z.union([z.email(), z.literal('')]).default(''),
  businessStory: z
    .string()
    .max(5000)
    .default(
      'A family-operated business making thoughtful botanical markers for the plants you love.',
    ),
  businessAddress: z.string().max(1000).default(''),
  instagramUrl: z.union([z.url().startsWith('https://'), z.literal('')]).default(''),
  facebookUrl: z.union([z.url().startsWith('https://'), z.literal('')]).default(''),
  leadTime: z
    .string()
    .max(160)
    .default('Production timing will be confirmed before the shop opens.'),
  pricingApproved: z.boolean().default(false),
  policiesApproved: z.boolean().default(false),
  manufacturingApproved: z.boolean().default(false),
  approvedGeometryAsset: z.string().max(500).default(''),
  nozzleDiameterMm: z.number().positive().max(2).nullable().default(null),
  minStrokeMm: z.number().positive().max(5).nullable().default(null),
});
export type ShopSettings = z.infer<typeof settingsSchema>;
export const defaultSettings = settingsSchema.parse({});
export async function getSettings(): Promise<ShopSettings> {
  if (!databaseConfigured()) return defaultSettings;
  const { data, error } = await database()
    .from('shop_settings')
    .select('value')
    .eq('id', 'store')
    .single();
  if (error || !data) return defaultSettings;
  return settingsSchema.parse(data.value);
}
// This build contains an illustrative SVG, not the validated CAD/font manufacturing adapter.
// A deployment flag or operator checkbox cannot turn placeholder geometry into production geometry.
export const VALIDATED_RENDERER_AVAILABLE: boolean = false;
export function commerceReady(settings: ShopSettings) {
  return (
    VALIDATED_RENDERER_AVAILABLE &&
    process.env.COMMERCE_ENABLED === 'true' &&
    settings.pricingApproved &&
    settings.policiesApproved &&
    settings.manufacturingApproved &&
    !!settings.approvedGeometryAsset &&
    !!settings.nozzleDiameterMm &&
    !!settings.minStrokeMm &&
    databaseConfigured() &&
    !!process.env.STRIPE_SECRET_KEY &&
    !!process.env.STRIPE_WEBHOOK_SECRET &&
    !!process.env.NEXT_PUBLIC_SITE_URL
  );
}
