"use client";
import { useEffect, useRef } from "react";
import { SHEET_ROWS } from "@/lib/climb";
import { glide } from "@/lib/scene/glide";
import { CORNER, doorAt, MAN, OVER, POSE_ROWS, POSES, STAY, STILL, walkAt } from "@/lib/team-walk";

/** Where the scene plays. The same as "the walk down the team's stair" in styles/people.css */
const LAPTOP = "(min-width: 60rem) and (min-aspect-ratio: 125/100) and (min-height: 35rem) and (prefers-reduced-motion: no-preference)";
const PHONE = `(prefers-reduced-motion: no-preference) and (not (${LAPTOP}))`;
const PASSES = [44, 112]; // on a phone: how far the door has come up the window when he comes in, and when he is gone
const SHEETS = ["wall", "text", "near", "far", "door", "gleam", "stair", "walker", "rail"];
const OPEN = 76; // degrees
const NOSE = 990; // how far into the picture of the dark the light reaches, and how far down, in units of the wall
const RISE = 1240;

/** Shows one of the poses of a picture that has them in rows. */
const pick = (picture: HTMLElement, pose: number, rows: number) =>
  (picture.style.transform = `translate(${((pose % POSES.across) * -100) / POSES.across}%, ${(Math.floor(pose / POSES.across) * -100) / rows}%)`);

/**
 * The lamplighter on the team's stair, and the dark he takes away. On a laptop this moves the whole scene: it glides after the page, so a
 * notch of a mouse wheel is a movement and not a leap. It rests when nothing moves. What happens when is in lib/team-walk.ts.
 * Someone who comes by the Tab key, or who searches or prints the page, must not end up in the dark.
 */
export default function TeamWalk() {
  const dark = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cover = dark.current!; // React lets go of it a moment before this stops
    const section = cover.closest<HTMLElement>(".team")!;
    const stop = new AbortController();
    const { signal } = stop;
    const light = () => (section.dataset.lit = "");
    const laptop = matchMedia(LAPTOP);
    const one = (name: string) => section.querySelector<HTMLElement>(`.team-${name}`)!;
    const sheets = SHEETS.map(one);
    const [man, poses, leaves, leaf, lamp, spill, night] = ["man", "poses", "leaves", "leaf", "lamp", "spill", "night"].map(one);
    const boxes = [...section.querySelectorAll<HTMLElement>(".team-man-box")];
    const gleam = section.querySelector<HTMLElement>(".team-gleam > img")!;
    const windows = [...section.querySelectorAll<HTMLElement>(".team-windows i")];
    const moving = [...sheets, cover, man, poses, leaves, ...boxes, night, leaf, lamp, spill, gleam, ...windows];

    // How far each sheet goes when the view follows him to the door. It keeps its floor level and grows; the near ones grow more.
    let window = { height: 0, u: 1, edge: 0, ox: 0, oy: 0, door: [0, 0] };
    let ways: { x: number; y: number; grow: number }[] = [];
    const measure = () => {
      const u = Math.min(innerWidth / 1600, innerHeight / 900);
      const [ox, oy] = [(innerWidth - 1600 * u) / 2, (innerHeight - 900 * u) * 0.4];
      window = { height: innerHeight, u, edge: -ox / u, ox, oy, door: [0.64 * innerWidth, 0.85 * innerHeight - 250 * u] };
      ways = sheets.map((sheet) => {
        const style = getComputedStyle(sheet);
        const [grow, from, to] = ["--grow", "--from", "--to"].map((name) => Number(style.getPropertyValue(name)));
        return { grow, x: 0.64 * innerWidth - ox + (to - from * grow) * u, y: 0.85 * innerHeight - oy - 850 * grow * u };
      });
    };

    const stand = ({ x, y, low, size, side, turns }: ReturnType<typeof doorAt>["man"], way: number, unit: number) => {
      const wide = side * size * (turns ? Math.abs(way) : 1);
      man.style.transform = `translate(${x * unit}px, ${(y + low) * unit}px) scale(${wide}, ${size})`;
    };
    // His pose, the door, and what lights up behind it
    const leave = (now: ReturnType<typeof doorAt>) => {
      boxes[0].style.opacity = now.man.climber ? "0" : "1";
      boxes[1].style.opacity = now.man.climber ? "1" : "0";
      if (now.man.climber) pick(leaves, now.man.pose, SHEET_ROWS);
      else pick(poses, now.man.pose, POSE_ROWS);
      leaf.style.transform = `rotateY(${now.door * OPEN}deg)`;
      gleam.style.opacity = String(now.gleam);
      lamp.style.opacity = String(now.lamp);
      spill.style.opacity = String(now.spill);
      windows.forEach((pane, i) => (pane.style.opacity = String(now.windows[i])));
    };
    const draw = (time: number, way: number) => {
      const now = walkAt(time, window.edge, way < 0);
      const { u, ox, oy, door } = window;
      const { zoom } = now;
      ways.forEach(({ x, y, grow }, i) => {
        // The sheets are laid out as large as they are when he stands at the door, so they are sharp there too. Then all of them grow around it.
        const [left, top] = [(door[0] - ox) * (1 - zoom) + x * now.view * zoom, (door[1] - oy) * (1 - zoom) + y * now.view * zoom];
        sheets[i].style.transform = `translate(${left}px, ${top}px) scale(${((1 + (grow - 1) * now.view) / grow) * zoom})`;
      });
      stand(now.man, way, ways[SHEETS.indexOf("walker")].grow * u);
      leave(now);
      night.style.opacity = String(now.night * (1 - now.gone));
      section.toggleAttribute("data-gone", now.gone > 0);
      section.toggleAttribute("data-clear", now.dark.opacity === 0);
      cover.style.transform = `translate(${(now.dark.x - NOSE) * u}px, ${(now.dark.x * 0.56 - RISE) * u}px) scale(4)`;
      cover.style.opacity = String(now.dark.opacity);
    };

    const clear = () => {
      moving.forEach((part) => (part.style.transform = part.style.opacity = ""));
      section.removeAttribute("data-gone");
      section.removeAttribute("data-clear");
    };
    // The light in the street waits unseen until the door is open. By then it must be there, and ready to be shown.
    const ready = (part: HTMLElement) =>
      part.querySelectorAll("img").forEach((picture) => {
        picture.loading = "eager";
        picture.decode().catch(() => {});
      });

    const rest = glide(section, {
      media: laptop,
      margin: "100%",
      measure,
      goal: () => (-section.getBoundingClientRect().top / window.height) * 100,
      draw,
      clear,
      near: () => laptop.matches && ready(section),
    });
    const end = section.querySelector<HTMLElement>(".team-end")!;
    let unit = 1;
    const restDoor = glide(end, {
      media: matchMedia(PHONE),
      margin: "50%",
      measure: () => (unit = Math.min(innerWidth / 560, innerHeight / 560, 1.5)),
      goal: () => Math.min(100, Math.max(0, (100 - (end.getBoundingClientRect().top / innerHeight) * 100 - PASSES[0]) / (PASSES[1] - PASSES[0]) * 100)),
      draw: (time, way) => {
        const now = doorAt(time, way < 0);
        stand({ ...now.man, x: now.man.x - CORNER[0], y: now.man.y - CORNER[1] }, way, unit);
        leave(now);
      },
      clear,
      near: () => ready(end),
    });

    const enter = (event: FocusEvent) => {
      const target = event.target as Element;
      if (!target.matches(".portrait-hook:focus-visible") || !laptop.matches) return;
      const at = (-section.getBoundingClientRect().top / innerHeight) * 100;
      if (at < STILL[0] || at > STILL[1]) section.scrollIntoView({ behavior: "instant" });
    };
    section.addEventListener("focusin", enter, { signal });
    // The street already lies under the wall before it is seen: who gets there with the Tab key goes to where it is finished.
    const street = section.nextElementSibling;
    street?.addEventListener(
      "focusin",
      () => {
        if (laptop.matches && (-section.getBoundingClientRect().top / innerHeight) * 100 < STAY - OVER / 2) street.scrollIntoView({ behavior: "instant" });
      },
      { signal },
    );
    addEventListener("beforeprint", light, { signal });
    // Before the page is searched, so the names are found in the light
    addEventListener("keydown", (event) => (event.key === "F3" || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f")) && light(), { signal });
    return () => {
      stop.abort();
      rest();
      restDoor();
    };
  }, []);

  return (
    <>
      <div ref={dark} className="team-dark" aria-hidden="true" />
      <div className="team-night" aria-hidden="true" />
    </>
  );
}

/** The lamplighter himself. On a phone he is only seen by the door. */
export function TeamMan() {
  const picture = (name: string, className: string) => (
    <picture>
      <source media={LAPTOP} srcSet={`/art/${name}.webp`} />
      {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
      <img className={className} src={`/art/${name}-small.webp`} alt="" loading="lazy" decoding="async" />
    </picture>
  );
  return (
    <div className="team-walker" aria-hidden="true">
      <div className="team-man" style={{ "--size": MAN.size } as React.CSSProperties}>
        <div className="team-man-light" />
        <div className="team-man-box">
          {picture("people-walker", "team-poses")}
        </div>
        <div className="team-man-box team-man-leaves">
          {picture("people-climber", "team-leaves")}
        </div>
      </div>
    </div>
  );
}
