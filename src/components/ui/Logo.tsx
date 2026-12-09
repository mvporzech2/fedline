import Link from "next/link";

export default function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="logo" aria-label="FedLine">
      <span className="logo-fed">Fed</span>
      <span className="logo-line">Line</span>
    </Link>
  );
}
