'use client';
import { useState } from 'react';
export function InquiryForm({
  kind = 'contact',
  available = true,
  development = false,
}: {
  kind?: 'contact' | 'bulk';
  available?: boolean;
  development?: boolean;
}) {
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="form-panel"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setStatus(null);
        const form = e.currentTarget;
        const data = new FormData(form);
        try {
          const response = await fetch('/api/inquiries', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: data.get('name'),
              email: data.get('email'),
              message: data.get('message'),
              website: data.get('website'),
              kind,
              ...(kind === 'bulk' && data.get('quantity')
                ? { quantity: Number(data.get('quantity')) }
                : {}),
            }),
          });
          const result = await response.json();
          setStatus({
            ok: response.ok,
            message: result.development
              ? 'Your sample inquiry was saved for this preview. It was not sent to LuLu.'
              : response.status === 503
                ? 'Our inquiry desk is not open yet. Please check back soon.'
                : result.message ||
                  result.error ||
                  'We couldn’t send your inquiry. Please try again.',
          });
          if (response.ok) form.reset();
        } catch {
          setStatus({
            ok: false,
            message: 'We couldn’t connect. Please try again when your connection is available.',
          });
        } finally {
          setBusy(false);
        }
      }}
    >
      {!available && (
        <div className="notice notice-warning" role="status">
          Our inquiry desk is opening soon. Please check back to send a message.
        </div>
      )}
      {development && (
        <div className="notice">
          You’re trying a preview of the inquiry form. Messages entered here are not sent to LuLu.
        </div>
      )}
      <fieldset
        disabled={!available || busy}
        style={{ border: 0, padding: 0, margin: 0, minWidth: 0 }}
      >
        <h2>{kind === 'bulk' ? 'Tell us about your collection' : 'Send an inquiry'}</h2>
        <div className="field">
          <label htmlFor="inquiry-name">Your name</label>
          <input
            id="inquiry-name"
            name="name"
            required
            minLength={2}
            maxLength={160}
            autoComplete="name"
          />
        </div>
        <div className="field">
          <label htmlFor="inquiry-email">Email address</label>
          <input
            id="inquiry-email"
            name="email"
            type="email"
            required
            maxLength={254}
            autoComplete="email"
          />
        </div>
        {kind === 'bulk' && (
          <div className="field">
            <label htmlFor="inquiry-quantity">Approximate number of tags</label>
            <input
              id="inquiry-quantity"
              name="quantity"
              type="number"
              min={1}
              max={100000}
              inputMode="numeric"
            />
          </div>
        )}
        <div className="field">
          <label htmlFor="inquiry-message">
            {kind === 'bulk' ? 'What do you have in mind?' : 'Your message'}
          </label>
          <textarea
            id="inquiry-message"
            name="message"
            required
            minLength={10}
            maxLength={5000}
            rows={5}
          />
          <small>Please don’t include payment information or sensitive personal details.</small>
        </div>
        <div className="honeypot" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <p>
          LuLu uses the details you share to respond to your inquiry. See our{' '}
          <a href="/privacy" className="text-link">
            privacy policy
          </a>
          .
        </p>
        <button className="button primary full" disabled={busy}>
          {busy
            ? 'Sending your inquiry…'
            : development
              ? 'Try the inquiry form ↗'
              : 'Send your inquiry ↗'}
        </button>
      </fieldset>
      {status && (
        <p
          role={status.ok ? 'status' : 'alert'}
          className={`notice ${status.ok ? '' : 'notice-error'}`}
          style={{ marginTop: 20 }}
        >
          {status.message}
        </p>
      )}
    </form>
  );
}
