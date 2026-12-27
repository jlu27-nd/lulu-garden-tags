import { databaseConfigured } from '@/lib/server/db';
import { PageHeading } from '@/components/page-heading';
import { InquiryForm } from '@/components/inquiry-form';
import { Sprig } from '@/components/brand';
export const metadata = { title: 'Garden clubs & bulk orders' };
export default function Bulk() {
  return (
    <>
      <PageHeading
        eyebrow="GARDENS GROW BETTER TOGETHER"
        title="A little LuLu. A lot of possibilities."
      >
        For garden clubs, nurseries, arboretums, and collections with a story to tell.
      </PageHeading>
      <section className="section-shell form-grid">
        <div>
          <Sprig className="bulk-sprig" />
          <h2>
            Every collection
            <br />
            <em>has its own character.</em>
          </h2>
          <p>
            Tell us how many markers you have in mind, the plants you’re labeling, and any timing
            you’re working toward. We’ll use that to put together the right next step.
          </p>
          <ul className="feature-list">
            <li>Garden clubs and community projects</li>
            <li>Nurseries and botanical collections</li>
            <li>Arboretums and botanical gardens</li>
            <li>Landscape professionals and memorial gardens</li>
          </ul>
          <div className="notice">
            An inquiry is not an order. Volume pricing, production capacity, and delivery dates are
            confirmed individually before payment.
          </div>
        </div>
        <InquiryForm
          kind="bulk"
          available={databaseConfigured() || process.env.NODE_ENV !== 'production'}
          development={!databaseConfigured() && process.env.NODE_ENV !== 'production'}
        />
      </section>
    </>
  );
}
