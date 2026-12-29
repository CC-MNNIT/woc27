// How the owl brings a letter: when it does what, where it flies, and what a click means while it is in the air.
// All times are ms after the click. lib/post/courier.ts flies it, and lib/post/letters.ts opens the letter.

/** The first letter of a visit. The owl takes it out of the wall, drops it on the desk, and it can be read; the owl is gone later. */
export const BRING = { grab: 180, drop: 455, read: 690, gone: 1700 };
/** Every other letter lies open at once: the words can be read after `LETTER`, on a paper that is open after `OPENED`. */
export const LETTER = 200;
export const OPENED = 170;
/** The owl that brought it flies up from behind it, and out into the night. */
export const LEAVE = 1250;

/** The painted poses, in the order of art/owlery/flight.js: eight of a wingbeat, gliding, and reaching for the letter. */
export const POSES = 10;
export const BEAT = 8;
export const GLIDE = 8;
export const REACH = 9;

export type Flight = "bringing" | "leaving" | null;

/**
 * What the owl does when a question is pressed: "bring" the letter, "leave" after it has just put it down, "keep" flying out,
 * or "vanish" with the letter that nobody waits for any more. The letter itself never waits.
 */
export function onPress({ first, flight }: { first: boolean; flight: Flight }): "bring" | "leave" | "keep" | "vanish" {
  if (flight === "bringing") return "vanish";
  if (flight === "leaving") return "keep";
  return first ? "bring" : "leave";
}

export type Point = [number, number];

/** A place on the smooth line through `stops`, `t` from 0 to 1. */
export function along(stops: Point[], t: number): Point {
  const last = stops.length - 1;
  const far = Math.min(Math.max(t, 0), 1) * last;
  const k = Math.min(last - 1, Math.floor(far));
  const u = far - k;
  const [b, c] = [stops[k], stops[k + 1]];
  // beyond the ends the line goes on as it came
  const a = stops[k - 1] ?? [2 * b[0] - c[0], 2 * b[1] - c[1]];
  const d = stops[k + 2] ?? [2 * c[0] - b[0], 2 * c[1] - b[1]];
  const on = (i: 0 | 1) => 0.5 * (2 * b[i] + (c[i] - a[i]) * u + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * u * u + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * u ** 3);
  return [on(0), on(1)];
}

/** A wingbeat for `length` ms with `each` ms for a pose, as `at` (0 to 1) and pose. It begins with pose `from`. */
export function beat(length: number, each: number, from = 0): { at: number; pose: number }[] {
  const n = Math.max(1, Math.round(length / each));
  return Array.from({ length: n + 1 }, (_, k) => ({ at: k / n, pose: (from + k) % BEAT }));
}
