import { expect, test } from '@playwright/test';

test('cross-site checkout and administration requests are rejected', async ({ request }) => {
  for (const route of ['/api/checkout', '/api/admin/shipping', '/api/inquiries']) {
    const response = await request.post(route, {
      headers: { origin: 'https://untrusted.example' },
      data: {},
    });
    expect(response.status(), route).toBe(403);
    expect(await response.json()).toMatchObject({ error: 'Request origin could not be verified.' });
  }
});

test('unsigned payment notifications never fulfill an order', async ({ request }) => {
  const response = await request.post('/api/webhooks/stripe', {
    data: { type: 'checkout.session.completed', data: { object: { payment_status: 'paid' } } },
  });
  expect([400, 503]).toContain(response.status());
  expect(await response.json()).not.toMatchObject({ received: true });
});
