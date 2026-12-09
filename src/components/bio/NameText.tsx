"use client";
import { useMemo, type CSSProperties } from "react";
import type { NameEffect } from "@/lib/settings";
import Typewriter from "./Typewriter";

export default function NameText({ name, effect, style, className = "" }: { name: string; effect: NameEffect; style?: CSSProperties; className?: string }) {
  const sparks = useMemo(
    () =>
      Array.from({ length: 7 }, (_, i) => ({
        left: `${(i * 37 + 9) % 100}%`,
        top: `${(i * 53 + 15) % 90}%`,
        delay: `${(i * 0.37) % 2}s`,
        size: 6 + ((i * 5) % 6),
      })),
    [],
  );
  if (effect === "typewriter")
    return (
      <h1 className={`bio-name ${className}`} style={style}>
        <Typewriter text={name} loop />
      </h1>
    );
  return (
    <h1 className={`bio-name fx-${effect} ${className}`} data-text={name} style={style}>
      {name}
      {effect === "sparkle" &&
        sparks.map((s, i) => (
          <svg key={i} className="spark" viewBox="0 0 24 24" style={{ left: s.left, top: s.top, animationDelay: s.delay, width: s.size, height: s.size }} aria-hidden>
            <path d="M12 0c.6 6.4 5.6 11.4 12 12-6.4.6-11.4 5.6-12 12-.6-6.4-5.6-11.4-12-12C6.4 11.4 11.4 6.4 12 0Z" fill="currentColor" />
          </svg>
        ))}
    </h1>
  );
}
