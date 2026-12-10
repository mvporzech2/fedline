"use client";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";

export type CropShape = "circle" | "rounded";

type Props = {
  file: File;
  shape: CropShape;
  onCancel: () => void;
  /** Called with the cropped image, or with the original file when the user skips cropping. */
  onDone: (file: File) => void;
};

const MAX_ZOOM = 5;
/** Longest side of the saved image. Avatars and logos are shown at ~100 px, so this stays sharp on 4x screens. */
const MAX_OUT = 640;

type View = { z: number; tx: number; ty: number };

/**
 * Lets the user position an image inside a square frame before it is uploaded:
 * drag to move, wheel / slider / pinch to zoom. The result is cut to a square on a canvas.
 */
export default function ImageCropper({ file, shape, onCancel, onDone }: Props) {
  const { t } = useI18n();
  const c = t.panel.customize.assets.crop;
  const [src, setSrc] = useState<string | null>(null);
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [size, setSize] = useState(300); // frame size in CSS px
  const [view, setView] = useState<View>({ z: 1, tx: 0, ty: 0 });
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const frameRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const saveRef = useRef<HTMLButtonElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ dist: number; z: number } | null>(null);
  const isGif = file.type === "image/gif";

  useEffect(() => {
    const u = URL.createObjectURL(file);
    setSrc(u);
    return () => URL.revokeObjectURL(u);
  }, [file]);

  // frame follows the modal width (smaller on phones)
  useLayoutEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setSize(el.clientWidth || 300));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /** Scale at zoom 1: the image just covers the frame. */
  const base = nat ? size / Math.min(nat.w, nat.h) : 1;

  const clamp = useCallback(
    (v: View): View => {
      if (!nat) return v;
      const z = Math.min(MAX_ZOOM, Math.max(1, v.z));
      const s = base * z;
      const mx = Math.max(0, (nat.w * s - size) / 2);
      const my = Math.max(0, (nat.h * s - size) / 2);
      return { z, tx: Math.min(mx, Math.max(-mx, v.tx)), ty: Math.min(my, Math.max(-my, v.ty)) };
    },
    [nat, base, size],
  );

  // keep the image inside the frame when the frame resizes
  useEffect(() => setView((v) => clamp(v)), [clamp]);

  /** Zoom keeping the point (px, py), relative to the frame centre, still. */
  const zoomTo = useCallback(
    (z: number, px = 0, py = 0) =>
      setView((v) => {
        const nz = Math.min(MAX_ZOOM, Math.max(1, z));
        const k = nz / v.z;
        return clamp({ z: nz, tx: px - (px - v.tx) * k, ty: py - (py - v.ty) * k });
      }),
    [clamp],
  );

  // wheel zoom (non-passive so the page does not scroll)
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const r = el.getBoundingClientRect();
      const px = e.clientX - r.left - r.width / 2;
      const py = e.clientY - r.top - r.height / 2;
      setView((v) => {
        const nz = Math.min(MAX_ZOOM, Math.max(1, v.z * Math.exp(-e.deltaY * 0.0015)));
        const k = nz / v.z;
        return clamp({ z: nz, tx: px - (px - v.tx) * k, ty: py - (py - v.ty) * k });
      });
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [clamp]);

  const save = useCallback(async () => {
    const img = imgRef.current;
    if (!img || !nat || busy) return;
    setBusy(true);
    const s = base * view.z;
    const side = size / s; // visible square in source pixels
    const sx = nat.w / 2 - view.tx / s - side / 2;
    const sy = nat.h / 2 - view.ty / s - side / 2;
    const out = Math.max(64, Math.min(MAX_OUT, Math.round(side)));
    const canvas = document.createElement("canvas");
    canvas.width = out;
    canvas.height = out;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setBusy(false);
      setFailed(true);
      return;
    }
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, sx, sy, side, side, 0, 0, out, out);
    const toBlob = (type: string, q?: number) => new Promise<Blob | null>((res) => canvas.toBlob(res, type, q));
    // WebP keeps transparency and is small; older Safari falls back to PNG
    let blob = await toBlob("image/webp", 0.92);
    if (!blob || blob.type !== "image/webp") blob = await toBlob("image/png");
    if (!blob) {
      setBusy(false);
      setFailed(true);
      return;
    }
    const ext = blob.type === "image/webp" ? "webp" : "png";
    const name = `${file.name.replace(/\.[^.]+$/, "").slice(0, 60) || "image"}.${ext}`;
    onDone(new File([blob], name, { type: blob.type }));
  }, [nat, busy, base, view, size, file.name, onDone]);

  // keyboard: Esc cancels, Enter saves, arrows move, +/- zoom
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onCancel();
      if (e.key === "Enter" && (e.target as HTMLElement)?.tagName !== "BUTTON") {
        e.preventDefault();
        return void save();
      }
      const step = e.shiftKey ? 40 : 10;
      const moves: Record<string, [number, number]> = { ArrowLeft: [step, 0], ArrowRight: [-step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] };
      if (moves[e.key] && (e.target as HTMLElement)?.tagName !== "INPUT") {
        e.preventDefault();
        const [dx, dy] = moves[e.key];
        setView((v) => clamp({ ...v, tx: v.tx + dx, ty: v.ty + dy }));
      }
      if (e.key === "+" || e.key === "=") setView((v) => clamp({ ...v, z: v.z * 1.15 }));
      if (e.key === "-") setView((v) => clamp({ ...v, z: v.z / 1.15 }));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel, save, clamp]);

  useEffect(() => saveRef.current?.focus(), [nat]);

  // drag to move, two fingers to zoom
  const onPointerDown = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), z: view.z };
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev) return;
    const cur = { x: e.clientX, y: e.clientY };
    pointers.current.set(e.pointerId, cur);
    if (pointers.current.size >= 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const r = frameRef.current!.getBoundingClientRect();
      const mx = (a.x + b.x) / 2 - r.left - r.width / 2;
      const my = (a.y + b.y) / 2 - r.top - r.height / 2;
      zoomTo((pinch.current.z * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.dist, mx, my);
      return;
    }
    setView((v) => clamp({ ...v, tx: v.tx + cur.x - prev.x, ty: v.ty + cur.y - prev.y }));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
    if (pointers.current.size < 2) pinch.current = null;
  };

  const s = base * view.z;

  return createPortal(
    <motion.div className="crop-back" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <motion.div
        className="crop-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="crop-title"
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        <h3 id="crop-title">{c.title}</h3>
        <p className="crop-hint">{c.hint}</p>

        <div
          ref={frameRef}
          className={`crop-frame shape-${shape} ${nat ? "" : "is-loading"}`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onDoubleClick={() => setView({ z: 1, tx: 0, ty: 0 })}
        >
          {src && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              ref={imgRef}
              src={src}
              alt=""
              draggable={false}
              onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth || 1, h: e.currentTarget.naturalHeight || 1 })}
              onError={() => setFailed(true)}
              style={
                nat
                  ? {
                      width: nat.w * s,
                      height: nat.h * s,
                      transform: `translate(calc(-50% + ${view.tx}px), calc(-50% + ${view.ty}px))`,
                    }
                  : { opacity: 0 }
              }
            />
          )}
          <span className="crop-mask" aria-hidden />
        </div>

        <label className="crop-zoom">
          <span>{c.zoom}</span>
          <button type="button" aria-label="−" onClick={() => zoomTo(view.z / 1.2)} disabled={!nat || view.z <= 1}>
            −
          </button>
          <input type="range" min={1} max={MAX_ZOOM} step={0.01} value={view.z} onChange={(e) => zoomTo(Number(e.target.value))} disabled={!nat} />
          <button type="button" aria-label="+" onClick={() => zoomTo(view.z * 1.2)} disabled={!nat || view.z >= MAX_ZOOM}>
            +
          </button>
        </label>

        {isGif && <p className="crop-note">{c.gifNote}</p>}
        {failed && <p className="crop-note is-err">{c.failed}</p>}

        <div className="crop-links">
          <button type="button" className="link-btn" onClick={() => setView({ z: 1, tx: 0, ty: 0 })} disabled={!nat}>
            {c.reset}
          </button>
          <button type="button" className="link-btn" onClick={() => onDone(file)} disabled={busy}>
            {c.original}
          </button>
        </div>

        <div className="crop-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>
            {t.common.cancel}
          </button>
          <button ref={saveRef} type="button" className="btn btn-sm" onClick={save} disabled={!nat || busy || failed}>
            {busy ? c.saving : c.save}
          </button>
        </div>
      </motion.div>
    </motion.div>,
    document.body,
  );
}
