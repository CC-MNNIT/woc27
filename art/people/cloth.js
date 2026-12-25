// The heavy cloth over the speaker's painting. The same page as the great frame in frames.js, so the two lie exactly
// on each other. It hangs from the crest and the two top corners, and leaves the foot of the frame showing.

import { hatch, layer, mix, pen, puddle, quad, rng, trace, wash } from "../castle/tools.js";
import { paintLayer } from "../castle/watercolour.js";
import { GREAT, lift } from "./frames.js";

const CLOTH = "#702e30";
const LIGHT = "#b05c4c";
const DEEP = "#1f0d16";
const GILT = "#a5854f";
const FOLDS = 13;

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** The top edge: it is held up at three points and sags between them. */
const HELD = [[92, 176], [448, 104], [806, 158]];
const [LEFT, RIGHT] = [74, 828];
function top(x) {
  if (x <= HELD[0][0]) return HELD[0][1] + (HELD[0][0] - x) * 1.5;
  if (x >= HELD[2][0]) return HELD[2][1] + (x - HELD[2][0]) * 1.5;
  const [a, b] = x < HELD[1][0] ? [HELD[0], HELD[1]] : [HELD[1], HELD[2]];
  const t = (x - a[0]) / (b[0] - a[0]);
  return a[1] + (b[1] - a[1]) * t + 128 * t * (1 - t);
}

export function paintCloth(scale) {
  const L = layer(Math.max(1.4, scale), 211);
  const { C, I, R } = L;
  // where every fold starts at the top and ends at the hem
  const folds = Array.from({ length: FOLDS + 1 }, (_, i) => {
    const end = i === 0 || i === FOLDS;
    const foot = LEFT + ((RIGHT - LEFT) * i) / FOLDS + (end ? 0 : R.r(-13, 13));
    const near = HELD.reduce((a, b) => (Math.abs(b[0] - foot) < Math.abs(a[0] - foot) ? b : a))[0];
    const head = end ? (i ? RIGHT - 10 : LEFT + 10) : foot + (near - foot) * 0.42;
    return { head, foot, sway: R.r(-9, 9), hem: 948 - 26 * (i / FOLDS) + R.r(-8, 8) };
  });
  const N = 40;
  /** A point on the cloth: `u` counts folds from the left, `v` runs from the top edge to the hem. */
  const at = (u, v) => {
    const i = Math.min(FOLDS - 1, Math.floor(u));
    const t = u - i;
    const [a, b] = [folds[i], folds[i + 1]];
    const head = a.head + (b.head - a.head) * t;
    const foot = a.foot + (b.foot - a.foot) * t;
    const x = head + (foot - head) * smooth(0, 1, v ** 0.8) + (a.sway * (1 - t) + b.sway * t) * Math.sin(v * 5.2);
    const y0 = top(head);
    const y1 = a.hem + (b.hem - a.hem) * t + 20 * Math.sin(t * Math.PI);
    return [x, y0 + (y1 - y0) * v];
  };
  const line = (u, from = 0, to = 1, n = N) => Array.from({ length: n + 1 }, (_, k) => at(u, from + ((to - from) * k) / n));
  const across = (v, from = 0, to = FOLDS) => Array.from({ length: 121 }, (_, k) => at(from + ((to - from) * k) / 120, v));
  const whole = [...across(0), ...line(FOLDS - 1e-6), ...across(1).reverse(), ...line(0).reverse()];

  wash(L, whole, CLOTH, { blots: 30, lit: 0, dark: 0.1, warm: 0.5, size: 0.3, pale: false });
  for (const c of [C, I]) {
    c.save();
    trace(c, whole);
    c.clip();
  }
  // each fold is round: bright where it comes forward, dark where it goes in
  for (let i = 0; i < FOLDS; i++) {
    const deep = R.r(0.7, 1);
    const peak = R.r(0.34, 0.46);
    const parts = 12;
    for (let k = 0; k < parts; k++) {
      const t = (k + 0.5) / parts;
      const round = t < peak ? smooth(0, peak, t) : 1 - smooth(peak, 0.98, t);
      const a = line(i + k / parts, 0, 1, 24);
      const b = line(i + (k + 1.25) / parts, 0, 1, 24).reverse();
      C.fillStyle = round > 0.55 ? mix(CLOTH, LIGHT, (round - 0.55) * 1.7 * deep) : mix(CLOTH, DEEP, (0.55 - round) * 1.55 * deep);
      C.globalAlpha = 0.8;
      trace(C, [...a, ...b]);
      C.fill();
    }
    C.globalAlpha = 1;
    for (let k = 0; k < 7; k++) {
      const [x, y] = at(i + R.r(0.15, 0.75), R());
      puddle(L, x, y, R.r(8, 24), R.r(40, 120), R.pick([LIGHT, "#8d3a3a", "#4c1c28", "#5a2440", "#a04a3e"]), R.r(0.14, 0.32), 6);
    }
  }
  // it is stretched between the three points: long soft swags, lit on their upper side
  for (const [a, b, dir] of [[HELD[1], HELD[0], -1], [HELD[1], HELD[2], 1]]) {
    for (let k = 0; k < 5; k++) {
      const sag = 74 + k * 62 + R.r(-8, 8);
      const from = [a[0] + dir * (6 + k * 3), a[1] + 12 + k * 15];
      const to = [b[0] - dir * (16 + k * 5), b[1] + 14 + k * 22];
      const mid = [(from[0] + to[0]) / 2 + dir * 12, (from[1] + to[1]) / 2 + sag];
      const upper = quad(from, mid, to, 26);
      const lower = quad(to, [mid[0], mid[1] + 34 + k * 5], from, 26);
      C.fillStyle = "rgba(31,13,22,.34)";
      trace(C, [...upper, ...lower]);
      C.fill();
      const above = quad(to, [mid[0], mid[1] - 26 - k * 3], from, 26);
      C.fillStyle = "rgba(198,116,92,.2)";
      trace(C, [...upper, ...above]);
      C.fill();
      pen(L, upper.slice(k > 2 ? 3 : 0, k > 2 ? 21 : 26), 1.7 - k * 0.16, { passes: 1, wob: 1.2, a: 0.85 - k * 0.09 });
    }
  }
  // something square is under it: the frame's inner edge shows faintly
  for (const [p, q] of [[[212, 296], [686, 284]], [[212, 300], [206, 880]], [[690, 290], [694, 872]]]) {
    C.strokeStyle = "rgba(210,130,104,.15)";
    C.lineWidth = 15;
    C.beginPath();
    C.moveTo(...p);
    C.lineTo(...q);
    C.stroke();
    C.strokeStyle = "rgba(24,10,18,.2)";
    C.lineWidth = 12;
    C.beginPath();
    C.moveTo(p[0] + 13, p[1] + 14);
    C.lineTo(q[0] + 13, q[1] + 14);
    C.stroke();
  }
  // light from the left and from the lantern, shade at the far sides
  let g = C.createLinearGradient(LEFT, 0, RIGHT, 0);
  for (const [t, c] of [[0, "rgba(20,9,18,.5)"], [0.12, "rgba(20,9,18,0)"], [0.8, "rgba(20,9,18,.06)"], [1, "rgba(20,9,18,.5)"]]) g.addColorStop(t, c);
  C.fillStyle = g;
  C.fillRect(0, 0, 900, 1080);
  g = C.createLinearGradient(0, 150, 0, 960);
  for (const [t, c] of [[0, "rgba(235,160,110,.16)"], [0.35, "rgba(20,9,18,0)"], [1, "rgba(20,9,18,.4)"]]) g.addColorStop(t, c);
  C.fillStyle = g;
  C.fillRect(0, 0, 900, 1080);
  // creases
  for (let i = 1; i < FOLDS; i++) {
    pen(L, line(i, R.r(0, 0.07), 1), 2.1, { wob: 1.1, gap: 0.02 });
    pen(L, line(i + R.r(0.1, 0.2), R.r(0.3, 0.6), 1), 1.1, { passes: 1, a: 0.7, wob: 1, gap: 0.06 });
    if (R() < 0.7) pen(L, line(i - R.r(0.14, 0.26), R.r(0.05, 0.3), R.r(0.5, 0.8)), 1, { passes: 1, a: 0.6, wob: 1.1, gap: 0.08 });
    const shade = [...line(i - 0.3, 0.3, 1, 16), ...line(i, 0.3, 1, 16).reverse()];
    hatch(L, shade, 0.05, 11, 0.36, 0.5);
  }
  // a braid of dull gilt above the hem
  const braid = [...across(0.945), ...across(0.975).reverse()];
  C.fillStyle = GILT;
  trace(C, braid);
  C.fill();
  for (let i = 0; i < FOLDS; i++) {
    C.fillStyle = "rgba(24,10,18,.5)";
    trace(C, [at(i + 0.66, 0.945), at(i + 1 - 1e-6, 0.945), at(i + 1 - 1e-6, 0.975), at(i + 0.66, 0.975)]);
    C.fill();
  }
  pen(L, across(0.945), 1.5, { wob: 0.6 });
  pen(L, across(0.975), 1.5, { wob: 0.6 });
  for (let k = 0; k < 120; k++) {
    const u = (k / 120) * FOLDS;
    pen(L, [at(u, 0.947), at(Math.min(FOLDS - 1e-6, u + 0.06), 0.973)], 1, { passes: 1, wob: 0.2, gap: 0 });
  }
  for (const c of [C, I]) c.restore();
  // its fringe
  L.R = rng(77);
  for (let k = 0; k < 190; k++) {
    const [x, y] = at((k / 190) * FOLDS + 0.02, 0.996);
    const n = L.R.r(15, 24);
    C.strokeStyle = mix(GILT, L.R.pick(["#5c4530", "#d0b47c", "#3a2a26"]), L.R.r(0.1, 0.6));
    C.lineWidth = 2.6;
    C.beginPath();
    C.moveTo(x, y);
    C.lineTo(x + L.R.r(-2, 2), y + n);
    C.stroke();
    if (k % 2) pen(L, [[x + 1, y], [x + L.R.r(-1, 3), y + n]], 1, { passes: 1, wob: 0.2, gap: 0 });
  }
  pen(L, across(1), 1.9, { wob: 0.6 });
  pen(L, across(0), 2.4, { wob: 0.7 });
  pen(L, line(0), 2.3, { wob: 0.9 });
  pen(L, line(FOLDS - 1e-6), 2.3, { wob: 0.9 });
  return lift(paintLayer(L, scale, { edge: 1.05, loose: 0.6 }, { view: [0, 0, GREAT.w, GREAT.h], grain: 0.75 }), scale, 20, 14);
}
