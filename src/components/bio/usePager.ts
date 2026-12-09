"use client";
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

/** Length of the page-change animation (ms). Kept in sync with the transition in BioView. */
export const PAGE_MS = 850;

/**
 * Full-screen paging for the bio page: one scroll (wheel notch, swipe, arrow key) = one screen.
 * A screen whose content is taller than the window scrolls normally first, then pages.
 */
export function usePager({ count, enabled, stageRef, keyboard }: { count: number; enabled: boolean; stageRef: RefObject<HTMLElement | null>; keyboard: boolean }) {
  const [index, setIndex] = useState(0);
  const indexRef = useRef(0);
  const animUntil = useRef(0);
  const lastWheel = useRef(0);
  indexRef.current = index;

  useEffect(() => {
    if (index > count - 1) setIndex(Math.max(0, count - 1));
  }, [count, index]);

  const go = useCallback(
    (i: number) => {
      const n = Math.max(0, Math.min(count - 1, i));
      if (n === indexRef.current) return;
      animUntil.current = Date.now() + PAGE_MS;
      setIndex(n);
    },
    [count],
  );

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !enabled || count < 2) return;

    const section = () => el.querySelectorAll<HTMLElement>(".bio-stage .bio-sec")[indexRef.current];
    /** can the current screen still scroll its own content in this direction? */
    const roomInside = (dir: number) => {
      const s = section();
      if (!s) return false;
      return dir > 0 ? s.scrollTop + s.clientHeight < s.scrollHeight - 2 : s.scrollTop > 2;
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return; // pinch zoom
      // the player's volume slider and the like keep their own wheel behaviour
      if ((e.target as HTMLElement | null)?.closest?.("input, select, textarea")) return;
      const dir = Math.sign(e.deltaY);
      if (!dir) return;
      e.preventDefault();
      const now = Date.now();
      if (roomInside(dir)) {
        // a screen taller than the window: scroll its content first
        const s = section();
        const px = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaMode === 2 ? e.deltaY * s.clientHeight : e.deltaY;
        s.scrollTop += px;
        lastWheel.current = now;
        return;
      }
      // trackpads fire a long tail of events: only a new gesture (a pause before it) changes the screen
      const newGesture = now - lastWheel.current > 160;
      lastWheel.current = now;
      if (!newGesture || now < animUntil.current) return;
      go(indexRef.current + dir);
    };

    let startY = 0;
    let startRoom = { up: false, down: false };
    const onTouchStart = (e: TouchEvent) => {
      startY = e.touches[0].clientY;
      startRoom = { up: roomInside(-1), down: roomInside(1) };
    };
    const onTouchMove = (e: TouchEvent) => {
      const dy = startY - e.touches[0].clientY;
      const dir = Math.sign(dy);
      if ((dir > 0 && !startRoom.down) || (dir < 0 && !startRoom.up)) e.preventDefault();
    };
    const onTouchEnd = (e: TouchEvent) => {
      const dy = startY - e.changedTouches[0].clientY;
      if (Math.abs(dy) < 60 || Date.now() < animUntil.current) return;
      const dir = Math.sign(dy);
      if ((dir > 0 && startRoom.down) || (dir < 0 && startRoom.up)) return;
      go(indexRef.current + dir);
    };

    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
    };
  }, [enabled, count, stageRef, go]);

  useEffect(() => {
    if (!keyboard || !enabled || count < 2) return;
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || (e.target as HTMLElement | null)?.isContentEditable) return;
      if (Date.now() < animUntil.current) return;
      if (e.key === "ArrowDown" || e.key === "PageDown" || (e.key === " " && tag !== "BUTTON" && tag !== "A")) {
        e.preventDefault();
        go(indexRef.current + 1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        go(indexRef.current - 1);
      } else if (e.key === "Home") go(0);
      else if (e.key === "End") go(count - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keyboard, enabled, count, go]);

  return { index, go };
}
