'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
export function OrderConfirmation() {
  const params = useSearchParams();
  const session = params.get('session_id');
  const [result, setResult] = useState<{
    reference?: string;
    paid?: boolean;
    status?: string;
    error?: string;
  } | null>(null);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    if (!session) return;
    let active = true;
    fetch(`/api/order-confirmation?session_id=${encodeURIComponent(session)}`, {
      cache: 'no-store',
    })
      .then((r) => r.json())
      .then((data) => {
        if (active) setResult(data);
      })
      .catch(() => {
        if (active)
          setResult({ error: 'We couldn’t check this order right now. Please try again.' });
      });
    return () => {
      active = false;
    };
  }, [session, retry]);
  return (
    <div className="checkout-layout form-panel">
      {!session ? (
        <>
          <h2>No order to confirm yet.</h2>
          <p>
            Payment is confirmed only after a verified message from our payment provider. A visit to
            this page does not create an order.
          </p>
          <Link href="/design" className="button primary">
            Design a tag ↗
          </Link>
        </>
      ) : result?.paid ? (
        <>
          <div className="eyebrow">PAYMENT CONFIRMED</div>
          <h2>A little something for your garden.</h2>
          <p>
            Your order reference is <strong>{result.reference}</strong>. Your design is now awaiting
            review before production.
          </p>
          <Link href="/track-order" className="button primary">
            Track your order ↗
          </Link>
        </>
      ) : (
        <>
          <h2>Checking your payment.</h2>
          <p role="status">
            {result?.error ||
              'Your order is not yet confirmed. We’ll show confirmation once the payment provider has verified it.'}
          </p>
          <button className="button primary" onClick={() => setRetry((n) => n + 1)}>
            Check again
          </button>
          <p style={{ marginTop: 20 }}>
            You can also use your order reference and email on the{' '}
            <Link href="/track-order" className="text-link">
              tracking page
            </Link>
            .
          </p>
        </>
      )}
    </div>
  );
}
