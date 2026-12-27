import Link from 'next/link';
import { Brand, Sprig } from './brand';
import type { ShopSettings } from '@/lib/server/settings';
export function Footer({ settings }: { settings: ShopSettings }) {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div>
          <Brand footer />
          <p>
            A name to remember.
            <br />A garden to make your own.
          </p>
          <span className="tiny">FAMILY OPERATED · THOUGHTFULLY DESIGNED</span>
        </div>
        <div>
          <h3>In the garden</h3>
          <Link href="/design">Design your tag</Link>
          <Link href="/shop">Shop the collection</Link>
          <Link href="/how-it-works">How it works</Link>
          <Link href="/bulk-orders">Garden clubs & bulk orders</Link>
        </div>
        <div>
          <h3>Here to help</h3>
          <Link href="/faq">Frequently asked questions</Link>
          <Link href="/track-order">Track my order</Link>
          <Link href="/contact">Contact LuLu</Link>
          <Link href="/accessibility">Accessibility</Link>
          {settings.contactEmail && (
            <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
          )}
          {settings.instagramUrl && (
            <a href={settings.instagramUrl} rel="noopener noreferrer" target="_blank">
              Instagram ↗
            </a>
          )}
          {settings.facebookUrl && (
            <a href={settings.facebookUrl} rel="noopener noreferrer" target="_blank">
              Facebook ↗
            </a>
          )}
        </div>
        <div className="footer-note">
          <Sprig />
          <h3>Rooted in the details.</h3>
          <p>Personalized botanical markers for the plants—and people—you love.</p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} LuLu Garden Tags</span>
        <div>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/shipping">Shipping</Link>
          <Link href="/returns">Custom orders & returns</Link>
        </div>
      </div>
    </footer>
  );
}
