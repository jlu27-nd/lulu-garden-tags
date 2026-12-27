import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import Stripe from 'stripe';
vi.mock('server-only', () => ({}));
const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock('../src/lib/server/db', () => ({ database: () => ({ rpc }) }));
vi.mock('../src/lib/server/checkout', async () => {
  const StripeModule = await import('stripe');
  return { stripeClient: () => new StripeModule.default('sk_test_local_fixture') };
});
import { POST } from '../src/app/api/webhooks/stripe/route';
const stripe = new Stripe('sk_test_local_fixture');
const secret = 'whsec_local_verification_fixture';
function eventRequest(
  paymentStatus = 'paid',
  signatureValid = true,
  overrides: Record<string, unknown> = {},
) {
  const payload = JSON.stringify({
    id: 'evt_fixture',
    object: 'event',
    type: 'checkout.session.completed',
    data: {
      object: {
        id: 'cs_test_fixture',
        payment_status: paymentStatus,
        metadata: { order_id: '423a1aa5-aa47-44ff-a79f-0c6cd3af86a8' },
        customer_details: { email: 'customer@example.com' },
        amount_subtotal: 1200,
        amount_total: 1800,
        currency: 'usd',
        payment_intent: 'pi_fixture',
        collected_information: {
          shipping_details: { name: 'Garden Customer', address: { country: 'US' } },
        },
        ...overrides,
      },
    },
  });
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: signatureValid ? secret : 'wrong_secret',
  });
  return new Request('https://lulu.example/api/webhooks/stripe', {
    method: 'POST',
    body: payload,
    headers: { 'stripe-signature': signature },
  });
}
beforeEach(() => {
  vi.stubEnv('STRIPE_WEBHOOK_SECRET', secret);
  rpc.mockResolvedValue({ data: true, error: null });
});
afterEach(() => vi.unstubAllEnvs());
describe('Stripe payment authority', () => {
  it('rejects an invalid signature before touching order records', async () => {
    const result = await POST(eventRequest('paid', false));
    expect(result.status).toBe(400);
    expect(rpc).not.toHaveBeenCalled();
  });
  it('does not manufacture from a completed but unpaid session', async () => {
    const result = await POST(eventRequest('unpaid'));
    expect(result.status).toBe(200);
    expect(rpc).not.toHaveBeenCalled();
  });
  it('submits a verified paid session to the atomic idempotent fulfillment function', async () => {
    const result = await POST(eventRequest());
    expect(result.status).toBe(200);
    expect(rpc).toHaveBeenCalledWith(
      'fulfill_checkout',
      expect.objectContaining({
        p_event_id: 'evt_fixture',
        p_session_id: 'cs_test_fixture',
        p_subtotal: 1200,
        p_total: 1800,
        p_currency: 'usd',
        p_email: 'customer@example.com',
      }),
    );
  });
  it.each([
    { amount_subtotal: null },
    { amount_total: null },
    { currency: null },
    { amount_total: 0 },
    { amount_total: 1199 },
  ])('rejects a validly signed event with incomplete payment amounts %j', async (overrides) => {
    const result = await POST(eventRequest('paid', true, overrides));
    expect(result.status).toBe(422);
    expect(rpc).not.toHaveBeenCalled();
  });
  it('returns a retryable error when persistence fails', async () => {
    rpc.mockResolvedValue({ error: new Error('database temporarily unavailable') });
    const result = await POST(eventRequest());
    expect(result.status).toBe(500);
  });
});
