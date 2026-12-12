"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import type { PlayMode, Track } from "@/lib/settings";

function shuffled(n: number) {
  const a = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Playlist playback + optional real-time analysis of the music.
 * `energy` (0–1, bass-weighted) and `freq` (spectrum) are refs so effects can read them every frame
 * without re-rendering. In preview mode a simulated beat is produced instead of real audio.
 */
export function useAudioEngine({
  tracks,
  playMode,
  volume,
  live,
  reactive,
  simulate,
  analyse = false,
  rootRef,
}: {
  tracks: Track[];
  playMode: PlayMode;
  volume: number;
  live: boolean;
  reactive: boolean;
  simulate: boolean;
  /** Read the spectrum even when the page itself does not react to the beat (mini player bars). */
  analyse?: boolean;
  rootRef: RefObject<HTMLElement | null>;
}) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const energy = useRef(0);
  const freq = useRef<Uint8Array | null>(null);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const [progress, setProgress] = useState(0);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [corsFailed, setCorsFailed] = useState(false);
  const ctxRef = useRef<{ ctx: AudioContext; analyser: AnalyserNode } | null>(null);
  const wasPlaying = useRef(false);

  const key = tracks.map((t) => t.url).join("|");
  const order = useMemo(() => (playMode === "shuffle" ? shuffled(tracks.length) : tracks.map((_, i) => i)), [key, playMode]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setPos(0), [key, playMode]);
  const index = order[pos] ?? 0;
  const current = tracks[index] ?? null;
  const wantSpectrum = reactive || analyse;
  const useAnalyser = live && wantSpectrum && !corsFailed;

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume, current]);

  const ensureAnalyser = useCallback(() => {
    const a = audioRef.current;
    if (!useAnalyser || !a || ctxRef.current) {
      ctxRef.current?.ctx.resume().catch(() => {});
      return;
    }
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AC();
      const src = ctx.createMediaElementSource(a);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.78;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      ctxRef.current = { ctx, analyser };
      freq.current = new Uint8Array(analyser.frequencyBinCount);
      if (ctx.state !== "running") ctx.resume().catch(() => {});
    } catch {
      setCorsFailed(true);
    }
  }, [useAnalyser]);

  // browsers start the audio graph paused until the visitor interacts: wake it on the first click / key
  useEffect(() => {
    const wake = () => {
      const c = ctxRef.current?.ctx;
      if (c && c.state !== "running") c.resume().catch(() => {});
    };
    window.addEventListener("pointerdown", wake);
    window.addEventListener("keydown", wake);
    return () => {
      window.removeEventListener("pointerdown", wake);
      window.removeEventListener("keydown", wake);
    };
  }, []);

  const play = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    ensureAnalyser();
    a.volume = volume / 100;
    a.play().then(() => setPlaying(true)).catch(() => {});
  }, [ensureAnalyser, volume]);

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a) return;
    if (a.paused) play();
    else a.pause();
  }, [play]);

  /** jump to a track by its index in the playlist */
  const select = useCallback(
    (i: number) => {
      const p = order.indexOf(i);
      if (p < 0) return;
      if (p === pos) return play();
      setPos(p);
      setProgress(0);
      // start playing the chosen track
      wasPlaying.current = true;
      setPlaying(true);
    },
    [order, pos, play],
  );

  const seek = useCallback((f: number) => {
    const a = audioRef.current;
    if (!a || !Number.isFinite(a.duration)) return;
    a.currentTime = Math.max(0, Math.min(1, f)) * a.duration;
  }, []);

  const go = useCallback(
    (d: 1 | -1) => {
      if (tracks.length < 2) return;
      setPos((p) => (p + d + order.length) % order.length);
    },
    [tracks.length, order.length],
  );

  // keep playing after switching tracks
  wasPlaying.current = playing;
  useEffect(() => {
    const a = audioRef.current;
    if (a && wasPlaying.current) a.play().catch(() => {});
  }, [index]);

  // the file refused cross-origin loading: reload it plainly (music keeps working, only the analysis is lost)
  useEffect(() => {
    const a = audioRef.current;
    if (!corsFailed || !a) return;
    const resume = wasPlaying.current;
    a.load();
    if (resume) a.play().catch(() => {});
  }, [corsFailed]);

  // energy loop → CSS variable --beat (and the spectrum for the visualizer / mini player)
  useEffect(() => {
    if (!wantSpectrum || (!live && !simulate)) {
      energy.current = 0;
      rootRef.current?.style.setProperty("--beat", "0");
      return;
    }
    // the owner switched this on: with "reduce motion" in the system the beat is only softer, not gone
    const soft = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0.55 : 1;
    let raf = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      let e = 0;
      if (live && ctxRef.current && playing && freq.current) {
        const data = freq.current;
        ctxRef.current.analyser.getByteFrequencyData(data as Uint8Array<ArrayBuffer>);
        let bass = 0;
        for (let i = 1; i < 9; i++) bass += data[i];
        e = Math.max(0, (bass / 8 / 255 - 0.45) / 0.55);
      } else if (simulate) {
        const beat = ((now - t0) / 500) % 1; // ~120 BPM
        e = Math.pow(1 - beat, 3) * 0.9;
        if (!freq.current) freq.current = new Uint8Array(128);
        const f = freq.current;
        for (let i = 0; i < f.length; i++) {
          const base = 200 * Math.exp(-i / 28) + 40 * Math.sin(now / 300 + i * 0.4) ** 2;
          f[i] = Math.min(255, base * (0.55 + e * 0.6));
        }
      }
      energy.current += (e - energy.current) * 0.35;
      if (reactive) rootRef.current?.style.setProperty("--beat", (energy.current * soft).toFixed(3));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [reactive, wantSpectrum, live, simulate, playing, rootRef]);

  useEffect(
    () => () => {
      ctxRef.current?.ctx.close().catch(() => {});
    },
    [],
  );

  const audioProps = current
    ? {
        ref: audioRef,
        src: current.url,
        preload: "auto" as const,
        loop: tracks.length === 1,
        crossOrigin: useAnalyser ? ("anonymous" as const) : undefined,
        onPlay: () => {
          setPlaying(true);
          const c = ctxRef.current?.ctx;
          if (c && c.state !== "running") c.resume().catch(() => {});
        },
        onPause: () => setPlaying(false),
        // the browser reports "pause" right before "ended"; mark it as still playing so the next song starts
        onEnded: () => {
          if (tracks.length < 2) return;
          wasPlaying.current = true;
          setPlaying(true);
          go(1);
        },
        onLoadedMetadata: (e: { currentTarget: HTMLAudioElement }) => {
          const d = e.currentTarget.duration;
          setDuration(Number.isFinite(d) ? d : 0);
          setTime(0);
        },
        onTimeUpdate: (e: { currentTarget: HTMLAudioElement }) => {
          const a = e.currentTarget;
          if (Number.isFinite(a.duration) && a.duration > 0) {
            setProgress(a.currentTime / a.duration);
            setDuration(a.duration);
          }
          setTime(a.currentTime);
        },
        onError: () => {
          if (useAnalyser && !ctxRef.current) setCorsFailed(true);
        },
      }
    : null;

  /** true when `freq` holds the real spectrum of the playing song */
  const spectrum = (live && !!ctxRef.current && !corsFailed) || simulate;

  return { audioProps, current, index, playing, play, toggle, select, seek, progress, time, duration, spectrum, next: () => go(1), prev: () => go(-1), energy, freq, count: tracks.length };
}
