'use client';
import Link from 'next/link';
import { Minus, Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '@/components/cart-provider';
import { TagPreview } from '@/components/tag-preview';
import { PageHeading } from '@/components/page-heading';
import { UNIT_PRICE_CENTS, getDesignColors } from '@/lib/design';
const money = (cents: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
export default function Cart() {
  const cart = useCart();
  const { items, ready, subtotal, updateQuantity, removeItem, count } = cart;
  const price = 'unitPriceCents' in cart ? Number(cart.unitPriceCents) : UNIT_PRICE_CENTS;
  return (
    <>
      <PageHeading title="Your saved garden tags" />
      {!ready ? (
        <div className="loading-state" role="status">
          Finding your saved designs…
        </div>
      ) : !items.length ? (
        <div className="empty-state">
          <ShoppingBag size={42} strokeWidth={1} />
          <h2>Your bag is ready for a design.</h2>
          <p>
            Choose your plant names, colors, and illustration. Your saved designs will appear here.
          </p>
          <Link href="/design" className="button primary">
            Design your first tag ↗
          </Link>
        </div>
      ) : (
        <div className="section-shell cart-layout">
          <div>
            {cart.error && (
              <p role="alert" className="notice notice-error">
                {cart.error}
              </p>
            )}
            {items.map((item) => (
              <article className="cart-item" key={item.id}>
                <div className="cart-thumbnail">
                  <TagPreview design={item.design} />
                </div>
                <div>
                  <h2>{item.design.line1}</h2>
                  <p>{item.design.line2}</p>
                  <p className="cart-color-description">
                    {getDesignColors(item.design).base.name} plaque ·{' '}
                    {getDesignColors(item.design).detail.name} lettering
                  </p>
                  <div className="quantity-control">
                    <button
                      aria-label={`Decrease quantity for ${item.design.line2}`}
                      disabled={item.quantity <= 1}
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    >
                      <Minus size={13} />
                    </button>
                    <span aria-label="Quantity">{item.quantity}</span>
                    <button
                      aria-label={`Increase quantity for ${item.design.line2}`}
                      disabled={item.quantity >= 100}
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      <Plus size={13} />
                    </button>
                  </div>
                  <button className="remove-button" onClick={() => removeItem(item.id)}>
                    Remove {item.design.line2}
                  </button>
                </div>
                {cart.pricingApproved && (
                  <strong className="cart-price">{money(item.quantity * price)}</strong>
                )}
              </article>
            ))}
            <p style={{ fontSize: 13, marginTop: 20 }}>
              Check each name, illustration, color, and quantity. Designs are saved in this browser.
            </p>
            <Link href="/design" className="text-link">
              Create another tag →
            </Link>
          </div>
          <aside className="cart-summary">
            <h2>Your selection</h2>
            <div className="summary-row">
              <span>
                {count} personalized {count === 1 ? 'tag' : 'tags'}
              </span>
              <span>{cart.pricingApproved ? money(subtotal) : 'Price to be confirmed'}</span>
            </div>
            <div className="summary-row">
              <span>Shipping & tax</span>
              <span>At checkout</span>
            </div>
            <div className="summary-row summary-total">
              <span>Subtotal</span>
              <span>{cart.pricingApproved ? money(subtotal) : 'Price to be confirmed'}</span>
            </div>
            <Link className="button primary full" href="/checkout">
              Review your designs →
            </Link>
            <p>
              Ordering opens soon. Final pricing and color availability will be confirmed before you
              pay.
            </p>
          </aside>
        </div>
      )}
    </>
  );
}
