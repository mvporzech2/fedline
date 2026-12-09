/** Shown while a panel/admin page is loading on the server. */
export default function PageLoader() {
  return (
    <div className="page-loader" role="status" aria-live="polite">
      <span className="pl-word" aria-hidden>
        Fed<b>Line</b>
      </span>
      <i className="pl-line" aria-hidden>
        <b />
      </i>
      <span className="sr-only">Loading…</span>
    </div>
  );
}
