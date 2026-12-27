import Link from 'next/link';
import { notFound } from 'next/navigation';
import { PageHeading } from '@/components/page-heading';
import { FaqList } from '@/components/faq-list';
import type { Metadata } from 'next';
import { getSettings } from '@/lib/server/settings';
export const dynamicParams = false;
const titles: Record<string, string> = {
  'how-it-works': 'How to personalize your garden tags',
  about: 'Garden tags from a family business',
  faq: 'Questions about your garden tags',
  privacy: 'Privacy policy',
  terms: 'Terms of service',
  shipping: 'Shipping policy',
  returns: 'Returns & custom orders',
  accessibility: 'Readability & accessibility',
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
              Personalize both lines of text, choose your PETG colors, and see your tag before you
              save it.
            </p>
            <h2>01. Find the right words</h2>
            <p>
              Start with a scientific name or a familiar common name. Search for your plant, or
              enter your own wording. Use the second line for a cultivar, nickname, memorial name,
              or another short detail you want to remember.
            </p>
            <h2>02. Make it your own</h2>
            <p>
              Choose a botanical illustration and two PETG colors: one for the plaque and one for
              the raised lettering, border, and illustration. Try a suggested combination or request
              another color. We’ll confirm material availability before you order.
            </p>
            <p>
              Watch your tag take shape in the preview. Both lines use clear, prominent lettering.
              Shorter names leave more breathing room; the enlarged view helps you check every
              detail. A dark base with light lettering is a good place to start for easy reading.
            </p>
            <h2>03. Review your design</h2>
            <p>
              Review your spelling, punctuation, colors, and illustration, then save your design in
              your bag. Each plaque measures 95 × 45 mm, with an arched top and raised details.
            </p>
            <div className="notice">
              Ordering is coming soon. You can explore colors and save your favorite designs now.
            </div>
            <p>
              <Link className="button primary" href="/design">
                Design your tag ↗
              </Link>
            </p>
          </>
        )}
        {slug === 'about' && (
          <>
            <p style={{ whiteSpace: 'pre-line' }}>{settings.businessStory}</p>
            <h2>Every plant has a name.</h2>
            <p>
              Some names tell a botanical story. Some remind you of the person who gave you a
              cutting. Others are simply the names your family has always used. LuLu makes room for
              them with two lines of personal text and a botanical illustration.
            </p>
            <h2>A small detail, made personal.</h2>
            <p>
              An arched plaque, raised lettering, and your choice of two PETG colors bring a
              considered finishing touch to a garden bed or collection. Choose scientific names for
              a botanical collection, familiar names for everyday gardening, or a combination of
              both.
            </p>
            <h2>For collections of every kind.</h2>
            <p>
              From herbs by the kitchen door to a conifer collection, nursery, or community garden,
              a useful tag helps you enjoy what you grow—and share it with someone else.
            </p>
            <div className="callout">
              Planning tags for a garden club or a larger collection? We’d love to hear what you
              have in mind.
            </div>
            <Link className="button primary" href="/bulk-orders">
              Explore group orders ↗
            </Link>
          </>
        )}
        {slug === 'faq' && <FaqList />}
        {slug === 'privacy' && (
          <>
            <PolicyDraft />
            <h2>The information you share</h2>
            <p>
              Contact and group-order inquiries ask for your name, email address, message, and an
              optional quantity. These details help LuLu respond to your request. An order will also
              need your tag design, delivery address, and contact details.
            </p>
            <h2>Payments and delivery</h2>
            <p>
              Payment, delivery, and order updates may require sharing relevant details with the
              services that help fulfill your order. LuLu does not store full card numbers. Please
              do not include payment details in an inquiry.
            </p>
            <h2>Your saved designs</h2>
            <p>
              Your bag is saved in your browser so you can return to your designs. You can remove
              individual designs or empty the bag at any time. Plant-name searches are sent to a
              botanical reference service to find matching names.
            </p>
            <h2>Questions about your information</h2>
            <p>
              Final privacy contact details and information-retention periods will be published
              before ordering begins. You can find available ways to reach LuLu on our{' '}
              <Link href="/contact">contact page</Link>.
            </p>
          </>
        )}
        {slug === 'terms' && (
          <>
            <PolicyDraft />
            <h2>Your personalized design</h2>
            <p>
              Please check both lines of text, capitalization, punctuation, illustration, and color
              choices before approving an order. Plant-name suggestions can help with spelling, but
              you decide which name belongs on your tag. Illustrations are decorative
              interpretations of plants.
            </p>
            <h2>Ordering and availability</h2>
            <p>
              Saving a design in your bag does not place an order. Pricing, available PETG colors,
              delivery charges, and order timing will be confirmed before payment. Colors on a
              screen are a visual guide; the finished material may look different in natural light.
            </p>
            <h2>Custom text and artwork</h2>
            <p>
              Please only submit words and names you have permission to use. Keep text short enough
              to read comfortably on the tag.
            </p>
            <h2>Changes and cancellations</h2>
            <p>
              For a personalized item, the best time to request a change is before it is made. Final
              change and cancellation terms will be available before purchases begin.
            </p>
          </>
        )}
        {slug === 'shipping' && (
          <>
            <PolicyDraft />
            <h2>From LuLu to your garden</h2>
            <p>
              Your tag design is personal to you. Production timing, delivery destinations, and
              shipping options will be published when ordering opens.
            </p>
            <h2>Clear costs before you order</h2>
            <p>
              You’ll be able to review delivery charges before payment. An estimated delivery date
              includes both the time to make your tags and the carrier’s delivery estimate.
            </p>
            <h2>Follow your order</h2>
            <p>
              When your order ships, use your order reference and email address to see available
              tracking information. Carrier delivery estimates may change.
            </p>
            <Link className="button outline" href="/track-order">
              Track my order ↗
            </Link>
            <h2>A change of address or a delivery concern?</h2>
            <p>
              Contact LuLu with your order reference and a description of what needs attention.
              Final guidance for address changes and missing parcels will be included in the
              published shipping policy.
            </p>
          </>
        )}
        {slug === 'returns' && (
          <>
            <PolicyDraft />
            <h2>Personalized means made for you</h2>
            <p>
              Please take a moment to review your design before ordering. Check botanical spelling,
              accents, punctuation, colors, and the illustration in your preview.
            </p>
            <h2>If something isn’t right</h2>
            <p>
              Contact LuLu with your order reference and a description of the issue. Final terms for
              damage, manufacturing faults, remakes, and changes to personalized wording will be
              published before ordering opens.
            </p>
            <h2>Your rights</h2>
            <p>Nothing in this draft removes the consumer rights that apply where you live.</p>
            <Link className="button outline" href="/contact">
              Get in touch ↗
            </Link>
          </>
        )}
        {slug === 'accessibility' && (
          <>
            <p>
              A plant tag should make a name easier to find and read. We keep that purpose in mind,
              from the lettering on your tag to the way you design it here.
            </p>
            <h2>A clearer name at a glance</h2>
            <p>
              Both lines of text take center stage. Choose a familiar common name with upright
              lettering, or use a scientific name. Shorter wording allows larger, more open
              lettering.
            </p>
            <p>
              Choose a strong contrast between the plaque and its raised details. Black and yellow
              is one option; a dark base with pale lettering is another. Use the enlarged preview to
              compare combinations, remembering that light and the finished PETG color affect
              readability outdoors.
            </p>
            <p>
              Raised lettering is not Braille. If you have a particular reading or accessibility
              need, tell us what would help.
            </p>
            <h2>Using this website</h2>
            <p>
              You can move through the site with a keyboard, enlarge it with your browser’s zoom
              controls, and use the enlarged tag preview. Forms have visible labels, and keyboard
              focus is highlighted. We continue to work toward WCAG 2.2 AA accessibility guidance.
            </p>
            <h2>Something getting in your way?</h2>
            <p>
              Let us know what you were trying to do and what made it difficult. If helpful, include
              your browser or assistive technology. Your feedback helps us make LuLu easier to use.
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
      Prelaunch policy draft. Final terms will be published before ordering opens.
    </div>
  );
}
