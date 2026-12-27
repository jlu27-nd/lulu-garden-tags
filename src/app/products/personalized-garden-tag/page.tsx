import Link from 'next/link';
import { GardenScene } from '@/components/garden-scene';
import { FaqList } from '@/components/faq-list';
import { getSettings } from '@/lib/server/settings';
export const metadata = { title: 'Personalized botanical garden tag' };
const specs = [
  ['Plaque size', '95 × 45 mm'],
  ['Base / raised detail', '5.0 mm / 0.8 mm'],
  ['Overall thickness', '5.8 mm'],
  ['Material specification', 'Two-color PETG'],
  ['Base / text / border', 'Black / Yellow / Yellow'],
  ['Mounting standard', 'Validated Coupon E (asset required)'],
  ['Printer specification', 'Bambu Lab H2S'],
];
export default async function Product() {
  const settings = await getSettings();
  return (
    <>
      <div className="section-shell breadcrumbs">
        <Link href="/shop">The collection</Link> / Personalized botanical tag
      </div>
      <section className="section-shell product-detail">
        <GardenScene />
        <div>
          <div className="eyebrow">SMALL TAG. PERSONAL STORY.</div>
          <h1>
            Your personalized
            <br />
            <em>garden tag.</em>
          </h1>
          <p>
            Your favorite plant deserves a place of its own. Add a scientific or common name, a
            personal second line, and a stylized illustration to create a marker that feels right at
            home.
          </p>
          <p>
            <strong>${(settings.unitPriceCents / 100).toFixed(2)}</strong> per tag
            {!settings.pricingApproved && ' · provisional development price'}
          </p>
          <Link href="/design" className="button primary">
            Design your tag ↗
          </Link>
          <table className="spec-table">
            <caption className="sr-only">Initial product manufacturing specifications</caption>
            <tbody>
              {specs.map(([k, v]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="notice">
            This is an illustrative rendering. Original CAD geometry, mounting assets, print
            settings, and product photographs are required for production approval.
          </p>
        </div>
      </section>
      <section className="section-shell" style={{ paddingBottom: 70 }}>
        <h2>A little more to know.</h2>
        <FaqList limit={3} />
      </section>
    </>
  );
}
