// The owl that brings the letters to the desk. What it does when: delivery.ts. It is painted in art/owlery/flight.js.

import { along, beat, BRING, GLIDE, LEAVE, onPress, POSES, REACH, type Flight, type Point } from "./delivery.ts";

const FRAME = 34; // ms between two points of its way
const NIGHT: Point[] = [[1374, 456], [1398, 376], [1406, 318]]; // through the arch and past the moon, in units of the painting

type Leg = { from: number; to: number; way: Point[]; size: [number, number]; ease: (t: number) => number };

const soft = (t: number) => t * t * (3 - 2 * t);
const late = (t: number) => 1 - (1 - t) ** 1.7; // fast at first
const early = (t: number) => t ** 1.35;

export function courier(room: HTMLElement) {
  const [owl, look, strip, post, feather] = [".courier", ".courier-look", ".courier .flying img", ".courier-post", ".falling"].map((name) => room.querySelector<HTMLElement>(name)!);
  const wax = Array.from(room.querySelectorAll<HTMLElement>(".wax, .wax i"));
  let flight: Flight = null;
  let moves: Animation[] = [];
  let falling: Animation | null = null;

  function stop() {
    for (const move of moves) move.cancel();
    moves = [];
    flight = null;
    owl.removeAttribute("data-flies");
  }

  /** The way as keyframes: where it is, how it lies in the air, and how large it is seen. */
  function way(legs: Leg[], length: number, unit: number): Keyframe[] {
    const frames: Keyframe[] = [];
    for (const { from, to, way: stops, size, ease } of legs) {
      const n = Math.max(2, Math.round((to - from) / FRAME));
      for (let k = frames.length ? 1 : 0; k <= n; k++) {
        const t = ease(k / n);
        const [x, y] = along(stops, t);
        const [a, b] = [along(stops, Math.max(0, t - 0.04)), along(stops, Math.min(1, t + 0.04))];
        const tilt = Math.atan2(b[1] - a[1], Math.abs(b[0] - a[0]) + 60) * 0.6;
        const s = size[0] + (size[1] - size[0]) * t;
        frames.push({ offset: (from + ((to - from) * k) / n) / length, transform: `translate(${x * unit}px, ${y * unit}px) rotate(${tilt}rad) scale(${s})` });
      }
    }
    return frames;
  }

  const poses = (list: { at: number; pose: number }[], length: number) =>
    moves.push(strip.animate(list.map(({ at, pose }) => ({ offset: at / length, transform: `translateX(${(-100 / POSES) * pose}%)`, easing: "step-end" })), { duration: length, fill: "both" }));

  const beats = (from: number, to: number, each: number, first: number) => beat(to - from, each, first).slice(0, -1).map(({ at, pose }) => ({ at: from + at * (to - from), pose }));

  function start(kind: Flight, frames: Keyframe[], length: number) {
    flight = kind;
    owl.setAttribute("data-flies", "");
    const main = owl.animate(frames, { duration: length, fill: "both" });
    moves.push(main);
    main.finished.then(stop, () => {});
  }

  /** `hole`: where the letter lies in the wall. `letter`: where it will lie. Both as they are on the screen. */
  function bring(hole: DOMRect, letter: DOMRect) {
    const { unit, at } = measure();
    const [hx, hy] = at(hole.left + hole.width * 0.5, hole.top + hole.height * 0.55);
    const [dx, dy] = at(letter.left + letter.width * 0.53, letter.top);
    const { grab, drop, gone } = BRING;
    const claws: Point = [hx - 8, hy - 40];
    const over: Point = [dx - 20, dy + 2]; // right of the big owl
    start(
      "bringing",
      way(
        [
          { from: 0, to: grab, way: [[-210, hy - 330], [-60, hy - 170], claws], size: [0.86, 0.72], ease: late },
          { from: grab, to: drop, way: [claws, [hx + 190, hy + 34], [(hx + dx) / 2 + 60, (hy + dy) / 2 + 40], over], size: [0.72, 0.74], ease: soft },
          { from: drop, to: gone, way: [over, [dx + 6, dy - 36], ...NIGHT], size: [0.74, 0.07], ease: early },
        ],
        gone,
        unit,
      ),
      gone,
    );
    poses([{ at: 0, pose: GLIDE }, { at: grab * 0.5, pose: REACH }, ...beats(grab + 30, drop - 70, 42, 3), { at: drop - 70, pose: REACH }, ...beats(drop + 40, gone, 58, 1), { at: gone, pose: GLIDE }], gone);
    moves.push(
      look.animate([{ opacity: 0 }, { opacity: 1, offset: 0.03 }, { opacity: 1, offset: 0.93 }, { opacity: 0 }], { duration: gone, fill: "both" }),
      post.animate(
        [
          { opacity: 0, transform: "none", easing: "step-end" },
          { opacity: 1, transform: "rotate(4deg)", offset: grab / (drop + 90) },
          { opacity: 1, transform: "rotate(-3deg)", offset: drop / (drop + 90) },
          { opacity: 0, transform: "rotate(-3deg)" },
        ],
        { duration: drop + 90, fill: "both" },
      ),
    );
    // the letter is let go, and its seal flies apart
    const [seal, ...halves] = wax;
    seal.style.transform = `translate(${(dx - 20) * unit}px, ${(dy + 66) * unit}px)`;
    halves.forEach((half, i) => {
      const side = i ? 1 : -1;
      moves.push(
        half.animate(
          [
            { opacity: 1, transform: "none" },
            { opacity: 1, transform: `translate(${side * 46 * unit}px, ${-30 * unit}px) rotate(${side * 60}deg)`, offset: 0.45, easing: "ease-in" },
            { opacity: 0, transform: `translate(${side * 88 * unit}px, ${26 * unit}px) rotate(${side * 150}deg)` },
          ],
          { duration: BRING.read - drop - 30, delay: drop + 30 },
        ),
      );
    });
    lose(unit, 900);
  }

  /** It has put the letter down already: it comes up from behind it, and is gone. */
  function leave(letter: DOMRect) {
    const { unit, at } = measure();
    const [x, y] = at(letter.left + letter.width * 0.56, letter.top);
    start("leaving", way([{ from: 0, to: LEAVE, way: [[x - 50, y + 96], [x - 10, y - 20], ...NIGHT], size: [0.74, 0.07], ease: early }], LEAVE, unit), LEAVE);
    poses([...beats(0, LEAVE, 56, 4), { at: LEAVE, pose: GLIDE }], LEAVE);
    moves.push(look.animate([{ opacity: 1 }, { opacity: 1, offset: 0.9 }, { opacity: 0 }], { duration: LEAVE, fill: "both" }));
    lose(unit, 420);
  }

  /** One feather, from the top of the desk down to the sill beside it. */
  function lose(unit: number, delay: number) {
    if (falling?.playState === "running") return;
    const at = ([x, y]: Point, turn: number) => `translate(${x * unit}px, ${y * unit}px) rotate(${turn}deg)`;
    falling = feather.animate(
      [
        { transform: at([905, 470], -30), opacity: 0, easing: "ease-in-out" },
        { transform: at([848, 560], 22), opacity: 1, offset: 0.18, easing: "ease-in-out" },
        { transform: at([890, 668], -20), opacity: 1, offset: 0.38, easing: "ease-in-out" },
        { transform: at([816, 780], 24), opacity: 1, offset: 0.58, easing: "ease-in-out" },
        { transform: at([850, 890], -12), opacity: 1, offset: 0.76, easing: "ease-in-out" },
        { transform: at([780, 984], 5), opacity: 1, offset: 0.92 },
        { transform: at([780, 984], 5), opacity: 0 },
      ],
      { duration: 5200, delay },
    );
  }

  function measure() {
    const box = room.getBoundingClientRect();
    const unit = box.width / 1920;
    return { unit, at: (x: number, y: number): Point => [(x - box.left) / unit, (y - box.top) / unit] };
  }

  /** Somebody wants another letter while it still has this one. */
  function vanish() {
    if (flight !== "bringing") return;
    const [here, seen] = [getComputedStyle(owl).transform, getComputedStyle(look).opacity];
    stop();
    owl.setAttribute("data-flies", "");
    moves = [owl.animate([{ transform: here }, { transform: here }], { duration: 110 }), look.animate([{ opacity: seen }, { opacity: 0 }], { duration: 110 })];
    moves[0].finished.then(stop, () => {});
    flight = "leaving";
  }

  return {
    press: (first: boolean) => onPress({ first, flight }),
    bring,
    leave,
    vanish,
    stop() {
      stop();
      falling?.cancel();
    },
  };
}
