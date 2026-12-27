import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHeading } from '@/components/page-heading';
import { FaqList } from '@/components/faq-list';
import type { Metadata } from 'next';
import { getSettings } from '@/lib/server/settings';
export const dynamicParams = false;
const titles: Record<string, string> = {
  'how-it-works': 'A little thought. A personal touch.',
  about: 'For the love of growing things.',
  faq: 'A little more to know.',
  privacy: 'Privacy policy',
  terms: 'Terms of service',
  shipping: 'Shipping policy',
  returns: 'Returns & custom orders',
  accessibility: 'A garden for everyone.',
};
export function generateStaticParams() {
  return Object.keys(titles).map((slug) => ({ slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  return { title: titles[slug] ?? 'Page not found' };
}
export default async function InformationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!titles[slug]) notFound();
  const settings = await getSettings();
  return (
    <>
      <PageHeading
        eyebrow={
          ['about', 'how-it-works', 'faq', 'accessibility'].includes(slug)
            ? 'LULU GARDEN TAGS'
            : 'CUSTOMER INFORMATION'
        }
        title={titles[slug]}
      />
      <div className="content-page">
        {slug === 'how-it-works' && (
          <>
            <p>
              Start with a plant. End with a small, thoughtful detail that belongs in your garden.
            </p>
            <h2>01. Make it yours</h2>
            <p>
              Search scientific names, common names, or recognized synonyms through GBIF. Select the
              result you intended, or enter a name manually. Add a second line: a common name,
              cultivar, nickname, or a message that matters to you.
            </p>
            <h2>02. Make sure it’s just right</h2>
            <p>
              Review your two-line design and botanical illustration in the live preview. Scientific
              names can be italicized, while a common-name override uses upright lettering.
              Decorative illustrations are stylized and do not claim diagnostic accuracy.
            </p>
            <p>
              Use the enlarged preview to check readability. Long names may need editing to fit.
              Your approved wording is saved with your design so that your order can be reproduced.
            </p>
            <h2>03. From our workbench to your garden</h2>
            <p>
              Once ordering opens, secure Stripe Checkout will collect payment and the shipping
              address. Confirmed orders move through design review, production, quality checks, and
              shipping. Your order reference and email let you check progress.
            </p>
            <div className="notice">
              Ordering is not open yet. Validated CAD assets, production settings, pricing, and
              shipping policies need owner approval before paid orders can begin.
            </div>
            <p />
            <Link className="button primary" href="/design">
              Create your design ↗
            </Link>
          </>
        )}
        {slug === 'about' && (
          <>
            <p style={{ whiteSpace: 'pre-line' }}>{settings.businessStory}</p>
            <h2>Every plant has a name.</h2>
            <p>
              Some names tell you what to plant. Some tell you where a plant came from. Others bring
              back a memory. LuLu makes room for all of them, with two lines of personal text and a
              simple botanical illustration.
            </p>
            <h2>Thoughtful in the smallest details.</h2>
            <p>
              Our initial design pairs a black PETG base with raised yellow details. A compact
              arched plaque and concealed mounting help keep the garden in focus. High contrast and
              a choice of common or scientific names put readability at the center of the design.
            </p>
            <h2>For collections of every kind.</h2>
            <p>
              From a few herbs by the kitchen door to a conifer collection, nursery, or community
              garden, we want labeling to feel useful and personal.
            </p>
            <div className="callout">
              More from the family behind LuLu is coming soon. Our story, contact details, and
              social links will be shared by the owners.
            </div>
            <Link className="button primary" href="/contact">
              Say hello to LuLu ↗
            </Link>
          </>
        )}
        {slug === 'faq' && <FaqList />}
        {slug === 'privacy' && (
          <>
            <PolicyDraft />
            <h2>Information used by this service</h2>
            <p>
              Contact and bulk inquiry forms collect your name, email address, message, and any
              quantity you provide. When commerce is enabled, an order also requires a shipping
              address, order details, and your saved tag configurations. Do not put sensitive
              personal information on a tag or in an inquiry.
            </p>
            <h2>Payments and service providers</h2>
            <p>
              Stripe Checkout processes payment details; this application does not store card
              numbers. Supabase provides authentication, database, and storage when configured.
              Shippo handles shipping information, and Resend sends transactional messages when
              configured. Botanical search requests are sent server-side to GBIF.
            </p>
            <h2>Browser storage</h2>
            <p>
              Your browser stores your shopping bag so your designs remain when you return. Removing
              an item or clearing your bag removes that saved design from the bag. No advertising
              trackers are included in this build.
            </p>
            <h2>Access and deletion</h2>
            <p>
              The owner must publish a privacy contact and confirm retention periods before launch.
              Please use the contact form for questions once its connected service is available.
              Local development submissions are retained in the workspace only and are not a
              production service.
            </p>
          </>
        )}
        {slug === 'terms' && (
          <>
            <PolicyDraft />
            <h2>Review your personalized design</h2>
            <p>
              You are responsible for reviewing names, punctuation, capitalization, and layout
              before approving a custom order. GBIF matches and stylized illustrations are helpful
              references, not a guarantee of botanical identification.
            </p>
            <h2>Development availability</h2>
            <p>
              Displayed development prices are examples. The shop is not accepting paid orders until
              the owner confirms pricing, shipping, taxes, production readiness, and these terms. An
              unpaid design or checkout attempt is not an accepted manufacturing order.
            </p>
            <h2>Custom text and artwork</h2>
            <p>
              Only submit text you have permission to use. The original illustrations in this
              application are simplified decorative artwork. They are not botanical diagnostic
              diagrams.
            </p>
            <h2>Order changes and cancellations</h2>
            <p>
              Once checkout is enabled, changes to custom designs must be requested before
              manufacturing begins. Final cancellation, returns, legal jurisdiction, and
              consumer-rights terms require owner and legal review before launch.
            </p>
          </>
        )}
        {slug === 'shipping' && (
          <>
            <PolicyDraft />
            <h2>Made for your garden</h2>
            <p>
              Tags are intended to be made to order. Production lead times, dispatch location,
              destinations, parcel dimensions, and delivery rates have not yet been confirmed.
            </p>
            <h2>Shipping rates</h2>
            <p>
              When enabled, the checkout will show the configured shipping charge before payment.
              The shipping system supports Shippo rate lookup and label purchase after the operator
              configures an origin address and parcel specifications.
            </p>
            <h2>Follow your order</h2>
            <p>
              Once your order ships, carrier tracking can be viewed with your order reference and
              order email. Carrier estimates are not guarantees.
            </p>
            <Link className="button outline" href="/track-order">
              Track my order ↗
            </Link>
            <h2>Address issues and delivery concerns</h2>
            <p>
              Contact LuLu promptly about an incorrect address or a delivery problem. The owner must
              confirm applicable shipping and lost-parcel procedures before checkout opens.
            </p>
          </>
        )}
        {slug === 'returns' && (
          <>
            <PolicyDraft />
            <h2>Personalized means made for you</h2>
            <p>
              Please review both lines of text and the illustration carefully before approving a
              design. Confirm capitalization, accents, punctuation, and botanical spelling in the
              preview.
            </p>
            <h2>If something isn’t right</h2>
            <p>
              Contact LuLu with your order reference and a description of the problem. Policies for
              manufacturing defects, transit damage, remakes, cancellation windows, and customer
              spelling mistakes are awaiting owner approval.
            </p>
            <h2>Your rights</h2>
            <p>
              Final custom-order terms must respect the consumer protections applicable to the
              customer’s location. This draft does not remove any statutory rights.
            </p>
            <Link className="button outline" href="/contact">
              Get in touch ↗
            </Link>
          </>
        )}
        {slug === 'accessibility' && (
          <>
            <p>
              Plant identification should be easy to use and easy to read. Accessibility informs
              both the tag design and this storefront.
            </p>
            <h2>Reading your tag</h2>
            <p>
              The physical design uses yellow (#FFD600) lettering and a black (#000000) base. An
              enlarged digital preview helps check your text, and an optional common-name override
              gives you upright typography on the first line.
            </p>
            <p>
              Digital contrast does not guarantee physical readability under every lighting
              condition. Raised lettering is not Braille, and we do not claim a certification or a
              tactile accessibility standard.
            </p>
            <h2>Using this website</h2>
            <p>
              The storefront includes keyboard navigation, visible focus indicators, form labels, a
              skip-to-content link, reduced-motion support, and semantic headings. You can zoom
              using your browser’s controls. We aim for WCAG 2.2 AA; this is an ongoing target, not
              a claim of a completed third-party audit.
            </p>
            <h2>Something getting in your way?</h2>
            <p>
              Tell us what you were trying to do and the browser or assistive technology you were
              using, if you are comfortable sharing. We welcome specific feedback.
            </p>
            <Link className="button outline" href="/contact">
              Share accessibility feedback ↗
            </Link>
          </>
        )}
      </div>
    </>
  );
}
function PolicyDraft() {
  return (
    <div className="notice notice-warning">
      Prelaunch policy draft. Business contact details and final commercial terms require owner
      review before ordering opens.
    </div>
  );
}
