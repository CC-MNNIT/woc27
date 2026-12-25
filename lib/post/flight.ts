// How the owl flies in and how a letter falls, as poses at a moment. Nothing here touches the page: arrival.ts turns the
// poses into animations of transform and opacity, which the browser runs by itself.

type Point = { t: number; x: number; y: number; s: number };
export type Route = { length: number; path: Point[]; drops: [number, number] };

// Where the owl's feet are, seen from its perch: x in lengths of the run from the left edge to the perch, y in owl widths,
// s its size. `drops` is when it lets go of the first letter of each pile.
export const WIDE: Route = {
  length: 1600,
  drops: [0.3, 0.54],
  path: [
    { t: 0, x: -0.42, y: -1, s: 0.2 },
    { t: 0.18, x: -0.66, y: -0.05, s: 0.5 },
    { t: 0.35, x: -0.8, y: 0.5, s: 0.9 }, // low, so it doesn't cross the heading
    { t: 0.6, x: -0.38, y: 0.46, s: 1.04 },
    { t: 0.81, x: -0.07, y: -0.2, s: 1.04 },
    { t: 0.93, x: 0, y: 0, s: 1 },
    { t: 1, x: 0, y: 0, s: 1 },
  ],
};

export const TALL: Route = {
  length: 1350,
  drops: [0.28, 0.28],
  path: [
    { t: 0, x: -0.5, y: -0.9, s: 0.25 },
    { t: 0.24, x: -0.84, y: -0.15, s: 0.75 },
    { t: 0.5, x: -0.6, y: 0.4, s: 1.05 },
    { t: 0.78, x: -0.1, y: -0.22, s: 1.06 },
    { t: 0.92, x: 0, y: 0, s: 1 },
    { t: 1, x: 0, y: 0, s: 1 },
  ],
};

const TOUCH = 0.93; // the feet are down
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** A smooth curve through the points of the path. */
function along(path: Point[], t: number, key: "x" | "y" | "s") {
  const i = Math.max(0, Math.min(path.length - 2, path.findIndex((p) => p.t > t) - 1));
  if (t >= 1) return path[path.length - 1][key];
  const slope = (k: number) => {
    const [a, b] = [path[Math.max(0, k - 1)], path[Math.min(path.length - 1, k + 1)]];
    return k > path.length - 3 ? 0 : (b[key] - a[key]) / (b.t - a.t);
  };
  const [p, q] = [path[i], path[i + 1]];
  const d = q.t - p.t;
  const u = (t - p.t) / d;
  return (
    p[key] * (2 * u ** 3 - 3 * u ** 2 + 1) +
    slope(i) * d * (u ** 3 - 2 * u ** 2 + u) +
    q[key] * (3 * u ** 2 - 2 * u ** 3) +
    slope(i + 1) * d * (u ** 3 - u ** 2)
  );
}

export function owlAt(route: Route, t: number, run: number, size: number) {
  const x = along(route.path, t, "x") * run;
  const y = along(route.path, t, "y") * size;
  const s = along(route.path, t, "s");
  const speed = (along(route.path, Math.min(1, t + 0.02), "x") - along(route.path, Math.max(0, t - 0.02), "x")) * 25;
  const beat = (t * route.length) / 300; // three wing beats a second
  const glide = 1 - 0.55 * smooth(0.36, 0.5, t) * (1 - smooth(0.6, 0.7, t));
  const flap = Math.sin(beat * Math.PI * 2);
  const flare = smooth(0.8, 0.88, t);
  const fold = smooth(TOUCH - 0.04, 1, t);
  const air = 1 - smooth(TOUCH - 0.06, TOUCH, t);
  return {
    x,
    y: y - Math.cos(beat * Math.PI * 2) * -0.035 * size * glide * air,
    s,
    roll: clamp(speed * 5, -13, 13) * air,
    squat: 1 - 0.07 * Math.sin(clamp((t - TOUCH) / (1 - TOUCH)) * Math.PI),
    arm: lerp(lerp(8 + flap * 30 * glide, 34, flare), -64, fold),
    hand: lerp(lerp(-6 + Math.sin(beat * Math.PI * 2 - 1.2) * 27 * glide, 20, flare), -30, fold),
    spread: lerp(1, 0.45, fold),
    open: 1 - smooth(0.96, 1, t),
    folded: smooth(0.94, 0.98, t),
  };
}

/** A letter let go at (dx, dy) from its place. It swings like a falling leaf, dips below its place by `tuck`, and slides up
    under the letter above. `DIP` is the moment it is lowest. */
export const DIP = 0.68;

export function letterAt(t: number, { dx, dy, tuck, turn, size, sway }: { dx: number; dy: number; tuck: number; turn: number; size: number; sway: number }) {
  const fall = clamp(t / DIP);
  const down = fall ** 1.55;
  const rise = smooth(DIP, 1, t);
  const swing = Math.sin(fall * Math.PI * 1.5) * (1 - fall) * sway * Math.sign(turn);
  return {
    x: dx * (1 - smooth(0, DIP * 0.95, t)) + swing,
    y: t < DIP ? lerp(dy, tuck, down) : tuck * (1 - rise),
    s: lerp(size, 1, 1 - (1 - fall) ** 2),
    turn: turn * Math.cos(fall * Math.PI * 1.15) * (1 - fall * 0.72) * (1 - rise),
    ink: clamp(t / 0.1),
  };
}
