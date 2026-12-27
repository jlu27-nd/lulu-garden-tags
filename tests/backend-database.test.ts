import { beforeAll, afterAll, beforeEach, describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';
import { readFile } from 'node:fs/promises';
const db = new PGlite();
const order = '423a1aa5-aa47-44ff-a79f-0c6cd3af86a8';
const request = 'ad1a58b9-c94f-4be0-a0b5-8cc72fa4c214';
beforeAll(async () => {
  await db.exec(
    'create role anon; create role authenticated; create role service_role bypassrls; create schema storage; create table storage.buckets(id text primary key,name text,public boolean,file_size_limit bigint,allowed_mime_types text[]);',
  );
  await db.exec(
    await readFile(
      new URL('../supabase/migrations/20261227041356_initial_commerce.sql', import.meta.url),
      'utf8',
    ),
  );
}, 20000);
afterAll(async () => {
  await db.close();
});
beforeEach(async () => {
  await db.exec(
    'reset role; truncate public.orders,public.order_items,public.manufacturing_jobs,public.shipments,public.email_outbox,public.webhook_events,public.audit_log,public.shipping_quotes,public.shipping_label_attempts cascade;',
  );
  await db.query(
    "select public.create_order_draft($1,'LULU-FIXTURE',$2,'fingerprint','customer@example.com',1200,$3::jsonb,$4::jsonb,$5::jsonb)",
    [
      order,
      request,
      JSON.stringify([
        {
          design: { version: 1, line1: 'Abies concolor', line2: 'White fir' },
          quantity: 1,
          unit_price_cents: 1200,
        },
      ]),
      JSON.stringify({ approvedGeometryAsset: 'assets/owner-validated-original.3mf' }),
      JSON.stringify({ shippingCents: 600, taxEnabled: false }),
    ],
  );
  await db.query("update public.orders set stripe_session_id='cs_test_fixture' where id=$1", [
    order,
  ]);
});
async function pay(id = 'evt_valid', amount = 1200) {
  return db.query<{ fulfill_checkout: boolean }>(
    "select public.fulfill_checkout($1,'cs_test_fixture',$2,$3,1800,'usd','customer@example.com','pi_fixture','{}'::jsonb)",
    [id, order, amount],
  );
}
describe('PostgreSQL commerce transactions and privileges', () => {
  it('stores the immutable design and approved geometry reference with a draft', async () => {
    const result = await db.query<{ manufacturing_spec: { approvedGeometryAsset: string } }>(
      'select manufacturing_spec from public.orders where id=$1',
      [order],
    );
    expect(result.rows[0].manufacturing_spec.approvedGeometryAsset).toBe(
      'assets/owner-validated-original.3mf',
    );
    const items = await db.query('select id from public.order_items');
    expect(items.rows).toHaveLength(1);
  });
  it('commits one payment, one manufacturing job and one email across duplicate webhook deliveries', async () => {
    expect((await pay()).rows[0].fulfill_checkout).toBe(true);
    expect((await pay()).rows[0].fulfill_checkout).toBe(false);
    expect((await pay('evt_second_delivery')).rows[0].fulfill_checkout).toBe(false);
    for (const table of ['manufacturing_jobs', 'email_outbox'])
      expect((await db.query(`select id from public.${table}`)).rows).toHaveLength(1);
    expect(
      (await db.query<{ status: string }>('select status from public.orders')).rows[0].status,
    ).toBe('paid');
  });
  it('rolls back a mismatched payment including its event receipt so retries can recover', async () => {
    await expect(pay('evt_bad', 100)).rejects.toThrow('Checkout mismatch');
    expect((await db.query('select id from public.webhook_events')).rows).toHaveLength(0);
    expect((await db.query('select id from public.manufacturing_jobs')).rows).toHaveLength(0);
    expect(
      (await db.query<{ status: string }>('select status from public.orders')).rows[0].status,
    ).toBe('awaiting_payment');
  });
  it.each([
    {
      label: 'missing subtotal',
      subtotal: null,
      total: 1800,
      currency: 'usd',
      email: 'customer@example.com',
    },
    {
      label: 'missing currency',
      subtotal: 1200,
      total: 1800,
      currency: null,
      email: 'customer@example.com',
    },
    {
      label: 'missing total',
      subtotal: 1200,
      total: null,
      currency: 'usd',
      email: 'customer@example.com',
    },
    {
      label: 'zero total',
      subtotal: 1200,
      total: 0,
      currency: 'usd',
      email: 'customer@example.com',
    },
    {
      label: 'total below subtotal',
      subtotal: 1200,
      total: 1199,
      currency: 'usd',
      email: 'customer@example.com',
    },
    { label: 'empty email', subtotal: 1200, total: 1800, currency: 'usd', email: '  ' },
  ])('rolls back a payment with $label', async ({ subtotal, total, currency, email }) => {
    await expect(
      db.query(
        "select public.fulfill_checkout('evt_incomplete','cs_test_fixture',$1,$2,$3,$4,$5,'pi_fixture','{}'::jsonb)",
        [order, subtotal, total, currency, email],
      ),
    ).rejects.toThrow('Checkout mismatch');
    expect((await db.query('select id from public.webhook_events')).rows).toHaveLength(0);
    expect((await db.query('select id from public.manufacturing_jobs')).rows).toHaveLength(0);
    expect((await db.query('select id from public.email_outbox')).rows).toHaveLength(0);
    expect(
      (await db.query<{ status: string }>('select status from public.orders')).rows[0].status,
    ).toBe('awaiting_payment');
  });
  it('does not let a public client read orders or call fulfillment functions', async () => {
    await db.exec('set role anon');
    try {
      await expect(db.query('select * from public.orders')).rejects.toThrow('permission denied');
      await expect(pay()).rejects.toThrow('permission denied');
    } finally {
      await db.exec('reset role');
    }
  });
  it('permits service-mediated fulfillment with explicit grants', async () => {
    await db.exec('set role service_role');
    try {
      expect((await pay()).rows[0].fulfill_checkout).toBe(true);
    } finally {
      await db.exec('reset role');
    }
  });
  it('rejects skipping manufacturing states and stale concurrent updates', async () => {
    await pay();
    await expect(
      db.query("select public.transition_order($1,'paid','shipped',null,'invalid skip')", [order]),
    ).rejects.toThrow('Invalid transition');
    const first = await db.query<{ transition_order: boolean }>(
      "select public.transition_order($1,'paid','reviewing',null,'proof checked')",
      [order],
    );
    expect(first.rows[0].transition_order).toBe(true);
    const stale = await db.query<{ transition_order: boolean }>(
      "select public.transition_order($1,'paid','reviewing',null,'stale attempt')",
      [order],
    );
    expect(stale.rows[0].transition_order).toBe(false);
  });
  it('does not mark an order shipped without a recorded shipping label', async () => {
    await db.query("update public.orders set status='ready_to_ship' where id=$1", [order]);
    await expect(
      db.query(
        "select public.transition_order($1,'ready_to_ship','shipped',null,'carrier handoff')",
        [order],
      ),
    ).rejects.toThrow('Shipping label required');
  });
  it('atomically consumes durable rate limits', async () => {
    for (let i = 0; i < 2; i++)
      expect(
        (
          await db.query<{ consume_rate_limit: boolean }>(
            "select public.consume_rate_limit('fixture',2,60)",
          )
        ).rows[0].consume_rate_limit,
      ).toBe(true);
    expect(
      (
        await db.query<{ consume_rate_limit: boolean }>(
          "select public.consume_rate_limit('fixture',2,60)",
        )
      ).rows[0].consume_rate_limit,
    ).toBe(false);
  });
  it('records full refunds once and closes the production queue', async () => {
    await pay();
    await db.query("select public.record_refund('evt_refund','pi_fixture',true,1800)");
    await db.query("select public.record_refund('evt_refund','pi_fixture',true,1800)");
    expect(
      (await db.query<{ status: string }>('select status from public.orders')).rows[0].status,
    ).toBe('refunded');
    expect(
      (await db.query("select id from public.audit_log where action='refund_recorded'")).rows,
    ).toHaveLength(1);
  });
  it('does not requeue an active send or a sent message, and records a reconciled retry', async () => {
    await pay();
    const jobs = await db.query<{ id: string }>('select id from public.email_outbox');
    const id = jobs.rows[0].id;
    await db.query('select * from public.claim_email_jobs()');
    expect(
      (
        await db.query<{ retry_email_job: boolean }>(
          "select public.retry_email_job($1,null,'provider reviewed')",
          [id],
        )
      ).rows[0].retry_email_job,
    ).toBe(false);
    await db.query(
      "update public.email_outbox set lease_until=now()-interval '1 minute',last_error='provider failure' where id=$1",
      [id],
    );
    expect(
      (
        await db.query<{ retry_email_job: boolean }>(
          "select public.retry_email_job($1,null,'provider confirmed no delivery')",
          [id],
        )
      ).rows[0].retry_email_job,
    ).toBe(true);
    await db.query('update public.email_outbox set sent_at=now(),attempts=1 where id=$1', [id]);
    expect(
      (
        await db.query<{ retry_email_job: boolean }>(
          "select public.retry_email_job($1,null,'attempted duplicate')",
          [id],
        )
      ).rows[0].retry_email_job,
    ).toBe(false);
  });
  it('preserves original item prices and shipping charges across a draft retry after settings change', async () => {
    await db.query(
      "select public.create_order_draft($1,'LULU-RETRY',$2,'fingerprint','customer@example.com',1300,'[]'::jsonb,'{}'::jsonb,'{\"shippingCents\":900}'::jsonb)",
      ['579c363f-e79e-41f1-ae29-40d58ca386f2', request],
    );
    const result = await db.query<{
      subtotal_cents: number;
      checkout_spec: { shippingCents: number };
    }>('select subtotal_cents,checkout_spec from public.orders');
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].subtotal_cents).toBe(1200);
    expect(result.rows[0].checkout_spec.shippingCents).toBe(600);
    const items = await db.query<{ unit_price_cents: number }>(
      'select unit_price_cents from public.order_items',
    );
    expect(items.rows[0].unit_price_cents).toBe(1200);
  });
});
