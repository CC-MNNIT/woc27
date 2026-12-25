"use client";
import { useEffect, useRef, type PointerEvent } from "react";

/**
 * The scroll bar on laptops: a wand that moves down with the page and leaves sparks behind it. It is moved by CSS alone
 * (styles/wand.css). This only lets it be dragged, and lets the page jump to where the bar is clicked.
 */
export default function Wand() {
  const bar = useRef<HTMLDivElement>(null);
  const wand = useRef<HTMLDivElement>(null);
  const grip = useRef(0); // how far below the wand's tip it is held

  // On a page that scrolls only a few lines it would jump from one end to the other.
  useEffect(() => {
    const page = document.documentElement;
    const sizes = new ResizeObserver(() => bar.current?.toggleAttribute("hidden", page.scrollHeight - page.clientHeight < 60));
    sizes.observe(page);
    sizes.observe(document.body);
    return () => sizes.disconnect();
  }, []);

  const hold = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault(); // or the drag would select text
    event.currentTarget.setPointerCapture(event.pointerId);
    const { top, height } = wand.current!.getBoundingClientRect();
    const below = event.clientY - top;
    grip.current = below >= 0 && below <= height ? below : height / 2;
    move(event);
  };

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const track = event.currentTarget;
    if (!track.hasPointerCapture(event.pointerId)) return;
    const { top, height } = track.getBoundingClientRect();
    const way = (event.clientY - grip.current - top) / (height - wand.current!.offsetHeight);
    const page = document.documentElement;
    window.scrollTo({ top: Math.min(1, Math.max(0, way)) * (page.scrollHeight - page.clientHeight), behavior: "instant" });
  };

  return (
    // Everything it does can also be done with the wheel and the keyboard, so screen readers don't need it.
    <div ref={bar} className="wand-bar" aria-hidden="true" onPointerDown={hold} onPointerMove={move}>
      <div className="wand-way">
        <div ref={wand} className="wand" />
      </div>
    </div>
  );
}
