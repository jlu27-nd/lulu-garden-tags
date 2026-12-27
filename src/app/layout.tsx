import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/components/cart-provider';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { getSettings } from '@/lib/server/settings';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: {
    default: 'LuLu Garden Tags | A beautiful place for every plant name',
    template: '%s | LuLu Garden Tags',
  },
  description:
    'Thoughtfully designed, customizable botanical garden markers. Two lines, a botanical illustration, and a little personality for your garden.',
  robots: { index: false, follow: false },
};
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  return (
    <html lang="en">
      <body>
        <CartProvider>
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Footer settings={settings} />
        </CartProvider>
      </body>
    </html>
  );
}
