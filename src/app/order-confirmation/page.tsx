import { Suspense } from 'react';
import { PageHeading } from '@/components/page-heading';
import { OrderConfirmation } from '@/components/order-confirmation';
export const metadata = { title: 'Order confirmation' };
export default function Confirmation() {
  return (
    <>
      <PageHeading title="Your order confirmation" />
      <Suspense fallback={<div className="loading-state">Checking order details…</div>}>
        <OrderConfirmation />
      </Suspense>
      <div style={{ height: 65 }} />
    </>
  );
}
