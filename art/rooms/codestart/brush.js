// The castle's brushes, with the light coming from wherever the room needs it.

import { bounds, mix, pen, puddle, rgba, trace } from "../../castle/tools.js";

const COOL = ["#2b3a5c", "#4b4a68", "#3f5258", "#171d33", "#6c7a92"];
const WARM = ["#7d5b4a", "#8a6a55", "#6a4a48", "#59473f"];
export const NIGHT = "#0d101c";

/** Runs `draw` with both canvases cut to a shape. */
export function inside(L, pts, draw) {
  for (const c of [L.C, L.I]) {
    c.save();
    trace(c, pts);
    c.clip();
  }
  draw();
  L.C.restore();
  L.I.restore();
}

/** A straight run of colour from one point to another: [[where 0..1, colour, strength], ...]. */
export function run(L, pts, from, to, stops) {
  const g = L.C.createLinearGradient(...from, ...to);
  for (const [k, col, a] of stops) g.addColorStop(k, rgba(col, a));
  L.C.fillStyle = g;
  trace(L.C, pts);
  L.C.fill();
}

/** Soft light or shade in a round pool, kept inside what is already painted. */
export function pool(L, x, y, rx, ry, col, a, { mode = "source-atop", turn = 0 } = {}) {
  const { C } = L;
  C.save();
  C.globalCompositeOperation = mode;
  C.translate(x, y);
  C.rotate(turn);
  C.scale(rx, ry);
  const g = C.createRadialGradient(0, 0, 0, 0, 0, 1);
  for (const [k, v] of [[0, 1], [0.35, 0.66], [0.65, 0.26], [1, 0]]) g.addColorStop(k, rgba(col, a * v));
  C.fillStyle = g;
  C.fillRect(-1, -1, 2, 2);
  C.restore();
}

/**
 * One wetted shape. `light` is [from, to, colour, strength]: it is lit at `from` and falls into shadow at `to`.
 * It covers the lines under it, like the castle's wash.
 */
export function paint(L, pts, base, { blots = 6, warm = 0.4, size = 0.8, strength = 1, light, dark = 0.5, runs = 1 } = {}) {
  const { C, R } = L;
  const [x0, y0, x1, y1] = bounds(pts);
  L.I.fillStyle = "#000";
  trace(L.I, pts);
  L.I.fill();
  C.fillStyle = base;
  trace(C, pts);
  C.fill();
  inside(L, pts, () => {
    const s = Math.max(9, Math.min(x1 - x0, y1 - y0) * size);
    for (let i = 0; i < blots; i++) {
      const c = mix(base, R.pick(R() < warm ? WARM : COOL), 0.5);
      const r = s * R.r(0.35, 1);
      puddle(L, R.r(x0, x1), R.r(y0, y1), r * R.r(0.8, 1.6), r * R.r(0.7, 1.5), c, R.r(0.14, 0.4) * strength, 6);
    }
    if (light) run(L, pts, light[0], light[1], [[0, light[2], light[3]], [0.4, light[2], light[3] * 0.3], [0.55, NIGHT, dark * 0.15], [1, NIGHT, dark]]);
    for (let i = 0, n = Math.min(26, (x1 - x0) / 9) * runs; i < n; i++) {
      const x = R.r(x0, x1);
      const y = R.r(y0, y1);
      C.strokeStyle = rgba(R() < 0.4 ? "#a49c97" : NIGHT, R.r(0.03, 0.12));
      C.lineWidth = R.r(1, 5);
      C.beginPath();
      C.moveTo(x, y);
      C.lineTo(x + R.r(-2, 2), y + R.r(12, 60));
      C.stroke();
    }
  });
}

/** Slanting pen strokes that shade a shape. `ang` is their slope, in radians. */
export function shade(L, pts, { gap = 6, a = 0.4, ang = 0.9, keep = 0.85, w = 1 } = {}) {
  const { I, R } = L;
  const [x0, y0, x1, y1] = bounds(pts);
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  const far = Math.hypot(x1 - x0, y1 - y0) / 2 + 4;
  const c = Math.cos(ang);
  const s = Math.sin(ang);
  I.save();
  trace(I, pts);
  I.clip();
  for (let k = -far; k < far; k += gap * R.r(0.6, 1.5)) {
    if (R() > keep) continue;
    const p = R.r(-far, -far * 0.3);
    const q = R.r(far * 0.3, far);
    I.strokeStyle = `rgba(255,255,255,${a * R.r(0.4, 1)})`;
    I.lineWidth = R.r(0.6, 1.3) * w;
    I.beginPath();
    I.moveTo(mx - s * k + c * p, my + c * k + s * p);
    I.quadraticCurveTo(mx - s * k + R.r(-2, 2), my + c * k + R.r(-2, 2), mx - s * k + c * q, my + c * k + s * q);
    I.stroke();
  }
  I.restore();
}

export const outline = (L, pts, w = 2, o = {}) => pen(L, [...pts, pts[0]], w, o);
