"use client";
import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { AnimatePresence, motion } from "motion/react";
import { DIRECT_MAX, UPLOAD_RULES, type UploadKind } from "@/lib/uploads";
import { useI18n } from "@/lib/i18n/client";

type Props = {
  kind: UploadKind;
  label: string;
  hint: string;
  value: string | null;
  isVideo?: boolean;
  onUploaded: (url: string, file: File) => void;
  onRemove: () => void;
};

const ICON: Record<UploadKind, string> = {
  background: "M4 5h16a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm1 2v8.6l4-4 3 3 2-2 4 4V7H5Zm11 3a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  audio: "M20 3v12.5a3.5 3.5 0 1 1-2-3.2V7.2L9 9v8.5a3.5 3.5 0 1 1-2-3.2V5l13-2Z",
  avatar: "M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v2h16v-2c0-2.8-3.6-5-8-5Z",
  cursor: "M5 3l14 7.5-6.2 1.7L9.5 18 5 3Z",
  banner: "M3 6h18v9H3V6Zm2 2v5h14V8H5Zm-2 9h18v2H3v-2Z",
  cover: "M4 4h16v16H4V4Zm2 2v9.6l3-3 3 3 2-2 4 4V6H6Zm9 4a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z",
  crewLogo: "M12 2 4 5v6c0 5 3.4 9.7 8 11 4.6-1.3 8-6 8-11V5l-8-3Z",
  crewBanner: "M3 6h18v9H3V6Zm2 2v5h14V8H5Zm-2 9h18v2H3v-2Z",
};

/** No progress for this long = the upload is stuck (the Blob client would otherwise keep retrying for minutes). */
const STALL_MS = 20_000;

type UploadFailure = { code: string; message?: string };

/** Backup path: send the file through our own server (files up to 4 MB). */
async function directUpload(file: File, kind: UploadKind, onProgress: (p: number) => void): Promise<{ url: string } | UploadFailure> {
  return new Promise((resolve) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", kind);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload/direct");
    xhr.timeout = 90_000;
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress((e.loaded / e.total) * 100);
    xhr.onload = () => {
      try {
        const j = JSON.parse(xhr.responseText) as { ok: boolean; url?: string; code?: string; message?: string };
        resolve(j.ok && j.url ? { url: j.url } : { code: j.code ?? `http_${xhr.status}`, message: j.message });
      } catch {
        resolve({ code: `http_${xhr.status}` });
      }
    };
    xhr.onerror = () => resolve({ code: "network" });
    xhr.ontimeout = () => resolve({ code: "stalled" });
    xhr.send(fd);
  });
}

/** Validates and uploads a file to Vercel Blob, reporting progress. Never spins forever. */
export function useBlobUpload(kind: UploadKind) {
  const { t } = useI18n();
  const a = t.panel.customize.assets;
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const ctrl = useRef<AbortController | null>(null);
  const cancelled = useRef(false);
  const rule = UPLOAD_RULES[kind];

  const explain = (f: UploadFailure) => {
    const errs = a.errors as Record<string, string>;
    const text = errs[f.code] ?? a.uploadError;
    return f.code in errs ? text : `${text} (${f.code}${f.message ? `: ${f.message.slice(0, 140)}` : ""})`;
  };

  const cancel = () => {
    cancelled.current = true;
    ctrl.current?.abort();
  };

  const run = async (file: File): Promise<string | null> => {
    setErr(null);
    cancelled.current = false;
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const typeOk = rule.types.includes(file.type) || (kind === "cursor" && ["cur", "ico"].includes(ext)) || (kind === "audio" && ["mp3", "m4a"].includes(ext));
    if (!typeOk) {
      setErr(a.badType);
      return null;
    }
    if (file.size > rule.maxBytes) {
      setErr(a.tooBig);
      return null;
    }
    setPct(0);
    const c = new AbortController();
    ctrl.current = c;
    let lastMove = Date.now();
    let lastPct = -1;
    let stalled = false;
    const watchdog = setInterval(() => {
      // big files go up in parts, so progress can pause longer between updates
      if (Date.now() - lastMove > (file.size > 8 * 1024 * 1024 ? STALL_MS * 2 : STALL_MS)) {
        stalled = true;
        c.abort();
      }
    }, 1000);
    try {
      const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-60) || "file";
      const blob = await upload(`${kind}/${safe}`, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
        clientPayload: JSON.stringify({ kind }),
        multipart: file.size > 8 * 1024 * 1024,
        abortSignal: c.signal,
        onUploadProgress: (p) => {
          if (p.percentage !== lastPct) {
            lastPct = p.percentage;
            lastMove = Date.now();
          }
          setPct(p.percentage);
        },
      });
      return blob.url;
    } catch (e) {
      if (cancelled.current) return null;
      const name = (e as Error)?.name ?? "";
      const message = (e as Error)?.message ?? "";
      console.error("[upload] direct to Blob failed", stalled ? "(stalled)" : "", e);
      if (name === "BlobContentTypeNotAllowedError") {
        setErr(a.badType);
        return null;
      }
      if (name === "BlobFileTooLargeError") {
        setErr(a.tooBig);
        return null;
      }
      // second try through our own server (works around browser/network problems and tells us the real error)
      if (file.size <= DIRECT_MAX) {
        clearInterval(watchdog);
        setPct(0);
        const r = await directUpload(file, kind, (p) => setPct(p));
        if ("url" in r) return r.url;
        console.error("[upload] backup upload failed", r);
        setErr(explain(r));
        return null;
      }
      setErr(explain(stalled ? { code: "stalled" } : { code: name || "unknown", message }));
      return null;
    } finally {
      clearInterval(watchdog);
      ctrl.current = null;
      setPct(null);
    }
  };
  return { run, pct, err, accept: rule.accept, cancel };
}

export default function Uploader({ kind, label, hint, value, isVideo, onUploaded, onRemove }: Props) {
  const { t } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const up = useBlobUpload(kind);
  const pct = up.pct;
  const err = up.err;

  const handle = async (file: File | undefined) => {
    if (!file) return;
    const url = await up.run(file);
    if (url) onUploaded(url, file);
    if (input.current) input.current.value = "";
  };

  return (
    <div className={`uploader up-${kind} ${drag ? "drag" : ""}`}>
      <div className="up-head">
        <strong>{label}</strong>
        <small>{hint}</small>
      </div>
      <div
        className="up-drop"
        role="button"
        tabIndex={0}
        onClick={() => input.current?.click()}
        onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handle(e.dataTransfer.files[0]);
        }}
      >
        <AnimatePresence mode="wait">
          {value ? (
            <motion.div key={value} className="up-preview" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
              {kind === "audio" ? (
                <audio src={value} controls preload="none" onClick={(e) => e.stopPropagation()} />
              ) : isVideo ? (
                <video src={value} muted autoPlay loop playsInline />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={value} alt="" />
              )}
            </motion.div>
          ) : (
            <motion.div key="empty" className="up-empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d={ICON[kind]} />
              </svg>
              <span>{t.panel.customize.assets.drop}</span>
            </motion.div>
          )}
        </AnimatePresence>
        <AnimatePresence>
          {pct !== null && (
            <motion.div className="up-progress" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <span>
                {t.common.uploading} {Math.round(pct)}%
              </span>
              <button
                type="button"
                className="up-cancel"
                onClick={(e) => {
                  e.stopPropagation();
                  up.cancel();
                }}
              >
                {t.common.cancel}
              </button>
              <i>
                <motion.b animate={{ width: `${pct}%` }} transition={{ ease: "easeOut" }} />
              </i>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <input ref={input} type="file" accept={up.accept} hidden onChange={(e) => handle(e.target.files?.[0])} />
      <div className="up-actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => input.current?.click()} disabled={pct !== null}>
          {value ? t.common.replace : t.common.upload}
        </button>
        {value && (
          <button type="button" className="link-btn" onClick={onRemove}>
            {t.common.remove}
          </button>
        )}
      </div>
      {err && (
        <p className="up-err" role="alert">
          {err}
        </p>
      )}
    </div>
  );
}
