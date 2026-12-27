import Link from 'next/link';
import { Brand } from './brand';
import type { ShopSettings } from '@/lib/server/settings';
export function Footer({ settings }: { settings: ShopSettings }) {
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div>
          <Brand footer />
          <p>
            Personalized garden markers.
            <br />
            Made for the names you want to keep.
          </p>
          <Link href="/about" className="footer-about">
            Meet LuLu
          </Link>
        </div>
        <div>
          <h3>Garden tags</h3>
          <Link href="/design">Create a tag</Link>
          <Link href="/products/personalized-garden-tag">Product details</Link>
          <Link href="/how-it-works">How to customize</Link>
          <Link href="/bulk-orders">Clubs & collections</Link>
        </div>
        <div>
          <h3>Customer care</h3>
          <Link href="/faq">Questions & answers</Link>
          <Link href="/track-order">Track my order</Link>
          <Link href="/contact">Contact LuLu</Link>
          <Link href="/accessibility">Accessibility</Link>
          {settings.contactEmail && (
            <a href={`mailto:${settings.contactEmail}`}>{settings.contactEmail}</a>
          )}
        </div>
        <div className="footer-note">
          <h3>Choosing your colors</h3>
          <p>
            Explore a suggested pairing or request a particular PETG shade. We confirm availability
            before production.
          </p>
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
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} LuLu Garden Tags</span>
        <div>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/shipping">Shipping</Link>
          <Link href="/returns">Returns & custom orders</Link>
        </div>
      </div>
    </footer>
  );
}
