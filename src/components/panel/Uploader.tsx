"use client";
import { useRef, useState } from "react";
import { upload } from "@vercel/blob/client";
import { AnimatePresence, motion } from "motion/react";
import { UPLOAD_RULES, type UploadKind } from "@/lib/uploads";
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

/** Validates and uploads a file straight to Vercel Blob, reporting progress. */
export function useBlobUpload(kind: UploadKind) {
  const { t } = useI18n();
  const [pct, setPct] = useState<number | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const rule = UPLOAD_RULES[kind];
  const run = async (file: File): Promise<string | null> => {
    setErr(null);
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const typeOk = rule.types.includes(file.type) || (kind === "cursor" && ["cur", "ico"].includes(ext)) || (kind === "audio" && ["mp3", "m4a"].includes(ext));
    if (!typeOk) {
      setErr(t.panel.customize.assets.badType);
      return null;
    }
    if (file.size > rule.maxBytes) {
      setErr(t.panel.customize.assets.tooBig);
      return null;
    }
    setPct(0);
    try {
      const safe = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(-60) || "file";
      const blob = await upload(`${kind}/${safe}`, file, {
        access: "public",
        handleUploadUrl: "/api/upload",
        clientPayload: JSON.stringify({ kind }),
        multipart: file.size > 8 * 1024 * 1024,
        onUploadProgress: (p) => setPct(p.percentage),
      });
      return blob.url;
    } catch (e) {
      console.error(e);
      setErr(t.panel.customize.assets.uploadError);
      return null;
    } finally {
      setPct(null);
    }
  };
  return { run, pct, err, accept: rule.accept };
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
