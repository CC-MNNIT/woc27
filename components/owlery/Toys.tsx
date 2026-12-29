"use client";
import { useEffect, useRef, useState } from "react";
import WayBack from "@/components/sponsors/WayBack";
import { hoot } from "@/lib/post/hoot";
import { live } from "@/lib/post/life";
import { CANDLE, place } from "./places";

/** The candle and the big owl can be pressed, and everybody else in the room lives by himself: lib/post/life.ts. */
export default function Toys({ names }: { names: { putOut: string; light: string; owl: string } }) {
  const here = useRef<HTMLDivElement>(null);
  const [out, setOut] = useState(false);
  const owlery = () => here.current!.closest<HTMLElement>(".owlery")!;

  useEffect(() => live(owlery()), []);

  // The owls look for as long as the visitor does: whoever comes back finds the room lit.
  useEffect(() => {
    const room = owlery();
    room.toggleAttribute("data-out", out);
    if (!out) return;
    const gone = new IntersectionObserver(([entry]) => !entry.isIntersecting && setOut(false));
    gone.observe(room);
    return () => gone.disconnect();
  }, [out]);

  function pressCandle() {
    setOut(!out);
    if (out || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    owlery()
      .querySelector(".smoke")!
      .animate([{ opacity: 0, transform: "scale(0.6, 0.2)" }, { opacity: 0.9, transform: "scale(0.8, 0.6)", offset: 0.2 }, { opacity: 0.6, transform: "scale(1, 1)", offset: 0.6 }, { opacity: 0, transform: "translateY(-14%) scale(1.25, 1.1)" }], { duration: 2400, easing: "ease-out" });
  }

  return (
    <div ref={here} className="owlery-toys">
      <button type="button" className="toy-owl" aria-label={names.owl} onClick={() => void hoot(owlery())} />
      <span className="at" {...place(CANDLE)}>
        <button type="button" className="toy-candle" aria-label={out ? names.light : names.putOut} onClick={pressCandle} />
      </span>
      <WayBack of=".owlery" />
    </div>
  );
}
