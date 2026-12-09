/** Shown while a panel/admin page is loading on the server. */
export default function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-256.png" alt="" width={84} height={84} className="pl-mark" />
      <i className="pl-line" aria-hidden>
        <b />
      </i>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
