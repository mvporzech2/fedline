"use client";
import { useRef } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useI18n } from "@/lib/i18n/client";
import { MAX_TRACKS, type BioSettings, type Track } from "@/lib/settings";
import { useBlobUpload } from "./Uploader";
import { Segmented } from "./controls";

export default function PlaylistEditor({ s, update }: { s: BioSettings; update: (p: Partial<BioSettings>, immediate?: boolean) => void }) {
  const { t } = useI18n();
  const a = t.panel.customize.assets;
  const audio = useBlobUpload("audio");
  const input = useRef<HTMLInputElement>(null);
  const tracks = s.tracks;
  const set = (next: Track[], immediate = true) => update({ tracks: next }, immediate);

  const add = async (file?: File) => {
    if (!file) return;
    const url = await audio.run(file);
    if (input.current) input.current.value = "";
    if (url) set([...tracks, { url, title: file.name.replace(/\.[^.]+$/, "").slice(0, 60), coverUrl: null }]);
  };
  const move = (i: number, d: -1 | 1) => {
    const next = [...tracks];
    const j = i + d;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    set(next);
  };

  return (
    <div className="playlist">
      <div className="up-head">
        <strong>{a.playlist}</strong>
        <small>{a.playlistHint}</small>
      </div>
      <motion.ul layout className="pl-list">
        <AnimatePresence initial={false}>
          {tracks.map((tr, i) => (
            <motion.li key={tr.url} layout initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
              <span className="pl-n">{i + 1}</span>
              <CoverButton
                url={tr.coverUrl}
                label={a.cover}
                onChange={(coverUrl) => set(tracks.map((x, k) => (k === i ? { ...x, coverUrl } : x)))}
              />
              <input
                className="pl-title"
                value={tr.title}
                maxLength={60}
                placeholder={a.trackTitle}
                aria-label={a.trackTitle}
                onChange={(e) => set(tracks.map((x, k) => (k === i ? { ...x, title: e.target.value } : x)), false)}
              />
              <div className="pl-actions">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={a.moveUp}>
                  <svg viewBox="0 0 24 24"><path d="m12 7 6 6-1.4 1.4L12 9.8l-4.6 4.6L6 13z" /></svg>
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === tracks.length - 1} aria-label={a.moveDown}>
                  <svg viewBox="0 0 24 24"><path d="m12 17-6-6 1.4-1.4 4.6 4.6 4.6-4.6L18 11z" /></svg>
                </button>
                <button type="button" onClick={() => set(tracks.filter((_, k) => k !== i))} aria-label={t.common.remove} className="pl-del">
                  <svg viewBox="0 0 24 24"><path d="M7 4h10v2h4v2H3V6h4V4Zm-1 6h12l-1 11H7L6 10Z" /></svg>
                </button>
              </div>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
      {tracks.length < MAX_TRACKS && (
        <button type="button" className="pl-add" onClick={() => input.current?.click()} disabled={audio.pct !== null}>
          {audio.pct !== null ? (
            <>
              {t.common.uploading} {Math.round(audio.pct)}%
              <i className="pl-prog"><motion.b animate={{ width: `${audio.pct}%` }} /></i>
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" aria-hidden><path d="M11 5h2v6h6v2h-6v6h-2v-6H5v-2h6z" /></svg>
              {a.addTrack}
            </>
          )}
        </button>
      )}
      <input ref={input} type="file" accept={audio.accept} hidden onChange={(e) => add(e.target.files?.[0])} />
      {audio.err && <p className="up-err" role="alert">{audio.err}</p>}
      {tracks.length > 1 && (
        <div className="pl-mode">
          <span>{a.playMode}</span>
          <Segmented
            label={a.playMode}
            value={s.playMode}
            onChange={(v) => update({ playMode: v })}
            options={(["order", "shuffle"] as const).map((v) => ({ value: v, label: a.modes[v] }))}
          />
        </div>
      )}
    </div>
  );
}

function CoverButton({ url, label, onChange }: { url: string | null; label: string; onChange: (u: string | null) => void }) {
  const up = useBlobUpload("cover");
  const input = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" className="pl-cover" onClick={() => (url ? onChange(null) : input.current?.click())} title={label} aria-label={label}>
        {up.pct !== null ? (
          <span className="pl-cover-pct">{Math.round(up.pct)}%</span>
        ) : url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" />
        ) : (
          <svg viewBox="0 0 24 24" aria-hidden><path d="M4 4h16v16H4V4Zm2 2v9.6l3-3 3 3 2-2 4 4V6H6Zm9 4a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z" /></svg>
        )}
      </button>
      <input
        ref={input}
        type="file"
        accept={up.accept}
        hidden
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const u = await up.run(f);
          if (u) onChange(u);
          e.target.value = "";
        }}
      />
    </>
  );
}
