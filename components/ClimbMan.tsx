"use client";
import { useEffect, useRef } from "react";
import { CLIMB, climberAt, SHEET, type Stair } from "@/lib/climb";
import { glide } from "@/lib/scene/glide";

/** Where the climb plays. The same as in styles/walk.css */
const LAPTOP = "(min-aspect-ratio: 105/100) and (min-height: 35rem) and (prefers-reduced-motion: no-preference)";
const ROWS = (SHEET.up + SHEET.raise + SHEET.push + SHEET.away) / SHEET.across;

/** The lamplighter who climbs from one room to the next, and lights the lamp on his way. Where he is when is in lib/climb.ts. */
export default function ClimbMan({ stair }: { stair: Stair }) {
  const man = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!CSS.supports("animation-timeline: view()")) return;
    const room = man.current!.closest<HTMLElement>(".room")!;
    const box = man.current!.querySelector<HTMLElement>(".climb-man-box")!;
    const poses = man.current!.querySelector("img")!;
    let unit = 1;
    return glide(room, {
      media: matchMedia(LAPTOP),
      margin: "50%",
      measure: () => (unit = Math.max(innerWidth / 1920, innerHeight / 1080)),
      goal: () => Math.min(CLIMB, Math.max(0, (-room.getBoundingClientRect().top / innerHeight) * 100)),
      draw: (time) => {
        const now = climberAt(stair, time);
        man.current!.style.transform = `translate(${now.x * unit}px, ${(now.y + now.low) * unit}px) scale(${now.side * now.size}, ${now.size})`;
        // The box moves up and he moves down in it: what sticks out below is behind the step.
        const up = now.hidden / now.size;
        box.style.transform = `translateY(${-up * unit}px)`;
        poses.style.transform = `translate(${((now.pose % SHEET.across) * -100) / SHEET.across}%, calc(${(Math.floor(now.pose / SHEET.across) * -100) / ROWS}% + ${up * unit}px))`;
      },
      clear: () => [man.current!, box, poses].forEach((part) => (part.style.transform = "")),
      near: () => {
        if (!matchMedia(LAPTOP).matches) return;
        poses.loading = "eager";
        poses.decode().catch(() => {});
      },
    });
  }, [stair]);

  return (
    <div ref={man} className="climb-man">
      <div className="climb-man-light" />
      <div className="climb-man-box">
        {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
        <img src="/art/people-climber.webp" alt="" loading="lazy" decoding="async" />
      </div>
    </div>
  );
}
