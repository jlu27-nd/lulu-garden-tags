'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { Brand } from './brand';
import { useCart } from './cart-provider';
export function Header() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const { count } = useCart();
  return (
    <>
      <div className="announcement">
        <div>
          <span>Family-operated garden tag makers</span>
          <Link href="/design">Personalize your text & colors</Link>
        </div>
      </div>
      <header className="site-header">
        <div className="nav-wrap">
          <Brand />
          <nav
            id="main-navigation"
            aria-label="Main navigation"
            className={open ? 'main-nav is-open' : 'main-nav'}
          >
            {[
              ['/shop', 'Garden tags'],
              ['/how-it-works', 'How to customize'],
              ['/bulk-orders', 'Clubs & collections'],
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
              Create a tag
            </Link>
            <Link className="cart-link" href="/cart" aria-label={`Shopping bag, ${count} items`}>
              <ShoppingBag size={21} />
              <span>{count}</span>
            </Link>
            <button
              className="menu-toggle icon-button"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-controls="main-navigation"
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
