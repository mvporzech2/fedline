"use client";
import { useState, type CSSProperties } from "react";
import { motion } from "motion/react";
import { PLATFORM_MAP, linkTip, visibleHex, type LinkColor, type LinkEntry, type LinkPosition } from "@/lib/platforms";
import { useI18n } from "@/lib/i18n/client";

/** The user's link icons, in one of four places (card, left edge, right edge, top bar). */
export default function LinkIcons({
  links,
  position,
  color,
  opacity,
  mode,
  show,
  className = "",
}: {
  links: LinkEntry[];
  position: LinkPosition;
  color: LinkColor;
  opacity: number;
  mode: "page" | "preview" | "demo";
  show: boolean;
  className?: string;
}) {
  const { t } = useI18n();
  const [copied, setCopied] = useState<string | null>(null);
  if (!links.length) return null;
  const vertical = position === "left" || position === "right";
  const tipPos = position === "left" ? "right" : position === "right" ? "left" : position === "top" ? "bottom" : "top";

  const copy = async (e: LinkEntry) => {
    await navigator.clipboard.writeText(e.value).catch(() => {});
    setCopied(e.id);
    setTimeout(() => setCopied(null), 1500);
  };

  return (
    <motion.ul
      className={`bio-links pos-${position} col-${color} ${className}`}
      style={{ "--lo": opacity / 100 } as CSSProperties}
      initial="hidden"
      animate={show ? "shown" : "hidden"}
      variants={{ shown: { transition: { staggerChildren: 0.04, delayChildren: position === "card" ? 0.2 : 0.5 } } }}
    >
      {links.map((l) => {
        const p = PLATFORM_MAP[l.platform];
        if (!p) return null;
        const style = { "--brand": visibleHex(p.icon.hex) } as CSSProperties;
        const tip = copied === l.id ? t.bio.tips.copied : l.url ? linkTip(l) : `${linkTip(l)} (${t.bio.tips.clickToCopy})`;
        const icon = (
          <svg viewBox="0 0 24 24" aria-hidden>
            <path d={p.icon.path} />
          </svg>
        );
        return (
          <motion.li
            key={l.id}
            style={style}
            variants={{
              hidden: { opacity: 0, x: position === "left" ? -14 : position === "right" ? 14 : 0, y: vertical ? 0 : position === "top" ? -10 : 8 },
              shown: { opacity: 1, x: 0, y: 0, transition: { type: "spring", stiffness: 360, damping: 24 } },
            }}
          >
            {l.url ? (
              <a
                href={l.url}
                target={l.url.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer me"
                data-tip={tip}
                data-tip-pos={tipPos}
                aria-label={linkTip(l)}
                tabIndex={mode === "demo" ? -1 : undefined}
              >
                {icon}
              </a>
            ) : (
              <button type="button" onClick={() => copy(l)} data-tip={tip} data-tip-pos={tipPos} aria-label={linkTip(l)}>
                {icon}
              </button>
            )}
          </motion.li>
        );
      })}
    </motion.ul>
  );
}
