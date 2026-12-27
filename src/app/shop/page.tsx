import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PageHeading } from '@/components/page-heading';
import { ProductPortrait } from '@/components/product-portrait';
import { getSettings } from '@/lib/server/settings';
export const metadata = { title: 'Personalized garden tags' };
export default async function Shop() {
  const settings = await getSettings();
  return (
    <>
      <PageHeading title="Garden tags, made personal.">
        Choose the names, illustration, and PETG colors for your plants. Preview every detail before
        you save your design.
      </PageHeading>
      <section className="section-shell product-detail">
        <ProductPortrait />
        <div className="product-detail-copy">
          <p className="product-category">The LuLu garden tag</p>
          <h2>
            A clear name for
            <br />
            everything you grow.
          </h2>
          <p>
            Two lines of raised text on a compact, arched plaque. Use the scientific name and
            cultivar, a familiar common name, or a dedication you want to keep.
          </p>
          <ul className="feature-list">
            <li>Your choice of text on both lines</li>
            <li>24 botanical illustrations</li>
            <li>Separate plaque and lettering colors</li>
            <li>95 × 45 mm · 3D-printed PETG</li>
          </ul>
          {settings.pricingApproved && (
            <p>
              <strong>${(settings.unitPriceCents / 100).toFixed(2)}</strong> per personalized tag
            </p>
          )}
          <Link href="/design" className="button primary">
            Create your garden tag <ArrowRight size={17} />
          </Link>
          {!settings.pricingApproved && (
            <p className="order-availability">
              Ordering opens soon. You can design and save your tags now.
            </p>
          )}
          <Link href="/products/personalized-garden-tag" className="text-link">
            Product details & dimensions <ArrowRight size={16} />
          </Link>
        </div>
      </section>
    </>
  );
}
