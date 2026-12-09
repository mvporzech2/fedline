"use client";
import { useEffect, useRef, type MutableRefObject } from "react";

/** Mirrored spectrum bars drawn from the audio engine's frequency data. */
export default function Visualizer({ freq, accent }: { freq: MutableRefObject<Uint8Array | null>; accent: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    let raf = 0;
    const bars = 32;
    const smooth = new Float32Array(bars);
    const draw = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = c.clientWidth, h = c.clientHeight;
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const data = freq.current;
      const bw = w / (bars * 2);
      for (let i = 0; i < bars; i++) {
        const v = data ? data[Math.min(data.length - 1, Math.floor(i * 1.6) + 1)] / 255 : 0;
        smooth[i] += (v - smooth[i]) * 0.3;
        const bh = Math.max(2, smooth[i] * h);
        const g = ctx.createLinearGradient(0, h, 0, h - bh);
        g.addColorStop(0, accent);
        g.addColorStop(1, `${accent}33`);
        ctx.fillStyle = g;
        for (const side of [-1, 1]) {
          const x = w / 2 + side * (i * bw + bw * 0.15) - (side < 0 ? bw * 0.7 : 0);
          ctx.beginPath();
          ctx.roundRect(x, h - bh, bw * 0.7, bh, 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [freq, accent]);
  return <canvas ref={ref} className="bio-visualizer" aria-hidden />;
}
