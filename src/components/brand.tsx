import Link from 'next/link';
export function Sprig({ className = '' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 44 52" fill="none" aria-hidden="true">
      <path
        d="M12 48C12 30 22 17 33 4M18 29C7 28 3 20 5 13C16 14 21 20 18 29ZM25 19C22 9 27 3 35 2C38 11 33 17 25 19ZM16 37C25 26 34 29 39 24C39 35 27 41 16 37Z"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export function Brand({ footer = false }: { footer?: boolean }) {
  return (
    <Link
      href="/"
      className={`brand ${footer ? 'brand-footer' : ''}`}
      aria-label="LuLu Garden Tags home"
    >
      <Sprig />
      <span>
        <strong>LuLu</strong>
        <small>GARDEN TAGS</small>
      </span>
    </Link>
  );
}
