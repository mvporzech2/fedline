"use client";
import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { AnimatePresence, motion } from "motion/react";
import { DIRECT_MAX, UPLOAD_RULES, type UploadKind } from "@/lib/uploads";
import { useI18n } from "@/lib/i18n/client";
import ImageCropper, { type CropShape } from "./ImageCropper";

type Props = {
  kind: UploadKind;
  label: string;
  hint: string;
  value: string | null;
  isVideo?: boolean;
  /** Ask the user to position / zoom the image in a square frame before uploading. */
  crop?: CropShape;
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
async function directUpload(file: File, kind: UploadKind, onProgress: (p: number) => void, onXhr?: (x: XMLHttpRequest) => void): Promise<{ url: string } | UploadFailure> {
  return new Promise((resolve) => {
    const fd = new FormData();
    fd.append("file", file);
    fd.append("kind", kind);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload/direct");
    xhr.timeout = 60_000;
    onXhr?.(xhr);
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
    xhr.onabort = () => resolve({ code: "cancelled" });
    xhr.ontimeout = () => resolve({ code: "stalled" });
    xhr.send(fd);
  });
}

/** Upload straight to our bucket (Cloudflare R2) with a presigned link. */
function s3Put(
  uploadUrl: string,
  contentType: string,
  file: File,
  onProgress: (p: number) => void,
  onXhr: (x: XMLHttpRequest) => void,
): Promise<{ ok: true } | UploadFailure> {
  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    onXhr(xhr);
    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("Content-Type", contentType);
    // 40 s + time for ~100 KB/s, at most 6 minutes
    xhr.timeout = Math.min(360_000, 40_000 + file.size / 100);
    let lastMove = Date.now();
    const watchdog = setInterval(() => {
      if (Date.now() - lastMove > STALL_MS) xhr.abort();
    }, 1000);
    const done = (r: { ok: true } | UploadFailure) => {
      clearInterval(watchdog);
      resolve(r);
    };
    xhr.upload.onprogress = (e) => {
      lastMove = Date.now();
      if (e.lengthComputable) onProgress((e.loaded / e.total) * 100);
    };
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? done({ ok: true }) : done({ code: `s3_http_${xhr.status}`, message: xhr.responseText.slice(0, 200) }));
    // a cross-origin request that fails without a status is almost always a missing CORS rule
    xhr.onerror = () => done({ code: "s3_cors" });
    xhr.ontimeout = () => done({ code: "stalled" });
    xhr.onabort = () => done({ code: "stalled" });
    xhr.send(file);
  });
}

/** Validates and uploads a file to Vercel Blob, reporting progress. Never spins forever. */
export function useBlobUpload(kind: UploadKind) {
  const { t } = useI18n();
  const a = t.panel.customize.assets;
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const ctrl = useRef<AbortController | null>(null);
  const xhrRef = useRef<XMLHttpRequest | null>(null);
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
    xhrRef.current?.abort();
  };

  /** Straight to Vercel Blob from the browser (needed for files over 4 MB). Never waits forever. */
  const clientUpload = async (file: File): Promise<{ url: string } | UploadFailure> => {
    const c = new AbortController();
    ctrl.current = c;
    let fail: (e: Error) => void = () => {};
    const guard = new Promise<never>((_, rej) => (fail = rej));
    let lastMove = Date.now();
    let lastPct = -1;
    let best = 0;
    let restarts = 0;
    const big = file.size > 8 * 1024 * 1024;
    // hard limit: 40 s + time for ~100 KB/s, at most 6 minutes
    const hardMs = Math.min(360_000, 40_000 + file.size / 100);
    const stop = (code: string) => {
      fail(Object.assign(new Error(code), { name: code }));
      c.abort();
    };
    const hard = setTimeout(() => stop("stalled"), hardMs);
    const watchdog = setInterval(() => {
      if (Date.now() - lastMove > (big ? STALL_MS * 2 : STALL_MS)) stop("stalled");
    }, 1000);
    try {
      const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-60) || "file";
      const blob = await Promise.race([
        upload(`${kind}/${safe}`, file, {
          access: "public",
          handleUploadUrl: "/api/upload",
          clientPayload: JSON.stringify({ kind }),
          multipart: big,
          abortSignal: c.signal,
          onUploadProgress: (p) => {
            // the SDK silently starts over after an error: two restarts = it is not going to work
            if (p.percentage + 5 < best && ++restarts >= 2) return stop("retrying");
            best = Math.max(best, p.percentage);
            if (p.percentage !== lastPct) {
              lastPct = p.percentage;
              lastMove = Date.now();
            }
            setPct(p.percentage);
          },
        }),
        guard,
      ]);
      return { url: blob.url };
    } catch (e) {
      const name = (e as Error)?.name ?? "";
      console.error("[upload] browser upload failed", e);
      if (name === "BlobContentTypeNotAllowedError") return { code: "type" };
      if (name === "BlobFileTooLargeError") return { code: "size" };
      if (name === "BlobRequestAbortedError" || name === "AbortError") return { code: "stalled" };
      return { code: name || "unknown", message: (e as Error)?.message };
    } finally {
      clearTimeout(hard);
      clearInterval(watchdog);
      ctrl.current = null;
    }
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
    try {
      // 1) our bucket (Cloudflare R2), when it is configured
      const sig = (await fetch("/api/upload/sign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, name: file.name, type: file.type, size: file.size }),
      })
        .then((r) => r.json())
        .catch(() => null)) as { ok: boolean; mode?: "s3" | "blob"; uploadUrl?: string; contentType?: string; url?: string; code?: string; message?: string } | null;
      if (cancelled.current) return null;
      if (sig && !sig.ok) {
        setErr(sig.code === "type" ? a.badType : sig.code === "size" ? a.tooBig : explain({ code: sig.code ?? "unknown", message: sig.message }));
        return null;
      }
      if (sig?.mode === "s3" && sig.uploadUrl && sig.url) {
        const r = await s3Put(sig.uploadUrl, sig.contentType ?? file.type, file, (p) => setPct(p), (x) => (xhrRef.current = x));
        if (cancelled.current) return null;
        if ("ok" in r) return sig.url;
        console.error("[upload] bucket upload failed", r);
        // small files can still go through our server (works even without CORS)
        if (file.size <= DIRECT_MAX) {
          setPct(0);
          const d = await directUpload(file, kind, (p) => setPct(p), (x) => (xhrRef.current = x));
          if (cancelled.current) return null;
          if ("url" in d) return d.url;
          console.error("[upload] server upload failed", d);
          setErr(explain(d));
          return null;
        }
        setErr(explain(r));
        return null;
      }

      // 2) no bucket: Vercel Blob. Small files (avatars, banners, logos, GIFs…) go through our server
      if (file.size <= DIRECT_MAX) {
        const r = await directUpload(file, kind, (p) => setPct(p), (x) => (xhrRef.current = x));
        if (cancelled.current) return null;
        if ("url" in r) return r.url;
        console.error("[upload] server upload failed", r);
        // configuration problems won't be fixed by trying the other way
        if (!["network", "stalled", "blob_unreachable", "unknown"].includes(r.code) && !r.code.startsWith("http_5")) {
          setErr(explain(r));
          return null;
        }
        setPct(0);
        const second = await clientUpload(file);
        if (cancelled.current) return null;
        if ("url" in second) return second.url;
        setErr(explain(r));
        return null;
      }
      // big files (music, videos) can't pass through a Vercel function, so they go straight to Blob
      const r = await clientUpload(file);
      if (cancelled.current) return null;
      if ("url" in r) return r.url;
      setErr(r.code === "type" ? a.badType : r.code === "size" ? a.tooBig : explain(r));
      return null;
    } finally {
      xhrRef.current = null;
      setPct(null);
    }
  };
  return { run, pct, err, accept: rule.accept, cancel };
}

export default function Uploader({ kind, label, hint, value, isVideo, crop, onUploaded, onRemove }: Props) {
  const { t } = useI18n();
  const input = useRef<HTMLInputElement>(null);
  const [drag, setDrag] = useState(false);
  const up = useBlobUpload(kind);
  const pct = up.pct;
  const err = up.err;

  const [toCrop, setToCrop] = useState<File | null>(null);

  const upload = async (file: File) => {
    const url = await up.run(file);
    if (url) onUploaded(url, file);
    if (input.current) input.current.value = "";
  };

  const handle = (file: File | undefined) => {
    if (!file) return;
    // open the crop editor for pictures; the size/type checks run on the final file
    if (crop && /^image\/(jpeg|png|webp|gif)$/.test(file.type)) {
      setToCrop(file);
      if (input.current) input.current.value = "";
      return;
    }
    void upload(file);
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
      <AnimatePresence>
        {toCrop && (
          <ImageCropper
            key={`${toCrop.name}-${toCrop.size}-${toCrop.lastModified}`}
            file={toCrop}
            shape={crop ?? "rounded"}
            onCancel={() => setToCrop(null)}
            onDone={(f) => {
              setToCrop(null);
              void upload(f);
            }}
          />
        )}
      </AnimatePresence>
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
