"use client";
import { useEffect, useRef, useState } from "react";
import { play } from "@/lib/sound";

const AWAKE_MS = 3600;
/** How far the iris can move, in hundredths of its own size */
const LOOK = { x: 24, y: 7 };

/** A book that breathes and snores. Pressed, it opens its eye, looks at whoever did it, grumbles, and falls asleep again. */
export default function SleepingBook({ label, snore, lines }: { label: string; snore: string; lines: string[] }) {
  const book = useRef<HTMLButtonElement>(null);
  const iris = useRef<HTMLImageElement>(null);
  const [pressed, setPressed] = useState(0);
  const [awake, setAwake] = useState(false);

  useEffect(() => {
    if (!awake) return;
    const sleep = setTimeout(() => setAwake(false), AWAKE_MS);
    const look = ({ clientX, clientY }: PointerEvent) => {
      const { left, top, width, height } = book.current!.getBoundingClientRect();
      const [x, y] = [clientX - left - width / 2, clientY - top - height * 0.46];
      const far = Math.max(Math.hypot(x, y), width / 2);
      iris.current!.style.transform = `translate(${(x / far) * LOOK.x}%, ${(y / far) * LOOK.y}%)`;
    };
    addEventListener("pointermove", look, { passive: true });
    return () => {
      clearTimeout(sleep);
      removeEventListener("pointermove", look);
    };
  }, [awake, pressed]);

  const wake = () => {
    play("page");
    setPressed(pressed + 1);
    setAwake(true);
  };

  return (
    <div className="soon-book" data-awake={awake || undefined}>
      <button ref={book} type="button" aria-label={label} onClick={wake}>
        {/* A new key each time, so that it jumps again when it is pressed while awake */}
        <span key={pressed} className="soon-breath" data-jumps={pressed > 0 || undefined}>
          {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
          <img src="/book/asleep.webp" alt="" width={1200} height={1440} fetchPriority="high" />
          <span className="soon-eye">
            {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
            <img src="/book/asleep-eye.webp" alt="" width={420} height={270} />
            {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
            <img ref={iris} className="soon-iris" src="/book/asleep-iris.webp" alt="" width={180} height={180} />
          </span>
        </span>
      </button>
      <span className="soon-snores" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <i key={i}>{snore}</i>
        ))}
      </span>
      <output className="soon-says">
        {awake && lines[(pressed - 1) % lines.length]}
      </output>
    </div>
  );
}
