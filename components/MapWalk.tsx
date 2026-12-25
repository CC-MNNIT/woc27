"use client";
import { useEffect, useRef, useState } from "react";
import { timeline, timelineSection } from "@/data/site";
import { MAPS, placeStops, SHAPES, type Shape } from "@/lib/map/layout";
import { dayInIndia, momentOf, reachedAt, stepsAt } from "@/lib/map/road";

const moments = timeline.map((stop) => momentOf(stop.date));
const spots = placeStops(timeline).placed.map(({ spot }) => spot);
const APART = { wide: 13, tall: 18 };
const PACE_MS = 70;
const LONGEST_MS = 1600;
/** The page scrolls past invisible mileposts, and each one lets the footprints walk a bit further. */
const POSTS = 48;

/** Footprints from the edge of the map to today's place, and the lantern that stands there. */
export default function MapWalk() {
  const host = useRef<HTMLDivElement>(null);
  // Unknown until the browser says what day it is. Until then, and without JavaScript, the whole road is walked.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const read = () => document.hidden || setNow(Date.now());
    read();
    document.addEventListener("visibilitychange", read);
    return () => document.removeEventListener("visibilitychange", read);
  }, []);

  const reached = now === null ? moments.length : reachedAt(now, moments);

  useEffect(() => {
    const stops = host.current!.closest(".map")!.querySelectorAll(".map-stop");
    stops.forEach((stop, i) => {
      stop.toggleAttribute("data-later", i >= reached);
      if (i === reached - 1 && now !== null) stop.setAttribute("aria-current", "step");
      else stop.removeAttribute("aria-current");
    });
  }, [reached, now]);

  // Waiting outside a door that is still shut, they turn to face it.
  const steps = (shape: Shape) => (now === null ? MAPS[shape].prints.length : stepsAt(now, moments, spots.map((spot) => MAPS[shape].spots[spot].step)));
  const wide = steps("wide");
  const tall = steps("tall");

  useEffect(() => {
    if (now === null) return;
    const stops = SHAPES.map((shape) => walk(host.current!.querySelector<HTMLElement>(`.map-prints-${shape}`)!, shape));
    return () => stops.forEach((stop) => stop());
    // The time itself doesn't matter, only how far the footprints go.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [now === null, wide, tall]);

  const line = now === null ? timelineSection.story : reached === 0 ? timelineSection.waiting : reached === moments.length ? timelineSection.arrived : timelineSection.today;

  const [before, after] = line.split("{date}");

  return (
    <>
      <p className="map-line">
        {before}
        {after !== undefined && <span>{reached === 0 || now === null ? timeline[0].when : dayInIndia(now)}</span>}
        {after}
      </p>
      <div ref={host} aria-hidden="true">
        {SHAPES.map((shape) => {
          const map = MAPS[shape];
          const count = shape === "wide" ? wide : tall;
          const place = (x: number, y: number) => ({ left: `${((x / map.w) * 100).toFixed(2)}%`, top: `${((y / map.h) * 100).toFixed(2)}%` });
          const [x, y, turn] = map.prints[count - 1];
          // The lantern stands on the road just ahead, where there are never any words. At the end it stands beside the door.
          const [a, b] = [map.prints[count], map.prints[count + 1]];
          const lantern = a && b ? place((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) : place(x + APART[shape] * 2.4, y);
          const facing = reached === 0 ? 0 : turn;
          const side = (facing * Math.PI) / 180;
          const beside = (far: number) => place(x + Math.cos(side) * APART[shape] * far, y + Math.sin(side) * APART[shape] * far);
          return (
            <div key={shape} className={`map-prints map-prints-${shape}`}>
              {map.prints.slice(0, now === null ? count : count - 1).map(([px, py, r], i) => (
                <i key={i} style={{ ...place(px, py), rotate: `${r}deg` }} data-left={i % 2 ? undefined : ""} />
              ))}
              {now !== null && (
                <>
                  <i data-left="" style={{ ...beside(-0.5), rotate: `${facing - 5}deg` }} />
                  <i style={{ ...beside(0.5), rotate: `${facing + 5}deg` }} />
                  <b style={lantern} />
                </>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

/** Lets the footprints in `box` appear one after another, as far as the page has been scrolled. Returns a stop function. */
function walk(box: HTMLElement, shape: Shape) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const map = MAPS[shape];
  const prints = [...box.children] as HTMLElement[];
  // A print may appear once the page has reached it. The road also runs sideways, so those further along wait a little longer.
  const [first, last] = [map.spots[0].at[1], map.spots[9].at[1]];
  let due = 0;
  const dues = prints.map((_, i) => {
    const y = map.prints[Math.min(i, map.prints.length - 1)][1];
    due = Math.max(due, y, first + ((last - first) * i) / map.prints.length);
    return due / map.h;
  });

  let shown = 0;
  let goal = 0;
  let timer = 0;
  let pace = PACE_MS;
  const step = () => {
    timer = 0;
    if (shown >= goal) return;
    prints[shown++].dataset.on = "";
    timer = window.setTimeout(step, pace);
  };

  const posts = Array.from({ length: POSTS }, (_, i) => {
    const post = document.createElement("s");
    post.style.top = `${((i + 1) / POSTS) * 100}%`;
    return post;
  });
  const passed = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        // above the line, or already gone out at the top
        if (!entry.rootBounds || !entry.boundingClientRect.height || entry.boundingClientRect.top > entry.rootBounds.bottom) continue;
        const reach = (posts.indexOf(entry.target as HTMLElement) + 1) / POSTS;
        goal = Math.max(goal, dues.filter((at) => at <= reach).length);
      }
      pace = Math.min(PACE_MS, LONGEST_MS / Math.max(1, goal - shown));
      if (!timer) step();
    },
    { rootMargin: "0px 0px -22% 0px" },
  );
  box.append(...posts);
  box.dataset.walking = "";
  for (const post of posts) passed.observe(post);

  return () => {
    clearTimeout(timer);
    passed.disconnect();
    for (const post of posts) post.remove();
    delete box.dataset.walking;
    for (const print of prints) delete print.dataset.on;
  };
}
