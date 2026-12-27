import { databaseConfigured } from '@/lib/server/db';
import { PageHeading } from '@/components/page-heading';
import { InquiryForm } from '@/components/inquiry-form';
import { getSettings } from '@/lib/server/settings';
export const metadata = { title: 'Contact LuLu' };
export const dynamic = 'force-dynamic';
export default async function Contact() {
  const settings = await getSettings();
  return (
    <>
      <PageHeading eyebrow="CUSTOMER CARE" title="Contact LuLu">
        Choosing a name or a color combination? Planning something special for your garden? Here’s
        where to get in touch with LuLu.
      </PageHeading>
      <section className="section-shell form-grid">
        <div>
          <h2>Help with names, colors, and orders.</h2>
          <p>
            LuLu is a family-operated business. This form is the place for product questions, order
            help, and accessibility feedback.
          </p>
          {settings.contactEmail && (
            <p>
              <a className="text-link" href={`mailto:${settings.contactEmail}`}>
                {settings.contactEmail}
              </a>
            </p>
          )}
          {settings.businessAddress && (
            <p style={{ whiteSpace: 'pre-line' }}>{settings.businessAddress}</p>
          )}
          <div className="notice">
            For an order question, include your order reference. For help with a design, tell us the
            plant name, colors, or reading needs you have in mind.
          </div>
        </div>
        <InquiryForm
          available={databaseConfigured() || process.env.NODE_ENV !== 'production'}
          development={!databaseConfigured() && process.env.NODE_ENV !== 'production'}
        />
      </section>
    </>
  );
}
