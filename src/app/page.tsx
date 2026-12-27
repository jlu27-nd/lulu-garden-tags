import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Leaf,
  Sun,
  Eye,
  Heart,
  Ruler,
  PencilLine,
  PackageCheck,
  Flower2,
} from 'lucide-react';
import { GardenScene, BotanicalBranch } from '@/components/garden-scene';
import { FaqList } from '@/components/faq-list';
import { TagPreview } from '@/components/tag-preview';
import { defaultDesign } from '@/lib/design';
import { getSettings } from '@/lib/server/settings';
export default async function Home() {
  const settings = await getSettings();
  return (
    <>
      <section className="hero section-shell">
        <div className="hero-copy">
          <div className="eyebrow">
            <span /> SMALL TAGS. DEEP ROOTS.
          </div>
          <h1>
            Every plant has <br />a name.
            <br />
            <em>
              Make it feel <br />
              at home.
            </em>
          </h1>
          <p>
            Beautifully personal garden markers.
            <br />
            Thoughtfully designed for the things you grow.
          </p>
          <Link className="button primary" href="/design">
            Design your tag <ArrowUpRight size={18} />
          </Link>
          <div className="hero-footnote">
            <Leaf size={16} />
            <span>Your plant. Your words. A little LuLu.</span>
          </div>
        </div>
        <div className="hero-art">
          <GardenScene />
          <div className="hero-art-note">
            <span>A PLACE FOR EVERY PLANT</span>
            <span>And a story behind every name.</span>
          </div>
        </div>
      </section>
      <div className="benefit-strip">
        <span>
          <PencilLine />
          Made personal
        </span>
        <span>
          <Sun />
          Designed for the outdoors
        </span>
        <span>
          <Eye />
          High-contrast by design
        </span>
        <span>
          <Heart />
          Family operated
        </span>
      </div>
      <section className="section-shell introduction">
        <div className="section-kicker">GROW A GARDEN THAT’S YOURS</div>
        <h2>
          A little marker.
          <br />
          <em>A meaningful detail.</em>
        </h2>
        <p>
          For the conifer you searched years to find. The rose from someone special. Or the basil
          you’re still getting to know. Give every plant a beautiful place in the garden.
        </p>
        <Link className="text-link" href="/shop">
          Meet your new garden companions <ArrowRight size={17} />
        </Link>
      </section>
      <section className="section-shell collection-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">THOUGHTFULLY SIMPLE</div>
            <h2>
              One beautiful tag.
              <br />
              <em>Endless possibilities.</em>
            </h2>
          </div>
          <p>
            Two lines of your words. One botanical detail.
            <br />
            Something entirely your own.
          </p>
        </div>
        <div className="product-grid">
          {[
            {
              title: 'For your collection',
              sub: 'The names worth knowing.',
              line1: 'Abies concolor',
              line2: 'White fir',
              illustrationId: 'fir',
              className: 'product-sage',
            },
            {
              title: 'For your everyday favorites',
              sub: 'A little order in the growing.',
              line1: 'Salvia rosmarinus',
              line2: 'Kitchen rosemary',
              illustrationId: 'herb',
              className: 'product-sand',
            },
            {
              title: 'For the memories',
              sub: 'A story that keeps on growing.',
              line1: 'Rosa',
              line2: 'For Grandma',
              illustrationId: 'rose',
              className: 'product-blush',
            },
          ].map((p) => (
            <Link
              href={`/design?illustration=${p.illustrationId}`}
              className="product-card"
              key={p.title}
            >
              <div className={`product-art ${p.className}`}>
                <BotanicalBranch className="product-leaf" />
                <TagPreview
                  design={{
                    ...defaultDesign,
                    line1: p.line1,
                    line2: p.line2,
                    illustrationId: p.illustrationId,
                  }}
                />
                <span className="product-art-label">ILLUSTRATIVE RENDERING</span>
              </div>
              <div className="product-info">
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.sub}</p>
                </div>
                <ArrowUpRight size={22} />
              </div>
            </Link>
          ))}
        </div>
        <p className="price-note">
          Personalized botanical tag · ${(settings.unitPriceCents / 100).toFixed(2)}
          {settings.pricingApproved
            ? ' per tag'
            : ' development price · final pricing to be confirmed'}
        </p>
      </section>
      <section className="how-section">
        <div className="section-shell">
          <div className="section-heading">
            <div>
              <div className="eyebrow">A FEW LITTLE STEPS</div>
              <h2>
                From your imagination
                <br />
                <em>to your garden.</em>
              </h2>
            </div>
            <Link className="text-link" href="/how-it-works">
              See how it works <ArrowRight size={17} />
            </Link>
          </div>
          <div className="steps-grid">
            {[
              [
                '01',
                PencilLine,
                'Make it yours',
                'Find your plant, add a personal touch, and choose a botanical illustration.',
              ],
              [
                '02',
                Eye,
                'See your vision',
                'Watch your design come to life. Check every name and detail in your live preview.',
              ],
              [
                '03',
                PackageCheck,
                'Give it a home',
                'After production approval, your marker is made to order and sent to your garden.',
              ],
            ].map(([n, Icon, title, description]) => {
              const I = Icon as typeof PencilLine;
              return (
                <div className="step" key={String(n)}>
                  <div className="step-top">
                    <span>{String(n)}</span>
                    <I size={28} strokeWidth={1.3} />
                  </div>
                  <h3>{String(title)}</h3>
                  <p>{String(description)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <section className="section-shell details-section">
        <div className="detail-art">
          <div className="detail-drawing">
            <TagPreview design={defaultDesign} />
            <div className="dimension-rule">
              <span />
              95 mm
              <span />
            </div>
          </div>
          <div className="detail-label">GOOD DESIGN IS IN THE DETAILS.</div>
        </div>
        <div className="detail-copy">
          <div className="eyebrow">EASY TO READ. EASY TO LOVE.</div>
          <h2>
            Little details.
            <br />
            <em>Thoughtful design.</em>
          </h2>
          <p>
            Distinctive yellow lettering on a black plaque makes each name stand out. An arched
            shape, raised details, and concealed mounting keep the focus on your plants.
          </p>
          <ul className="feature-list">
            <li>
              <Eye />
              <div>
                <strong>Clarity comes first</strong>
                <span>High contrast, legible text, and an optional common-name display.</span>
              </div>
            </li>
            <li>
              <Ruler />
              <div>
                <strong>Room for what matters</strong>
                <span>95 × 45 mm, with exactly two lines and one botanical illustration.</span>
              </div>
            </li>
            <li>
              <Leaf />
              <div>
                <strong>Designed with the garden in mind</strong>
                <span>Two-color PETG construction with a raised border and lettering.</span>
              </div>
            </li>
          </ul>
          <Link href="/products/personalized-garden-tag" className="text-link">
            A closer look at the tag <ArrowRight size={17} />
          </Link>
        </div>
      </section>
      <section className="story-band">
        <BotanicalBranch className="story-branch" />
        <div className="section-shell story-content">
          <div className="eyebrow">FROM OUR FAMILY TO YOUR GARDEN</div>
          <h2>
            For the love
            <br />
            of <em>growing things.</em>
          </h2>
          <p>{settings.businessStory}</p>
          <Link className="button light" href="/about">
            A little about LuLu <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
      <section className="section-shell club-section">
        <Flower2 size={45} strokeWidth={1} />
        <div>
          <div className="eyebrow">GARDENS GROW BETTER TOGETHER</div>
          <h2>A whole garden in mind?</h2>
          <p>
            Garden clubs, nurseries, collections, and community spaces. <br />
            Let’s find a personal touch for every plant.
          </p>
        </div>
        <Link href="/bulk-orders" className="button outline">
          Let’s talk bulk orders <ArrowUpRight size={17} />
        </Link>
      </section>
      <section className="section-shell home-faq">
        <div>
          <div className="eyebrow">A LITTLE MORE TO KNOW</div>
          <h2>
            Good questions.
            <br />
            <em>Thoughtful answers.</em>
          </h2>
          <Link className="text-link" href="/faq">
            All your questions, answered <ArrowRight size={17} />
          </Link>
        </div>
        <FaqList limit={4} />
      </section>
      <div className="development-note">
        Design preview · Ordering opens after pricing and manufacturing approval. Product renderings
        are illustrative; validated CAD assets have not yet been supplied.
      </div>
    </>
  );
}
