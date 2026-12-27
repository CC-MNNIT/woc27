"use client";
import { useEffect, useRef } from "react";
import { CLIMB, climberAt, lampAt, SHEET, SHEET_ROWS, type Stair } from "@/lib/climb";
import { glide } from "@/lib/scene/glide";

/** Where the climb plays. The same as in styles/walk.css */
const LAPTOP = "(min-aspect-ratio: 105/100) and (min-height: 35rem) and (prefers-reduced-motion: no-preference)";

/** The lamplighter who climbs from one room to the next, and lights the lamp on his way. When the page is scrolled back he
 *  comes down and puts it out. Where he is when, and how much of the lamp is lit, is in lib/climb.ts. */
export default function ClimbMan({ stair }: { stair: Stair }) {
  const man = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!CSS.supports("animation-timeline: view()")) return;
    const figure = man.current!; // React lets go of it a moment before this stops
    const room = figure.closest<HTMLElement>(".room")!;
    const box = figure.querySelector<HTMLElement>(".climb-man-box")!;
    const poses = figure.querySelector("img")!;
    const climb = figure.closest<HTMLElement>(".climb")!;
    const [flames, darks, befores, candles] = ["flame", "dark", "before", "candle"].map((name) => [...climb.querySelectorAll<HTMLElement>(`.climb-${name}`)]);
    const show = (pictures: HTMLElement[], opacity: number) => pictures.forEach((picture) => (picture.style.opacity = String(opacity)));
    let unit = 1;
    return glide(room, {
      media: matchMedia(LAPTOP),
      margin: "50%",
      measure: () => (unit = Math.max(innerWidth / 1920, innerHeight / 1080)),
      goal: () => Math.min(CLIMB, Math.max(0, (-room.getBoundingClientRect().top / innerHeight) * 100)),
      draw: (time, way) => {
        const now = climberAt(stair, time, way < 0);
        const lamp = lampAt(stair, time, way);
        // Not from 0: the browser prepares a picture only once it can be seen, and that cost frames just as the flame caught.
        show(flames, Math.max(0.01, lamp.flame));
        show(darks, 1 - lamp.light);
        show(befores, Math.max(0, lamp.light * 1.3 - 0.3)); // they are the lit ones, so they come after the light has begun
        show(candles, 1 - lamp.candle);
        const wide = now.side * now.size * (now.turns ? Math.abs(way) : 1);
        figure.style.transform = `translate(${now.x * unit}px, ${(now.y + now.low) * unit}px) scale(${wide}, ${now.size})`;
        // The box moves up and he moves down in it: what sticks out below is behind the step.
        const up = now.hidden / now.size;
        box.style.transform = `translateY(${-up * unit}px)`;
        poses.style.transform = `translate(${((now.pose % SHEET.across) * -100) / SHEET.across}%, calc(${(Math.floor(now.pose / SHEET.across) * -100) / SHEET_ROWS}% + ${up * unit}px))`;
      },
      clear: () => [figure, box, poses, ...flames, ...darks, ...befores, ...candles].forEach((part) => (part.style.transform = part.style.opacity = "")),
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
