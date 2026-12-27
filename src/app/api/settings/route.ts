import { NextResponse } from 'next/server';
import { getSettings, commerceReady } from '@/lib/server/settings';
export async function GET() {
  const settings = await getSettings();
  return NextResponse.json({
    unitPriceCents: settings.unitPriceCents,
    flatShippingCents: settings.flatShippingCents,
    contactEmail: settings.contactEmail,
    businessStory: settings.businessStory,
    businessAddress: settings.businessAddress,
    instagramUrl: settings.instagramUrl,
    facebookUrl: settings.facebookUrl,
    leadTime: settings.leadTime,
    pricingApproved: settings.pricingApproved,
    commerceEnabled: commerceReady(settings),
  });
}
