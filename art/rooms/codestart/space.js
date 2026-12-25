// The hall as a real space, so everything in it agrees about perspective.
// u runs along the hall, away from us and to the left. v runs across it, towards the window wall. h is up. In metres.

import { canvas, H, rng, W } from "../../castle/tools.js";

/** What every layer covers: a little more than the page, because the layers shift. */
export const VIEW = [-40, -30, 2000, 1140];
/** The castle's brushes think a layer is 1920 x 1080, so the view is drawn at this size inside one. */
export const FIT = H / VIEW[3];

const TURN = (53 * Math.PI) / 180;
const LENS = 1190;
const EYE = 2.25;
const MIDDLE = [1150, 505];
const cos = Math.cos(TURN);
const sin = Math.sin(TURN);

export const depth = (u, v) => v * cos + u * sin;

/** Nothing in this castle is straight: a slow bend that all lines share, so neighbours still meet. */
const bend = ([x, y]) => [
  x + 3.5 * Math.sin(y * 0.007 + x * 0.003) + 1.2 * Math.sin(y * 0.021 + 2),
  y + 3.5 * Math.sin(x * 0.006 + 1) + 1.4 * Math.sin(x * 0.017 + y * 0.005),
];

export function at(u, v, h) {
  const z = Math.max(0.35, depth(u, v));
  return bend([MIDDLE[0] + (LENS * (v * sin - u * cos)) / z, MIDDLE[1] - (LENS * (h - EYE)) / z]);
}

/** Page units per metre at this place. */
export const size = (u, v) => LENS / Math.max(0.35, depth(u, v));

/** The straight line between two places, in enough steps to follow the bend. */
export const line = (a, b, n = 8) =>
  Array.from({ length: n + 1 }, (_, i) => at(...a.map((p, k) => p + ((b[k] - p) * i) / n)));

/** A flat shape from its corners in space. */
export const face = (corners, n = 6) => corners.flatMap((c, i) => line(c, corners[(i + 1) % corners.length], n).slice(0, -1));

export function layer(scale, seed) {
  const color = canvas(W * scale, H * scale);
  const ink = canvas(W * scale, H * scale);
  const C = color.getContext("2d");
  const I = ink.getContext("2d", { alpha: false });
  I.fillStyle = "#000";
  I.fillRect(0, 0, ink.width, ink.height);
  for (const c of [C, I]) {
    c.scale(scale * FIT, scale * FIT);
    c.translate(-VIEW[0], -VIEW[1]);
    c.lineCap = c.lineJoin = "round";
  }
  return { color, ink, C, I, R: rng(seed), at: (x, y) => [x, y, 1] };
}
