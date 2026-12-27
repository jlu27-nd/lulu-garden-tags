import Link from 'next/link';
import { redirect } from 'next/navigation';
import { databaseConfigured, requireAdmin } from '@/lib/server/db';
import { ServiceError } from '@/lib/server/http';
import AdminDashboard from './workshop';
export const dynamic = 'force-dynamic';
export default async function AdminPage() {
  if (!databaseConfigured())
    return (
      <section style={{ maxWidth: 800, margin: '5rem auto', padding: 24 }}>
        <p className="eyebrow">LULU WORKSHOP</p>
        <h1>Your shop, thoughtfully organized.</h1>
        <p>
          The operator workspace is ready to connect. Add Supabase credentials and run the
          checked-in migration to enable persistent orders, customer inquiries, manufacturing
          records, and shop settings.
        </p>
        <p>
          Checkout remains closed until pricing, policies, and validated manufacturing geometry have
          been approved. No sample orders are presented as real sales.
        </p>
        <Link className="button button-primary" href="/admin/login">
          Operator sign-in
        </Link>
      </section>
    );
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof ServiceError && (error.status === 401 || error.status === 403))
      redirect('/admin/login');
    throw error;
  }
  return <AdminDashboard />;
}
