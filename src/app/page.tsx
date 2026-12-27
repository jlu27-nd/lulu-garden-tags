import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ProductPortrait } from '@/components/product-portrait';
import { TagPreview } from '@/components/tag-preview';
import { defaultDesign, COLOR_PALETTES } from '@/lib/design';
import { getSettings } from '@/lib/server/settings';
import { FaqList } from '@/components/faq-list';
import { Sprig } from '@/components/brand';
export default async function Home() {
  const settings = await getSettings();
  const forest = COLOR_PALETTES.find((p) => p.id === 'forest-ivory') ?? COLOR_PALETTES[0];
  const ivory = COLOR_PALETTES.find((p) => p.id === 'ivory-forest') ?? COLOR_PALETTES[0];
  return (
    <>
      <section className="shop-hero section-shell">
        <div className="shop-hero-copy">
          <p className="product-category">Personalized garden markers</p>
          <h1>
            Remember <br />
            every plant.
          </h1>
          <p className="hero-description">
            Give your plants a name you can read. Custom garden tags with raised lettering, a
            botanical illustration, and colors chosen by you.
          </p>
          <div className="hero-purchase">
            <Link className="button primary" href="/design">
              Create your garden tag <ArrowRight size={18} />
            </Link>
            <span>
              {settings.pricingApproved
                ? `$${(settings.unitPriceCents / 100).toFixed(2)} per personalized tag`
                : 'Design yours now · ordering opens soon'}
            </span>
          </div>
          <dl className="hero-facts">
            <div>
              <dt>Personalization</dt>
              <dd>Two lines of your text</dd>
            </div>
            <div>
              <dt>Material</dt>
              <dd>Two-color PETG</dd>
            </div>
            <div>
              <dt>Size</dt>
              <dd>95 × 45 mm</dd>
            </div>
          </dl>
        </div>
        <ProductPortrait />
      </section>
      <section className="name-section section-shell" aria-labelledby="names-heading">
        <div className="name-section-heading">
          <h2 id="names-heading">
            The right name. <br />
            In your own words.
          </h2>
          <p>
            Keep the botanical name for your collection. Use a familiar name for visitors. Or
            dedicate a plant to someone you love. Both lines are yours to choose.
          </p>
        </div>
        <div className="name-examples">
          <figure>
            <div className="example-tag example-dark">
              <TagPreview
                design={{
                  ...defaultDesign,
                  illustrationId: 'maple',
                  line1: 'Acer palmatum',
                  line2: 'Japanese maple',
                  colors: { base: forest.base, detail: forest.detail },
                }}
              />
            </div>
            <figcaption>
              <strong>Botanical & common names</strong>
              <span>For a collection you can identify and share.</span>
            </figcaption>
          </figure>
          <figure>
            <div className="example-tag example-light">
              <TagPreview
                design={{
                  ...defaultDesign,
                  illustrationId: 'rose',
                  line1: 'Rosa ‘Peace’',
                  line2: 'For Mum',
                  italicLine1: true,
                  colors: { base: ivory.base, detail: ivory.detail },
                }}
              />
            </div>
            <figcaption>
              <strong>Names with a personal meaning</strong>
              <span>Cultivars, nicknames, or a dedication.</span>
            </figcaption>
          </figure>
        </div>
      </section>
      <section className="tag-details-section" id="tag-details">
        <div className="section-shell tag-details-grid">
          <div className="tag-detail-heading">
            <p className="product-category">The garden tag, up close</p>
            <h2>Easy to read among the plants.</h2>
            <Link href="/products/personalized-garden-tag" className="text-link">
              View the tag details <ArrowRight size={17} />
            </Link>
          </div>
          <dl className="detail-definitions">
            <div>
              <dt>Raised, legible lettering</dt>
              <dd>
                Names sit above the surface. Choose a contrasting color pair to make them stand out
                against the plaque.
              </dd>
            </div>
            <div>
              <dt>A compact, arched plaque</dt>
              <dd>
                95 mm wide and 45 mm high, with rounded corners and a raised border. The overall
                thickness is 5.8 mm.
              </dd>
            </div>
            <div>
              <dt>PETG for garden use</dt>
              <dd>
                3D-printed in PETG, with separate colors for the base and raised details. The
                lettering is part of the printed design.
              </dd>
            </div>
            <div>
              <dt>Concealed mounting</dt>
              <dd>
                The rear mounting recess is designed for a garden staple, leaving the front free of
                visible fasteners.
              </dd>
            </div>
          </dl>
        </div>
      </section>
      <section className="color-editorial section-shell" id="colors">
        <div
          className="color-editorial-art"
          aria-label="Examples of forest green and ivory garden tags"
        >
          <div className="color-stack-tag stack-one">
            <TagPreview
              design={{
                ...defaultDesign,
                line1: 'Salvia',
                line2: 'Kitchen sage',
                illustrationId: 'herb',
                colors: { base: forest.base, detail: forest.detail },
              }}
            />
          </div>
          <div className="color-stack-tag stack-two">
            <TagPreview
              design={{
                ...defaultDesign,
                line1: 'Lavandula',
                line2: 'Lavender',
                illustrationId: 'flower',
                colors: { base: ivory.base, detail: ivory.detail },
              }}
            />
          </div>
          <div className="color-material-note">Color combinations shown for inspiration.</div>
        </div>
        <div className="color-editorial-copy">
          <p className="product-category">Plaque & raised details</p>
          <h2>Choose colors for your garden.</h2>
          <p>
            Choose a color for the plaque and another for the lettering, border, and illustration.
            Keep one combination throughout your garden, or use color to distinguish different beds
            and collections.
          </p>
          <p>
            Any available PETG color can be requested. Start with a suggested pairing or enter a
            particular shade in the designer.
          </p>
          <Link className="button outline" href="/design?palette=forest-ivory">
            Choose your colors <ArrowRight size={17} />
          </Link>
          <p className="color-availability">
            We confirm color availability before production. Screen colors are a guide to the
            finished material.
          </p>
        </div>
      </section>
      <section className="collection-note section-shell">
        <Sprig />
        <div>
          <h2>Labeling a whole collection?</h2>
          <p>
            For garden clubs, nurseries, botanical collections, and shared spaces. Tell us how many
            tags you need and the names you have in mind.
          </p>
        </div>
        <Link className="text-link" href="/bulk-orders">
          Discuss a larger order <ArrowRight size={17} />
        </Link>
      </section>
      <section className="buying-questions section-shell">
        <div>
          <h2>Before you choose.</h2>
          <p>Practical answers about names, colors, and ordering.</p>
          <Link href="/faq" className="text-link">
            All questions <ArrowRight size={16} />
          </Link>
        </div>
        <FaqList limit={4} />
      </section>
      <section className="closing-invitation">
        <div className="section-shell closing-inner">
          <div>
            <h2>Start with a plant you love.</h2>
            <p>
              Enter its name, choose your colors, and check the live preview. Save your design when
              you’re happy with it.
            </p>
          </div>
          <Link href="/design" className="button light">
            Create your garden tag <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
