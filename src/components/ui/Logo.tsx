import Link from "next/link";

/** The F mark on its own. */
export function LogoMark({ size = 30, className = "" }: { size?: number; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src="/logo-256.png" alt="" width={size} height={size} className={`logo-mark ${className}`} draggable={false} />;
}

/** Mark + "FedLine" wordmark. */
export default function Logo({ href = "/", compact = false }: { href?: string; compact?: boolean }) {
  return (
    <Link href={href} className={`logo ${compact ? "compact" : ""}`} aria-label="FedLine">
      <LogoMark />
      <span className="logo-word">
        <span className="logo-fed">Fed</span>
        <span className="logo-line">Line</span>
      </span>
    </Link>
  );
}
