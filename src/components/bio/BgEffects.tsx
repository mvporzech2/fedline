"use client";
import { useEffect, useRef, type MutableRefObject } from "react";
import type { BgEffect } from "@/lib/settings";

type P = { x: number; y: number; vx: number; vy: number; r: number; a: number; t: number };

const MATRIX_CHARS = "アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789FEDLINE";

export default function BgEffects({ effect, accent, energy }: { effect: BgEffect; accent: string; energy?: MutableRefObject<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || effect === "none") return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // with "reduce motion" in the system the background keeps moving, just at half speed
    const speed = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.5 : 1;
    let w = 0, h = 0, dpr = 1, raf = 0, last = performance.now();
    let ps: P[] = [];
    let cols: number[] = [];
    const fontSize = 15;

    const rand = (a: number, b: number) => a + Math.random() * (b - a);
    const density = () => Math.max(20, Math.min(140, Math.round((w * h) / 14000)));

    function spawn(initial: boolean): P {
      switch (effect) {
        case "embers":
          return { x: rand(0, w), y: initial ? rand(0, h) : h + 10, vx: rand(-0.2, 0.2), vy: rand(-1.1, -0.35), r: rand(0.6, 2.4), a: rand(0.3, 1), t: rand(0, 6.28) };
        case "snow":
          return { x: rand(0, w), y: initial ? rand(0, h) : -10, vx: rand(-0.3, 0.3), vy: rand(0.3, 1.1), r: rand(0.8, 2.8), a: rand(0.4, 0.95), t: rand(0, 6.28) };
        case "rain":
          return { x: rand(-w * 0.2, w), y: initial ? rand(0, h) : -30, vx: 2.2, vy: rand(9, 15), r: rand(10, 22), a: rand(0.15, 0.45), t: 0 };
        case "stars":
          return { x: rand(0, w), y: rand(0, h), vx: 0, vy: 0, r: rand(0.4, 1.6), a: rand(0.2, 1), t: rand(0, 6.28) };
        default: // particles
          return { x: rand(0, w), y: rand(0, h), vx: rand(-0.25, 0.25), vy: rand(-0.25, 0.25), r: rand(1, 2.2), a: rand(0.3, 0.8), t: 0 };
      }
    }

    function resize() {
      const rect = canvas!.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = rect.width; h = rect.height;
      canvas!.width = Math.round(w * dpr); canvas!.height = Math.round(h * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = effect === "rain" ? density() * 1.4 : effect === "stars" ? density() * 1.6 : density();
      ps = Array.from({ length: Math.round(n) }, () => spawn(true));
      cols = Array.from({ length: Math.ceil(w / fontSize) }, () => rand(-h / fontSize, 0));
    }

    let shoot: { x: number; y: number; l: number } | null = null;

    function frame(now: number) {
      const e = energy?.current ?? 0;
      const dt = Math.min(3, (now - last) / 16.67) * (1 + e * 1.8) * speed;
      last = now;
      ctx!.globalCompositeOperation = "source-over";
      if (effect === "matrix") {
        ctx!.fillStyle = "rgba(0,0,0,0.12)";
        ctx!.fillRect(0, 0, w, h);
        ctx!.font = `${fontSize}px "JetBrains Mono Variable", monospace`;
        for (let i = 0; i < cols.length; i++) {
          const y = cols[i] * fontSize;
          const ch = MATRIX_CHARS[(Math.random() * MATRIX_CHARS.length) | 0];
          ctx!.fillStyle = Math.random() > 0.96 ? "#fff" : accent;
          ctx!.globalAlpha = 0.75;
          ctx!.fillText(ch, i * fontSize, y);
          cols[i] += 0.35 * dt;
          if (y > h && Math.random() > 0.975) cols[i] = 0;
        }
        ctx!.globalAlpha = 1;
      } else {
        ctx!.clearRect(0, 0, w, h);
        for (let i = 0; i < ps.length; i++) {
          const p = ps[i];
          p.t += 0.03 * dt;
          if (effect === "embers") {
            p.x += (p.vx + Math.sin(p.t) * 0.3) * dt;
            p.y += p.vy * dt;
            const flick = 0.6 + Math.sin(p.t * 3) * 0.4;
            ctx!.globalAlpha = p.a * flick * Math.min(1, p.y / (h * 0.6));
            ctx!.fillStyle = accent;
            ctx!.shadowColor = accent;
            ctx!.shadowBlur = 8;
            ctx!.beginPath(); ctx!.arc(p.x, p.y, p.r, 0, 6.283); ctx!.fill();
            if (p.y < -10) ps[i] = spawn(false);
          } else if (effect === "snow") {
            p.x += (p.vx + Math.sin(p.t) * 0.4) * dt;
            p.y += p.vy * dt;
            ctx!.globalAlpha = p.a; ctx!.fillStyle = "#fff"; ctx!.shadowBlur = 0;
            ctx!.beginPath(); ctx!.arc(p.x, p.y, p.r, 0, 6.283); ctx!.fill();
            if (p.y > h + 10) ps[i] = spawn(false);
          } else if (effect === "rain") {
            p.x += p.vx * dt; p.y += p.vy * dt;
            ctx!.globalAlpha = p.a; ctx!.strokeStyle = "#cfd8ff"; ctx!.lineWidth = 1; ctx!.shadowBlur = 0;
            ctx!.beginPath(); ctx!.moveTo(p.x, p.y); ctx!.lineTo(p.x - p.vx * 1.5, p.y - p.r); ctx!.stroke();
            if (p.y > h + 30) ps[i] = spawn(false);
          } else if (effect === "stars") {
            ctx!.globalAlpha = p.a * (0.5 + Math.sin(p.t * 1.6) * 0.5);
            ctx!.fillStyle = "#fff"; ctx!.shadowBlur = 0;
            ctx!.beginPath(); ctx!.arc(p.x, p.y, p.r, 0, 6.283); ctx!.fill();
          } else {
            p.x += p.vx * dt; p.y += p.vy * dt;
            if (p.x < 0 || p.x > w) p.vx *= -1;
            if (p.y < 0 || p.y > h) p.vy *= -1;
            ctx!.globalAlpha = p.a; ctx!.fillStyle = accent; ctx!.shadowBlur = 0;
            ctx!.beginPath(); ctx!.arc(p.x, p.y, p.r, 0, 6.283); ctx!.fill();
          }
        }
        if (effect === "particles") {
          ctx!.strokeStyle = accent;
          for (let i = 0; i < ps.length; i++)
            for (let j = i + 1; j < ps.length; j++) {
              const dx = ps[i].x - ps[j].x, dy = ps[i].y - ps[j].y;
              const d = dx * dx + dy * dy;
              if (d < 11000) {
                ctx!.globalAlpha = (1 - d / 11000) * 0.25;
                ctx!.beginPath(); ctx!.moveTo(ps[i].x, ps[i].y); ctx!.lineTo(ps[j].x, ps[j].y); ctx!.stroke();
              }
            }
        }
        if (effect === "stars") {
          if (!shoot && Math.random() < 0.004 * dt) shoot = { x: rand(0, w * 0.7), y: rand(0, h * 0.4), l: 0 };
          if (shoot) {
            shoot.l += 14 * dt;
            const g = ctx!.createLinearGradient(shoot.x + shoot.l - 120, shoot.y + (shoot.l - 120) * 0.4, shoot.x + shoot.l, shoot.y + shoot.l * 0.4);
            g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(255,255,255,0.9)");
            ctx!.globalAlpha = 1; ctx!.strokeStyle = g; ctx!.lineWidth = 1.4;
            ctx!.beginPath(); ctx!.moveTo(shoot.x + shoot.l - 120, shoot.y + (shoot.l - 120) * 0.4); ctx!.lineTo(shoot.x + shoot.l, shoot.y + shoot.l * 0.4); ctx!.stroke();
            if (shoot.l > w * 0.6) shoot = null;
          }
        }
        ctx!.globalAlpha = 1; ctx!.shadowBlur = 0;
      }
      raf = requestAnimationFrame(frame);
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };
    document.addEventListener("visibilitychange", onVis);
    raf = requestAnimationFrame(frame);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); document.removeEventListener("visibilitychange", onVis); };
  }, [effect, accent]);

  if (effect === "none") return null;
  return <canvas ref={ref} className="bio-fx" aria-hidden />;
}
