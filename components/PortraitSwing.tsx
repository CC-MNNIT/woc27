"use client";
import { useEffect, useRef } from "react";
import { swingStep, swingTarget } from "@/lib/portrait-swing";

const POINTER = "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/**
 * The portraits lean towards the mouse, turning only about their nail, and swing back when it goes. It runs only while something moves.
 * The nail and the turning are in styles/people.css (.team-person); how far and how springy is in lib/portrait-swing.ts.
 */
export default function PortraitSwing() {
  const mark = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const section = mark.current!.closest<HTMLElement>(".team")!;
    const fits = matchMedia(POINTER);
    const stop = new AbortController();
    const people = [...section.querySelectorAll<HTMLElement>(".team-person")].map((el) => ({ el, angle: 0, speed: 0 }));
    let pointer: { x: number; y: number } | null = null;
    let frame = 0;
    let last = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      let moving = false;
      for (const one of people) {
        const box = one.el.getBoundingClientRect();
        const nail = { x: box.left + box.width / 2, y: box.top + box.height * 0.02 };
        const target = pointer ? swingTarget(pointer.x - nail.x, pointer.y - nail.y, box.width) : 0;
        [one.angle, one.speed] = swingStep(one.angle, one.speed, target, dt);
        const still = Math.abs(one.angle) < 0.05 && Math.abs(one.speed) < 0.05;
        one.el.style.rotate = still && !target ? "" : `${one.angle.toFixed(2)}deg`;
        moving ||= !still;
      }
      frame = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!frame) frame = requestAnimationFrame((now) => ((last = now), tick(now)));
    };

    // On the window: the section itself lets the mouse through (styles/people.css), so it would seem to leave it between two frames.
    addEventListener(
      "pointermove",
      (e) => {
        if (!fits.matches || e.pointerType !== "mouse") return;
        const box = section.getBoundingClientRect();
        pointer = e.clientY > box.top && e.clientY < box.bottom ? { x: e.clientX, y: e.clientY } : null;
        if (pointer || frame) wake();
      },
      { signal: stop.signal, passive: true },
    );
    document.documentElement.addEventListener("pointerleave", () => ((pointer = null), wake()), { signal: stop.signal });
    return () => {
      stop.abort();
      cancelAnimationFrame(frame);
      for (const { el } of people) el.style.rotate = "";
    };
  }, []);

  return <span ref={mark} hidden />;
}
