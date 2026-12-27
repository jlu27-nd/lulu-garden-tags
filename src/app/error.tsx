'use client';
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div className="empty-state" role="alert">
      <h1>Let’s give that another try.</h1>
      <p>Something interrupted this page. Your saved bag will still be here.</p>
      <button className="button primary" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
