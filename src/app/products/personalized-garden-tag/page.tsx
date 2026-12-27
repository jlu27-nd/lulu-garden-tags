import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ProductPortrait } from '@/components/product-portrait';
import { FaqList } from '@/components/faq-list';
import { getSettings } from '@/lib/server/settings';
export const metadata = { title: 'Personalized botanical garden tag' };
const specs = [
  ['Plaque size', '95 × 45 mm (about 3¾ × 1¾ in)'],
  ['Overall thickness', '5.8 mm'],
  ['Lettering & border', 'Raised 0.8 mm'],
  ['Material', 'Two-color PETG'],
  ['Personalization', 'Two text lines + one illustration'],
  ['Colors', 'Any available PETG colors'],
  ['Mounting', 'Concealed rear recess for a garden staple'],
];
export default async function Product() {
  const settings = await getSettings();
  return (
    <>
      <div className="section-shell breadcrumbs">
        <Link href="/shop">Garden tags</Link> / Personalized botanical tag
      </div>
      <section className="section-shell product-detail">
        <ProductPortrait />
        <div className="product-detail-copy">
          <p className="product-category">LuLu Garden Tags</p>
          <h1>
            Personalized
            <br />
            botanical tag.
          </h1>
          <p>
            A plant label you can make your own, with prominent raised lettering and a matching
            botanical illustration. Choose a common or scientific name, add a second line, and set
            the plaque and detail colors.
          </p>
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
              Ordering opens soon. Save your design in the meantime.
            </p>
          )}
          <table className="spec-table">
            <caption className="sr-only">Garden tag product details</caption>
            <tbody>
              {specs.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>
            For easier reading, choose contrasting plaque and lettering colors. A common name can
            appear in upright type on the first line.
          </p>
          <p className="order-availability">
            Color and mounting hardware availability will be confirmed before ordering. Product
            illustrations show the design; screen colors may differ from PETG.
          </p>
        </div>
      </section>
      <section className="section-shell product-page-faq">
        <h2>Choosing your tag</h2>
        <FaqList limit={4} />
      </section>
    </>
  );
}
