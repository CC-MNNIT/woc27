"use client";
import { useEffect, useRef, useState } from "react";
import { timelineSection } from "@/content/timeline";
import { DRAWN, MAPS, SHAPES, TIMES, type Shape } from "@/lib/map/layout";
import { inkWhenNear } from "@/lib/map/near";
import { followPen } from "@/lib/map/pen";
import { dayInIndia, momentOf, reachedAt, spotsFor, stepsAt } from "@/lib/map/road";

const APART = { wide: 13, tall: 18 };

/** Footprints from the edge of the map to today's place, and the lamplighter who stands there beside his lantern. `dates` says when each stop is. */
export default function MapWalk({ dates }: { dates: string[] }) {
  const moments = dates.map(momentOf);
  const spots = spotsFor(dates.length);
  const host = useRef<HTMLDivElement>(null);
  const pen = useRef<HTMLSpanElement>(null);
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
    const walks = SHAPES.map((shape) => walk(host.current!.querySelector<HTMLElement>(`.map-prints-${shape}`)!, shape));
    const section = host.current!.closest<HTMLElement>(".map-section")!;
    const ink = inkWhenNear(section);
    const stop = followPen(section, pen.current!, (at) => [ink.move, ...walks].forEach((move) => move(at)));
    return () => {
      stop();
      ink.close();
    };
    // The time itself doesn't matter, only how far the footprints go.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [now === null, wide, tall]);

  const line = now === null ? timelineSection.story : reached === 0 ? timelineSection.waiting : reached === moments.length ? timelineSection.arrived : timelineSection.today;

  const [before, after] = line.split("{date}");

  return (
    <>
      <p className="map-line">
        {before}
        {after !== undefined && <span>{dayInIndia(reached === 0 || now === null ? moments[0] : now)}</span>}
        {after}
      </p>
      <div ref={host} aria-hidden="true">
        <span ref={pen} className="map-pen" />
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
                  {/* He has just come up to it, and looks where the road goes on. On the tall map only the road has no words beside it. */}
                  <b className="map-man" style={shape === "wide" ? lantern : place(x, y)} data-left={parseFloat(lantern.left) < (x / map.w) * 100 - 0.2 ? "" : undefined} />
                </>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}

/** Shows the footprints in `box` one after another. The returned function takes how far the pen is, and they follow a little behind it. */
function walk(box: HTMLElement, shape: Shape) {
  const map = MAPS[shape];
  const prints = [...box.children] as HTMLElement[];
  const end = map.prints.length;
  let due = 0;
  const dues = prints.map((_, i) => {
    const at = shape === "wide" ? (i + 1) / end : map.prints[Math.min(i, end - 1)][1] / map.h;
    due = Math.max(due, at + TIMES.prints[shape]);
    return due;
  });
  let shown = prints.length;
  return (at: number) => {
    const pen = at * DRAWN[shape];
    const goal = at >= 1 ? prints.length : dues.filter((due) => due <= pen).length;
    for (; shown < goal; shown++) delete prints[shown].dataset.off;
    while (shown > goal) prints[--shown].dataset.off = "";
  };
}
