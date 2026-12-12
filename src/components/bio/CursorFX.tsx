"use client";
import { useEffect, useRef, type RefObject } from "react";
import type { ClickEffect, CursorTrail } from "@/lib/settings";

type P = { x: number; y: number; vx: number; vy: number; life: number; r: number; kind: "dot" | "spark" | "ring" };

/** Cursor trail and click effects drawn on a canvas over the page (Premium). */
export default function CursorFX({ trail, click, accent, rootRef }: { trail: CursorTrail; click: ClickEffect; accent: string; rootRef: RefObject<HTMLElement | null> }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const root = rootRef.current;
    const ctx = c?.getContext("2d");
    if (!c || !root || !ctx) return;
    // follows the visitor's own pointer, so it stays on even when the system asks for less motion
    let w = 0, h = 0, raf = 0;
    const pts: { x: number; y: number; t: number }[] = [];
    const parts: P[] = [];
    const glow = { x: -999, y: -999, tx: -999, ty: -999 };
    const resize = () => {
      const r = c.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width; h = r.height;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const local = (e: PointerEvent) => {
      const r = c.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onMove = (e: PointerEvent) => {
      const p = local(e);
      glow.tx = p.x; glow.ty = p.y;
      if (trail === "trail") pts.push({ ...p, t: performance.now() });
      if (trail === "dots" && Math.random() < 0.55)
        parts.push({ ...p, vx: (Math.random() - 0.5) * 0.6, vy: Math.random() * 0.6 + 0.2, life: 1, r: Math.random() * 2.5 + 1, kind: "dot" });
    };
    const onDown = (e: PointerEvent) => {
      const p = local(e);
      if (click === "sparks")
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 + Math.random() * 0.3;
          const s = Math.random() * 3 + 2;
          parts.push({ ...p, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, r: Math.random() * 2 + 1.2, kind: "spark" });
        }
      if (click === "ripple") parts.push({ ...p, vx: 0, vy: 0, life: 1, r: 4, kind: "ring" });
    };
    const frame = () => {
      ctx.clearRect(0, 0, w, h);
      const now = performance.now();
      if (trail === "glow") {
        glow.x += (glow.tx - glow.x) * 0.18;
        glow.y += (glow.ty - glow.y) * 0.18;
        const g = ctx.createRadialGradient(glow.x, glow.y, 0, glow.x, glow.y, 90);
        g.addColorStop(0, `${accent}55`);
        g.addColorStop(1, `${accent}00`);
        ctx.fillStyle = g;
        ctx.fillRect(glow.x - 90, glow.y - 90, 180, 180);
      }
      if (trail === "trail") {
        while (pts.length && now - pts[0].t > 380) pts.shift();
        for (let i = 1; i < pts.length; i++) {
          const k = 1 - (now - pts[i].t) / 380;
          ctx.strokeStyle = accent;
          ctx.globalAlpha = k * 0.9;
          ctx.lineWidth = k * 5;
          ctx.lineCap = "round";
          ctx.shadowColor = accent;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(pts[i - 1].x, pts[i - 1].y);
          ctx.lineTo(pts[i].x, pts[i].y);
          ctx.stroke();
        }
        ctx.shadowBlur = 0;
      }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy;
        if (p.kind === "spark") { p.vx *= 0.92; p.vy = p.vy * 0.92 + 0.08; p.life -= 0.03; }
        else if (p.kind === "dot") p.life -= 0.025;
        else { p.r += 2.4; p.life -= 0.035; }
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, p.life);
        if (p.kind === "ring") {
          ctx.strokeStyle = accent; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.stroke();
        } else {
          ctx.fillStyle = p.kind === "spark" && Math.random() > 0.7 ? "#fff" : accent;
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283); ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(c);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerdown", onDown);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerdown", onDown);
    };
  }, [trail, click, accent, rootRef]);
  if (trail === "none" && click === "none") return null;
  return <canvas ref={ref} className="bio-cursorfx" aria-hidden />;
}
