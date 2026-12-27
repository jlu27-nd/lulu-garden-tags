'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { LockKeyhole } from 'lucide-react';
import { PageHeading } from '@/components/page-heading';
import { useCart } from '@/components/cart-provider';
import { getDesignColors } from '@/lib/design';
export default function Checkout() {
  const { items, ready, subtotal, pricingApproved } = useCart();
  const [enabled, setEnabled] = useState(false),
    [checked, setChecked] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const requestId = useRef('');
  useEffect(() => {
    requestId.current = crypto.randomUUID();
    fetch('/api/settings')
      .then((r) => r.json())
      .then((data) => {
        setEnabled(data.commerceEnabled === true);
        setChecked(true);
      })
      .catch(() => setChecked(true));
  }, []);
  return (
    <>
      <PageHeading title="Review your garden tags">
        Check your names, colors, and quantities before ordering.
      </PageHeading>
      <div className="checkout-layout">
        {ready && !items.length ? (
          <div className="empty-state">
            <h2>Your bag is empty.</h2>
            <p>Create a personalized tag to get started.</p>
            <Link href="/design" className="button primary">
              Design a tag ↗
            </Link>
          </div>
        ) : (
          <div className="form-panel">
            <h2>Your order</h2>
            {items.map((item) => (
              <div className="summary-row" key={item.id}>
                <span>
                  {item.design.line1} / {item.design.line2}
                  <small className="checkout-color-description">
                    {getDesignColors(item.design).base.name} plaque ·{' '}
                    {getDesignColors(item.design).detail.name} lettering
                  </small>
                </span>
                <span>× {item.quantity}</span>
              </div>
            ))}
            <div className="summary-row summary-total">
              <span>Items subtotal</span>
              <span>
                {pricingApproved ? `$${(subtotal / 100).toFixed(2)}` : 'Price to be confirmed'}
              </span>
            </div>
            <p>Your final total, including shipping and any tax, will be shown before payment.</p>
            {checked && !enabled && (
              <div className="notice notice-warning" role="status">
                <strong>Ordering opens soon.</strong>
                <br />
                Your designs are saved. We are not accepting payment yet. Please return when
                ordering opens to confirm pricing and color availability.
              </div>
            )}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setBusy(true);
                setError('');
                try {
                  const data = new FormData(e.currentTarget);
                  const response = await fetch('/api/checkout', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      items: items.map(({ design, quantity }) => ({ design, quantity })),
                      email: data.get('email'),
                      requestId: requestId.current,
                    }),
                  });
                  const result = await response.json();
                  if (!response.ok)
                    throw new Error(result.error || 'Checkout could not be started.');
                  const url = new URL(result.url);
                  if (url.protocol !== 'https:' || url.hostname !== 'checkout.stripe.com')
                    throw new Error('Checkout returned an unexpected destination.');
                  window.location.assign(url.toString());
                } catch (err) {
                  setError(err instanceof Error ? err.message : 'Please try again.');
                  setBusy(false);
                }
              }}
            >
              <div className="field" style={{ marginTop: 25 }}>
                <label htmlFor="checkout-email">Order email</label>
                <input
                  id="checkout-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  disabled={!enabled}
                />
              </div>
              <label className="checkout-approval">
                <input type="checkbox" required disabled={!enabled} />{' '}
                <span>
                  I have checked both text lines, spelling, illustration, and the{' '}
                  <Link href="/returns">custom order policy</Link>.
                </span>
              </label>
              <button
                className="button primary full"
                disabled={!enabled || busy || !items.length}
                style={{ marginTop: 22 }}
              >
                <LockKeyhole size={16} />
                {busy ? 'Opening secure checkout…' : 'Continue to secure checkout'}
              </button>
              {error && (
                <p role="alert" className="notice notice-error" style={{ marginTop: 20 }}>
                  {error}
                </p>
              )}
            </form>
            <p style={{ marginTop: 20 }}>
              <Link className="text-link" href="/cart">
                ← Back to your bag
              </Link>
            </p>
          </div>
        )}
      </div>
    </>
  );
}
