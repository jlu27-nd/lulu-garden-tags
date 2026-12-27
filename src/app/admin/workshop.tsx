'use client';
import { useEffect, useState, type FormEvent } from 'react';
import { canTransition, orderStatuses, type OrderStatus } from '@/lib/server/order-state';
import type { ShopSettings } from '@/lib/server/settings';
import { getDesignColors, type DesignConfig } from '@/lib/design';
type Order = {
  id: string;
  reference: string;
  email: string;
  status: OrderStatus;
  subtotal_cents: number;
  created_at: string;
  order_items: { id: string; quantity: number; design: DesignConfig }[];
  shipments: { label_url: string; tracking_number: string; tracking_url: string }[];
};
type Inquiry = {
  id: string;
  name: string;
  email: string;
  kind: string;
  message: string;
  quantity: number | null;
};
type EmailJob = {
  id: string;
  recipient: string;
  kind: string;
  attempts: number;
  lease_until: string | null;
  sent_at: string | null;
  last_error: string | null;
  created_at: string;
};
type Rate = {
  object_id: string;
  amount: string;
  currency: string;
  provider: string;
  servicelevel: { name: string };
};
const fieldStyle = {
  display: 'block',
  width: '100%',
  padding: 10,
  border: '1px solid #a8b89a',
  borderRadius: 3,
  background: '#fff',
};
const panelStyle = {
  padding: 24,
  border: '1px solid #d6dccf',
  background: '#fff',
  marginBottom: 20,
};
async function api(url: string, method = 'GET', body?: unknown) {
  const response = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Request failed.');
  return result;
}
export default function AdminDashboard() {
  const [tab, setTab] = useState('Orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [settings, setSettings] = useState<ShopSettings | null>(null);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [rates, setRates] = useState<Record<string, Rate[]>>({});
  const [emails, setEmails] = useState<EmailJob[]>([]);
  async function load() {
    try {
      const [o, s, i, e] = await Promise.all([
        api('/api/admin/orders'),
        api('/api/admin/settings'),
        api('/api/admin/inquiries'),
        api('/api/admin/email'),
      ]);
      setOrders(o.orders);
      setSettings(s.settings);
      setInquiries(i.inquiries);
      setEmails(e.emails);
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Could not load the workshop.');
    }
  }
  useEffect(() => {
    void load();
  }, []);
  async function act(action: () => Promise<unknown>, message: string) {
    setBusy(true);
    setNotice('');
    try {
      await action();
      setNotice(message);
      await load();
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Something went wrong.');
    } finally {
      setBusy(false);
    }
  }
  async function uploadAsset(file: File) {
    setBusy(true);
    try {
      const form = new FormData();
      form.set('file', file);
      const response = await fetch('/api/admin/assets', { method: 'POST', body: form });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setSettings((current) =>
        current
          ? { ...current, approvedGeometryAsset: result.path, manufacturingApproved: false }
          : current,
      );
      setNotice(
        `Asset stored privately at ${result.path}. Review the original geometry, then save your shop settings.`,
      );
    } catch (e) {
      setNotice(e instanceof Error ? e.message : 'Upload failed.');
    } finally {
      setBusy(false);
    }
  }
  async function move(event: FormEvent<HTMLFormElement>, order: Order) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await act(
      () =>
        api('/api/admin/orders', 'PATCH', {
          orderId: order.id,
          from: order.status,
          to: form.get('to'),
          note: form.get('note'),
        }),
      'Order updated.',
    );
  }
  async function saveSettings(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!settings) return;
    await act(() => api('/api/admin/settings', 'PUT', settings), 'Shop settings saved.');
  }
  async function addIllustration(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await act(
      () =>
        api('/api/admin/illustrations', 'POST', {
          id: form.get('id'),
          label: form.get('label'),
          category: form.get('category'),
          svg_path: form.get('svg_path'),
          species: String(form.get('species') || '')
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean),
          genera: String(form.get('genera') || '')
            .split(',')
            .map((v) => v.trim())
            .filter(Boolean),
          families: [],
          enabled: true,
        }),
      'Illustration saved.',
    );
  }
  return (
    <section style={{ maxWidth: 1200, margin: '3rem auto', padding: '0 24px' }}>
      <div
        style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16 }}
      >
        <div>
          <p className="eyebrow">LULU WORKSHOP</p>
          <h1>Good things are growing.</h1>
        </div>
        <button
          className="button button-secondary"
          onClick={() =>
            void act(async () => {
              await api('/api/auth/logout', 'POST', {});
              window.location.assign('/admin/login');
            }, 'Signed out.')
          }
        >
          Sign out
        </button>
      </div>
      <nav
        aria-label="Workshop sections"
        style={{ display: 'flex', gap: 8, flexWrap: 'wrap', margin: '24px 0' }}
      >
        {['Orders', 'Inquiries', 'Emails', 'Shop settings', 'Illustrations'].map((label) => (
          <button
            key={label}
            className={tab === label ? 'button button-primary' : 'button button-secondary'}
            aria-current={tab === label ? 'page' : undefined}
            onClick={() => setTab(label)}
          >
            {label}
          </button>
        ))}
      </nav>
      {notice && (
        <p role="status" style={{ padding: 16, background: '#edf2e8' }}>
          {notice}
        </p>
      )}
      {tab === 'Orders' && (
        <>
          <p>
            Orders move from payment review through printing, quality check, and dispatch. Each
            change requires an operator note. Showing the latest 100 orders.
          </p>
          {orders.length === 0 && (
            <div style={panelStyle}>
              <h2>No orders yet</h2>
              <p>Paid orders will appear here after the verified Stripe webhook is received.</p>
            </div>
          )}
          {orders.map((order) => (
            <article key={order.id} style={panelStyle}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 20,
                  flexWrap: 'wrap',
                }}
              >
                <h2>{order.reference}</h2>
                <strong>{order.status.replaceAll('_', ' ')}</strong>
              </div>
              <p>
                {order.email || 'Payment pending'} ·{' '}
                {(order.subtotal_cents / 100).toLocaleString('en-US', {
                  style: 'currency',
                  currency: 'USD',
                })}{' '}
                · {new Date(order.created_at).toLocaleDateString()}
              </p>
              <ul>
                {order.order_items.map((item) => {
                  const colors = getDesignColors(item.design);
                  return (
                    <li key={item.id}>
                      {item.quantity} × <em>{item.design.line1}</em> / {item.design.line2} ·{' '}
                      <a href={`/api/admin/export?item=${item.id}`}>
                        Download development SVG proof
                      </a>
                      <p>
                        Requested PETG colors: base {colors.base.name} ({colors.base.hex}); raised
                        details {colors.detail.name} ({colors.detail.hex}). Availability requires
                        confirmation.
                      </p>
                    </li>
                  );
                })}
              </ul>
              {orderStatuses.some((status) => canTransition(order.status, status)) && (
                <form
                  onSubmit={(event) => void move(event, order)}
                  style={{ display: 'flex', gap: 12, flexWrap: 'wrap', margin: '20px 0' }}
                >
                  <label>
                    Next step
                    <select name="to" style={fieldStyle}>
                      {orderStatuses
                        .filter((status) => canTransition(order.status, status))
                        .map((status) => (
                          <option key={status} value={status}>
                            {status.replaceAll('_', ' ')}
                          </option>
                        ))}
                    </select>
                  </label>
                  <label style={{ flex: 1 }}>
                    Operator note
                    <input
                      required
                      minLength={3}
                      maxLength={2000}
                      name="note"
                      style={fieldStyle}
                      placeholder="Checks completed, any adjustments, or carrier handoff"
                    />
                  </label>
                  <button disabled={busy} className="button button-primary">
                    Save step
                  </button>
                </form>
              )}
              {order.status === 'ready_to_ship' && order.shipments.length === 0 && (
                <>
                  <button
                    className="button button-secondary"
                    disabled={busy}
                    onClick={() =>
                      void act(async () => {
                        const result = await api('/api/admin/shipping', 'POST', {
                          action: 'rates',
                          orderId: order.id,
                        });
                        setRates((previous) => ({ ...previous, [order.id]: result.rates }));
                      }, 'Shipping quotes loaded. Label purchase creates a carrier charge.')
                    }
                  >
                    Get shipping rates
                  </button>
                  {rates[order.id]?.map((rate) => (
                    <div key={rate.object_id} style={{ marginTop: 12 }}>
                      {rate.provider} · {rate.servicelevel.name} · {rate.amount} {rate.currency}{' '}
                      <button
                        className="button button-secondary"
                        disabled={busy}
                        onClick={() => {
                          if (
                            window.confirm(
                              `Buy this ${rate.amount} ${rate.currency} shipping label? This creates a carrier charge.`,
                            )
                          )
                            void act(
                              () =>
                                api('/api/admin/shipping', 'POST', {
                                  action: 'label',
                                  orderId: order.id,
                                  rateId: rate.object_id,
                                  confirmPurchase: true,
                                }),
                              'Label purchased. Mark shipped only after carrier handoff.',
                            );
                        }}
                      >
                        Buy label
                      </button>
                    </div>
                  ))}
                </>
              )}
              {order.shipments.map((shipment) => (
                <p key={shipment.tracking_number}>
                  <a href={shipment.label_url} target="_blank" rel="noreferrer">
                    Open shipping label
                  </a>{' '}
                  ·{' '}
                  <a href={shipment.tracking_url} target="_blank" rel="noreferrer">
                    Track {shipment.tracking_number}
                  </a>{' '}
                  ·{' '}
                  <button
                    disabled={busy}
                    onClick={() =>
                      void act(
                        () =>
                          api('/api/admin/shipping', 'POST', {
                            action: 'tracking',
                            orderId: order.id,
                          }),
                        'Tracking refreshed.',
                      )
                    }
                    className="button button-secondary"
                  >
                    Refresh tracking
                  </button>
                </p>
              ))}
            </article>
          ))}
        </>
      )}
      {tab === 'Inquiries' && (
        <>
          {inquiries.length === 0 ? (
            <div style={panelStyle}>
              <h2>No inquiries yet</h2>
              <p>Contact and garden club inquiries will appear here.</p>
            </div>
          ) : (
            inquiries.map((inquiry) => (
              <article style={panelStyle} key={inquiry.id}>
                <h2>{inquiry.name}</h2>
                <p>
                  {inquiry.kind === 'bulk' ? 'Bulk order' : 'Contact'} ·{' '}
                  <a href={`mailto:${inquiry.email}`}>{inquiry.email}</a>
                  {inquiry.quantity ? ` · ${inquiry.quantity} tags` : ''}
                </p>
                <p style={{ whiteSpace: 'pre-wrap' }}>{inquiry.message}</p>
              </article>
            ))
          )}
        </>
      )}
      {tab === 'Emails' && (
        <>
          <h2>Transactional messages</h2>
          <p>
            Messages are sent by the scheduled email worker. Before retrying an uncertain delivery,
            check the provider’s activity log. Provider idempotency expires after 24 hours; a
            recorded send is never reset.
          </p>
          {emails.length === 0 && <p>No messages have been queued yet.</p>}
          {emails.map((job) => (
            <article key={job.id} style={panelStyle}>
              <h3>{job.kind.replaceAll('_', ' ')}</h3>
              <p>
                {job.recipient} ·{' '}
                {job.sent_at
                  ? 'Sent'
                  : job.attempts >= 10
                    ? 'Needs review'
                    : job.attempts > 0
                      ? 'Retry pending'
                      : 'Queued'}{' '}
                · {job.attempts} attempts
              </p>
              {job.last_error && <p>Last provider response: {job.last_error}</p>}
              {!job.sent_at &&
                job.attempts > 0 &&
                (!job.lease_until || Date.parse(job.lease_until) < Date.now()) && (
                  <form
                    onSubmit={(event) => {
                      event.preventDefault();
                      const form = new FormData(event.currentTarget);
                      void act(
                        () =>
                          api('/api/admin/email', 'PATCH', {
                            jobId: job.id,
                            confirmNoDelivery: true,
                            note: form.get('note'),
                          }),
                        'Message queued for the next email worker run.',
                      );
                    }}
                    style={{ display: 'grid', gap: 12 }}
                  >
                    <label>
                      <input required type="checkbox" /> I checked Resend and confirmed this message
                      was not delivered.
                    </label>
                    <label>
                      Reconciliation note
                      <input
                        required
                        minLength={3}
                        maxLength={1000}
                        name="note"
                        style={fieldStyle}
                      />
                    </label>
                    <button disabled={busy} className="button button-secondary">
                      Queue another attempt
                    </button>
                  </form>
                )}
            </article>
          ))}
        </>
      )}
      {tab === 'Shop settings' && settings && (
        <form onSubmit={saveSettings} style={{ ...panelStyle, display: 'grid', gap: 18 }}>
          <h2>The details that make it yours</h2>
          <label>
            Upload original manufacturing asset (up to 4 MB)
            <input
              type="file"
              accept=".stl,.3mf,.step,.stp,.svg,.pdf"
              style={fieldStyle}
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                void uploadAsset(file);
              }}
            />
          </label>
          {(
            [
              'contactEmail',
              'businessAddress',
              'leadTime',
              'instagramUrl',
              'facebookUrl',
              'approvedGeometryAsset',
            ] as const
          ).map((key) => (
            <label key={key}>
              {
                {
                  contactEmail: 'Public contact email',
                  businessAddress: 'Business address',
                  leadTime: 'Production lead time',
                  instagramUrl: 'Instagram URL',
                  facebookUrl: 'Facebook URL',
                  approvedGeometryAsset: 'Validated CAD asset path in private storage',
                }[key]
              }
              <input
                style={fieldStyle}
                value={settings[key]}
                onChange={(event) => setSettings({ ...settings, [key]: event.target.value })}
              />
            </label>
          ))}
          <label>
            Family business story
            <textarea
              rows={5}
              style={fieldStyle}
              value={settings.businessStory}
              onChange={(event) => setSettings({ ...settings, businessStory: event.target.value })}
            />
          </label>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))',
              gap: 16,
            }}
          >
            {(
              ['unitPriceCents', 'flatShippingCents', 'nozzleDiameterMm', 'minStrokeMm'] as const
            ).map((key) => (
              <label key={key}>
                {
                  {
                    unitPriceCents: 'Tag price (cents)',
                    flatShippingCents: 'Shipping charge (cents)',
                    nozzleDiameterMm: 'Validated nozzle diameter (mm)',
                    minStrokeMm: 'Validated minimum stroke (mm)',
                  }[key]
                }
                <input
                  type="number"
                  step={key.endsWith('Mm') ? '0.01' : '1'}
                  min={0}
                  style={fieldStyle}
                  value={settings[key] ?? ''}
                  onChange={(event) =>
                    setSettings({
                      ...settings,
                      [key]: event.target.value === '' ? null : Number(event.target.value),
                    })
                  }
                />
              </label>
            ))}
          </div>
          <fieldset style={{ padding: 16, border: '1px solid #a8b89a' }}>
            <legend>Launch approvals</legend>
            <p>
              These confirmations are records of the owner’s review. They do not validate CAD,
              material performance, legal terms, or typography automatically.
            </p>
            {(['pricingApproved', 'policiesApproved', 'manufacturingApproved'] as const).map(
              (key) => (
                <label key={key} style={{ display: 'block', margin: '10px 0' }}>
                  <input
                    type="checkbox"
                    checked={settings[key]}
                    onChange={(event) => setSettings({ ...settings, [key]: event.target.checked })}
                  />{' '}
                  {
                    {
                      pricingApproved: 'Pricing and shipping charges approved',
                      policiesApproved: 'Policies and business details approved',
                      manufacturingApproved:
                        'Original CAD, Coupon E mounting, nozzle, stroke limits and physical print proof approved',
                    }[key]
                  }
                </label>
              ),
            )}
          </fieldset>
          <p>
            Secure checkout remains closed in this build until the validated CAD and font rendering
            adapter is integrated and tested. Server credentials and launch approvals alone cannot
            enable payment. Development SVG proofs are illustrative and are not slicer-ready
            production files.
          </p>
          <button disabled={busy} className="button button-primary">
            Save shop settings
          </button>
        </form>
      )}
      {tab === 'Illustrations' && (
        <form onSubmit={addIllustration} style={{ ...panelStyle, display: 'grid', gap: 16 }}>
          <h2>Grow the illustration library</h2>
          <p>
            Add an original, reviewed vector path using a 100 × 100 coordinate space. Paths must be
            simple, manufacturing-compatible, and legally usable. This adds a storefront option;
            physical print validation remains necessary.
          </p>
          {['id', 'label', 'category', 'species', 'genera'].map((name) => (
            <label key={name}>
              {
                {
                  id: 'Unique ID (lowercase letters and hyphens)',
                  label: 'Display name',
                  category: 'Botanical category',
                  species: 'Scientific species (comma-separated, optional)',
                  genera: 'Genera (comma-separated, optional)',
                }[name]
              }
              <input
                required={['id', 'label', 'category'].includes(name)}
                name={name}
                style={fieldStyle}
              />
            </label>
          ))}
          <label>
            SVG path data
            <textarea
              required
              name="svg_path"
              rows={5}
              style={fieldStyle}
              placeholder="M50 90 L50 10 …"
            />
          </label>
          <button className="button button-primary" disabled={busy}>
            Save illustration
          </button>
        </form>
      )}
    </section>
  );
}
