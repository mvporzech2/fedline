"use client";
import { useEffect, useRef, type MutableRefObject } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { Track } from "@/lib/settings";
import { useI18n } from "@/lib/i18n/client";

const BARS = 14;

/**
 * Small "now playing" card in the top-left corner of the profile: cover, title and bars that
 * follow the music. It has no controls on purpose; clicking it opens the music screen.
 */
export default function NowPlaying({
  show,
  track,
  playing,
  spectrum,
  freq,
  onOpen,
}: {
  show: boolean;
  track: Track | null;
  playing: boolean;
  /** `freq` holds the real spectrum; otherwise the bars move on their own while playing */
  spectrum: boolean;
  freq: MutableRefObject<Uint8Array | null>;
  onOpen?: () => void;
}) {
  const { t } = useI18n();
  const b = t.bio;
  const barsRef = useRef<HTMLSpanElement>(null);
  const state = useRef({ playing, spectrum });
  state.current = { playing, spectrum };

  useEffect(() => {
    if (!show) return;
    const el = barsRef.current;
    if (!el) return;
    const bars = Array.from(el.children) as HTMLElement[];
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const level = new Float32Array(BARS).fill(0.15);
    let raf = 0;
    const draw = (now: number) => {
      const { playing: on, spectrum: real } = state.current;
      const data = freq.current;
      for (let i = 0; i < BARS; i++) {
        let target = 0.12;
        if (on && real && data) {
          // spread the bars over the musically useful part of the spectrum (low → high)
          const from = Math.floor(Math.pow(i / BARS, 1.6) * 70) + 1;
          const to = Math.max(from + 1, Math.floor(Math.pow((i + 1) / BARS, 1.6) * 70) + 1);
          let sum = 0;
          for (let k = from; k < to && k < data.length; k++) sum += data[k];
          target = Math.min(1, (sum / (to - from) / 255) * (1 + i / BARS) * 1.1);
        } else if (on) {
          const tt = now / 1000;
          target = 0.35 + 0.28 * Math.sin(tt * 5.3 + i * 0.9) * Math.sin(tt * 2.1 + i * 0.37) + 0.2 * Math.sin(tt * 9 + i * 2.3) ** 2;
        }
        level[i] += (Math.max(0.1, target) - level[i]) * (target > level[i] ? 0.5 : 0.18);
        bars[i].style.transform = `scaleY(${level[i].toFixed(3)})`;
      }
      if (!still) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [show, freq, track]);

  const Tag = onOpen ? motion.button : motion.div;
  return (
    <AnimatePresence>
      {show && track && (
        <Tag
          {...(onOpen ? { type: "button" as const, onClick: onOpen, "data-tip": b.openMusic, "data-tip-pos": "bottom" } : {})}
          className={`bio-np ${playing ? "is-on" : ""}`}
          initial={{ opacity: 0, x: -16, filter: "blur(6px)" }}
          animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, x: -16, filter: "blur(6px)" }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          aria-label={`${playing ? b.nowPlaying : b.paused}: ${track.title || b.untitled}`}
        >
          <span className="np-cover">
            {track.coverUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={track.coverUrl} alt="" />
            ) : (
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M20 3v12.5a3.5 3.5 0 1 1-2-3.2V7.2L9 9v8.5a3.5 3.5 0 1 1-2-3.2V5l13-2Z" />
              </svg>
            )}
          </span>
          <span className="np-txt">
            <small>{playing ? b.nowPlaying : b.paused}</small>
            <strong>{track.title || b.untitled}</strong>
          </span>
          <span className="np-eq" ref={barsRef} aria-hidden>
            {Array.from({ length: BARS }, (_, i) => (
              <i key={i} />
            ))}
          </span>
        </Tag>
      )}
    </AnimatePresence>
  );
}
