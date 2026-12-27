import type { Metadata } from 'next';
import './globals.css';
import { CartProvider } from '@/components/cart-provider';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { getSettings } from '@/lib/server/settings';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: {
    default: 'LuLu Garden Tags | Personalized garden markers',
    template: '%s | LuLu Garden Tags',
  },
  description:
    'Personalized PETG garden tags with raised lettering. Choose two text lines, a botanical illustration, and your own plaque and lettering colors.',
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
