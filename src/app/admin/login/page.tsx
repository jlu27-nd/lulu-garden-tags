'use client';
import { useState, type FormEvent } from 'react';
import Link from 'next/link';
export default function OperatorLogin() {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.get('email'), password: data.get('password') }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      window.location.assign('/admin');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Sign-in failed.');
    } finally {
      setBusy(false);
    }
  }
  return (
    <section
      className="section-wrap"
      style={{ maxWidth: 520, margin: '5rem auto', padding: '0 24px' }}
    >
      <p className="eyebrow">LULU WORKSHOP</p>
      <h1>Welcome back.</h1>
      <p>Sign in to manage orders, the print queue, and your shop.</p>
      <form onSubmit={submit} style={{ display: 'grid', gap: 16, marginTop: 28 }}>
        <label>
          Email address
          <input
            required
            name="email"
            type="email"
            autoComplete="username"
            style={{ display: 'block', width: '100%', padding: 12, border: '1px solid #a8b89a' }}
          />
        </label>
        <label>
          Password
          <input
            required
            name="password"
            type="password"
            autoComplete="current-password"
            style={{ display: 'block', width: '100%', padding: 12, border: '1px solid #a8b89a' }}
          />
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="button button-primary" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p style={{ marginTop: 24, fontSize: 14 }}>
        Operator accounts are provisioned by the shop owner.{' '}
        <Link href="/">Back to the garden</Link>
      </p>
    </section>
  );
}
