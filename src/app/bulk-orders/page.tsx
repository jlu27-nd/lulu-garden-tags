import { databaseConfigured } from '@/lib/server/db';
import { PageHeading } from '@/components/page-heading';
import { InquiryForm } from '@/components/inquiry-form';
import { Sprig } from '@/components/brand';
export const metadata = { title: 'Garden clubs & bulk orders' };
export default function Bulk() {
  return (
    <>
      <PageHeading title="Garden club & collection orders">
        Personalized labels for garden clubs, nurseries, arboretums, and community gardens.
      </PageHeading>
      <section className="section-shell form-grid">
        <div>
          <Sprig className="bulk-sprig" />
          <h2>Plan a consistent set of labels.</h2>
          <p>
            Tell us how many markers you need, the plants you’re labeling, any preferred PETG
            colors, and the date you’re working toward.
          </p>
          <ul className="feature-list">
            <li>Garden clubs and community projects</li>
            <li>Nurseries and botanical collections</li>
            <li>Arboretums and botanical gardens</li>
            <li>Landscape professionals and memorial gardens</li>
          </ul>
          <div className="notice">
            There’s no commitment in an inquiry. We’ll confirm color availability, pricing, and
            timing with you before an order is placed.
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
