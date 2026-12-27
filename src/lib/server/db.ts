import 'server-only';
import { createClient } from '@supabase/supabase-js';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { ServiceError } from './http';

export function databaseConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}
export function database() {
  if (!databaseConfigured())
    throw new ServiceError(
      'The store database is not connected yet. Please try again after setup.',
      503,
    );
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } },
  );
}
export async function sessionClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key)
    throw new ServiceError('Operator sign-in will be available once Supabase is connected.', 503);
  const jar = await cookies();
  return createServerClient(url, key, {
    cookieOptions: {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    },
    cookies: {
      getAll: () => jar.getAll(),
      setAll: (changes) => {
        try {
          changes.forEach(({ name, value, options }) => jar.set(name, value, options));
        } catch {
          /* Read-only server render; API routes refresh cookies. */
        }
      },
    },
  });
}
export async function requireAdmin() {
  const client = await sessionClient();
  const { data, error } = await client.auth.getUser();
  if (error || !data.user) throw new ServiceError('Please sign in to manage the shop.', 401);
  if (data.user.app_metadata?.role !== 'admin')
    throw new ServiceError('This account does not have operator access.', 403);
  return data.user;
}
