'use client';
import { useState } from 'react';
import { PageHeading } from '@/components/page-heading';
type Order = {
  reference: string;
  status: string;
  createdAt: string;
  trackingNumber: string | null;
  trackingUrl: string | null;
  carrier: string | null;
  trackingStatus: string | null;
};
export default function TrackOrder() {
  const [order, setOrder] = useState<Order | null>(null),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  return (
    <>
      <PageHeading eyebrow="ON ITS WAY TO YOUR GARDEN" title="A little update on your order.">
        Enter the reference from your order confirmation and the email you used at checkout.
      </PageHeading>
      <div className="checkout-layout">
        <form
          className="form-panel"
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setError('');
            setOrder(null);
            const data = new FormData(e.currentTarget);
            try {
              const response = await fetch('/api/orders/track', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  reference: data.get('reference'),
                  email: data.get('email'),
                }),
              });
              const result = await response.json();
              if (!response.ok) throw new Error(result.error || 'We couldn’t look up your order.');
              setOrder(result.order);
            } catch (err) {
              setError(err instanceof Error ? err.message : 'Please try again.');
            } finally {
              setBusy(false);
            }
          }}
        >
          <div className="field">
            <label htmlFor="order-reference">Order reference</label>
            <input
              id="order-reference"
              name="reference"
              required
              minLength={5}
              maxLength={50}
              autoComplete="off"
            />
          </div>
          <div className="field">
            <label htmlFor="order-email">Order email</label>
            <input id="order-email" name="email" type="email" required autoComplete="email" />
          </div>
          <button className="button primary full" disabled={busy}>
            {busy ? 'Finding your order…' : 'Find my order ↗'}
          </button>
          {error && (
            <p className="notice notice-error" role="alert" style={{ marginTop: 20 }}>
              {error}
            </p>
          )}
        </form>
        {order && (
          <div className="tracking-card" role="status">
            <div className="eyebrow">{order.reference}</div>
            <h2>{order.status}</h2>
            <p>
              Ordered {new Date(order.createdAt).toLocaleDateString('en-US', { dateStyle: 'long' })}
            </p>
            {order.trackingNumber && (
              <p>
                {order.carrier}: {order.trackingNumber}
              </p>
            )}
            {order.trackingStatus && <p>Carrier update: {order.trackingStatus}</p>}
            {order.trackingUrl && /^https:\/\//i.test(order.trackingUrl) && (
              <a
                className="button outline"
                href={order.trackingUrl}
                rel="noopener noreferrer"
                target="_blank"
              >
                View carrier tracking ↗
              </a>
            )}
          </div>
        )}
      </div>
    </>
  );
}
