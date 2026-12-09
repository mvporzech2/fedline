"use client";
import { useEffect, useState } from "react";

/** Types text out, pauses, deletes, repeats. With loop=false it types once. */
export default function Typewriter({ text, loop = false, speed = 55, className }: { text: string; loop?: boolean; speed?: number; className?: string }) {
  const [n, setN] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);

  useEffect(() => {
    setN(0);
    setDir(1);
  }, [text]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setN(text.length);
      return;
    }
    let delay = dir === 1 ? speed + Math.random() * 40 : speed / 2;
    if (dir === 1 && n === text.length) {
      if (!loop) return;
      delay = 2200;
    }
    if (dir === -1 && n === 0) delay = 500;
    const id = setTimeout(() => {
      if (dir === 1 && n === text.length) setDir(-1);
      else if (dir === -1 && n === 0) setDir(1);
      else setN((v) => v + dir);
    }, delay);
    return () => clearTimeout(id);
  }, [n, dir, text, loop, speed]);

  return (
    <span className={className}>
      <span aria-hidden>{text.slice(0, n)}</span>
      <span className="tw-caret" aria-hidden />
      <span className="sr-only">{text}</span>
    </span>
  );
}
