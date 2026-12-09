import { BADGE_MAP, type BadgeId } from "@/lib/badges";

export default function BadgeIcon({ id, size = 18, title }: { id: BadgeId; size?: number; title?: string }) {
  const b = BADGE_MAP[id];
  if (!b) return null;
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} style={{ color: b.color }} className="badge-ico" role="img" aria-label={title ?? id}>
      {title && <title>{title}</title>}
      <path d={b.icon} fill="currentColor" />
    </svg>
  );
}
