'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ShoppingBag, Menu, X, ArrowUpRight } from 'lucide-react';
import { Brand } from './brand';
import { useCart } from './cart-provider';
export function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const { count } = useCart();
  return (
    <>
      <div className="announcement">
        Thoughtfully made. Personally yours. <span>A little love for every garden.</span>
      </div>
      <header className="site-header">
        <div className="nav-wrap">
          <Brand />
          <nav aria-label="Main navigation" className={open ? 'main-nav is-open' : 'main-nav'}>
            {[
              ['/shop', 'The collection'],
              ['/how-it-works', 'How it works'],
              ['/about', 'Our story'],
            ].map(([href, label]) => (
              <Link
                href={href}
                key={href}
                aria-current={path === href ? 'page' : undefined}
                onClick={() => setOpen(false)}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="nav-actions">
            <Link className="nav-design" href="/design">
              Design your tag <ArrowUpRight size={15} />
            </Link>
            <Link className="cart-link" href="/cart" aria-label={`Shopping bag, ${count} items`}>
              <ShoppingBag size={21} />
              <span>{count}</span>
            </Link>
            <button
              className="menu-toggle icon-button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
