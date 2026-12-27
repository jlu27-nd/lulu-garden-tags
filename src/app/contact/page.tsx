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
      <PageHeading eyebrow="WE’RE HERE TO HELP" title="Let’s talk garden tags.">
        A question about a design, your order, or something growing in your garden? Leave a note for
        the LuLu team.
      </PageHeading>
      <section className="section-shell form-grid">
        <div>
          <h2>
            A personal touch.
            <br />
            <em>From people who care.</em>
          </h2>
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
            Please include your order reference for order questions. Response times and direct
            contact details will be confirmed by the owner before launch.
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
