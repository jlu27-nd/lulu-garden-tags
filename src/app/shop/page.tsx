import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { PageHeading } from '@/components/page-heading';
import { GardenScene } from '@/components/garden-scene';
import { getSettings } from '@/lib/server/settings';
export const metadata = { title: 'The collection' };
export default async function Shop() {
  const settings = await getSettings();
  return (
    <>
      <PageHeading eyebrow="THE LULU COLLECTION" title="A place for every plant.">
        One thoughtfully designed marker. Make it personal with your plant’s name, a few words of
        your own, and a botanical illustration.
      </PageHeading>
      <section className="section-shell product-detail">
        <Link href="/products/personalized-garden-tag" aria-label="View personalized garden tag">
          <GardenScene />
        </Link>
        <div>
          <div className="eyebrow">YOUR GARDEN. YOUR WORDS.</div>
          <h2>
            The personalized
            <br />
            <em>botanical tag.</em>
          </h2>
          <p>
            Arched. Raised. Easy to read. A small detail that brings a little more meaning to your
            favorite growing things.
          </p>
          <p>
            <strong>${(settings.unitPriceCents / 100).toFixed(2)}</strong>{' '}
            <small>each{!settings.pricingApproved && ' · development price'}</small>
          </p>
          <ul className="feature-list">
            <li>Two lines of customizable text</li>
            <li>24 original botanical illustrations</li>
            <li>Black PETG with raised yellow details</li>
            <li>95 × 45 mm plaque</li>
          </ul>
          <Link href="/design" className="button primary">
            Make it yours <ArrowUpRight size={17} />
          </Link>
          <p style={{ marginTop: 20 }}>
            <Link href="/products/personalized-garden-tag" className="text-link">
              See all the details →
            </Link>
          </p>
          <div className="notice">
            Ordering opens after final pricing and manufacturing approval. You can design and save a
            tag now.
          </div>
        </div>
      </section>
    </>
  );
}
