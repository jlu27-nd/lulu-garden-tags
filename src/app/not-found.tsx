import Link from 'next/link';
export default function NotFound() {
  return (
    <div className="empty-state">
      <div className="eyebrow">A LITTLE OFF THE GARDEN PATH</div>
      <h1>Nothing growing here yet.</h1>
      <p>We couldn’t find that page. Let’s get you back to the garden.</p>
      <Link href="/" className="button primary">
        Back to LuLu ↗
      </Link>
    </div>
  );
}
