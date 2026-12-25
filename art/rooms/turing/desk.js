// The desk in front: one large old book on a slope, a candle beside it, ink, and the end of the machine's tape.

import { hatch, pen, puddle, quad, TAU, trace } from "../../castle/tools.js";
import { dab, face, inside, lit, shadow, stroke } from "./brush.js";
import { CANDLE, DESK, shade, SLOPE, to2, VP } from "./space.js";

const WOOD = "#6a4b3a";
const UP = [0, 1, 0];
const FRONT = [0, 0, -1];
const circle = (x, y, rx, ry = rx, n = 32) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos((i / n) * TAU) * rx, y + Math.sin((i / n) * TAU) * ry]);

// ---- the slope and the book, in the slope's own measure ----------------------------------------

const run = [0, SLOPE.h1 - SLOPE.h0, SLOPE.z1 - SLOPE.z0];
const long = Math.hypot(run[1], run[2]);
const UPHILL = run.map((v) => v / long);
const OUT = [0, UPHILL[2], -UPHILL[1]];
const middle = (SLOPE.x0 + SLOPE.x1) / 2;

/** `u` metres right of the fold, `v` from the foot of the slope (0) to its top (1), `w` metres off the board. */
const on = (u, v, w = 0) => [middle + u, SLOPE.h0 + run[1] * v + OUT[1] * w, SLOPE.z0 + run[2] * v + OUT[2] * w];
const at = (u, v, w) => to2(on(u, v, w));
const BOARD = { p: on(0, 0), n: OUT };
const HALF = 0.43;
const LOW = 0.075;
const HIGH = 0.965;

/** How high the open pages stand: down into the fold, up over the shoulder, and away to the edge. */
const swell = (s, side) => {
  const t = Math.abs(s);
  const full = side < 0 ? 0.052 : 0.07;
  return 0.012 + full * Math.pow(Math.sin(Math.min(1, t / 0.3) * Math.PI * 0.5), 0.7) * (1 - 0.62 * Math.pow(Math.max(0, (t - 0.3) / 0.7), 1.5));
};

/** The box around the open book, in page units. Filled in when it is painted. */
export const bookBox = [0, 0, 0, 0];

function page(L, side) {
  const { C, R } = L;
  const N = 26;
  const top = [];
  const foot = [];
  for (let i = 0; i <= N; i++) {
    const s = i / N;
    const u = side * s * (HALF - 0.02);
    top.push(at(u, HIGH - 0.012 + 0.012 * Math.sin(s * 3), swell(s, side)));
    foot.push(at(u, LOW + 0.02 - 0.01 * Math.sin(s * 3), swell(s, side)));
  }
  // the thickness of the pages under the top one, along the foot and the outer edge
  const edge = [];
  for (let i = 0; i <= N; i++) edge.push(at(side * (i / N) * (HALF - 0.012), LOW - 0.012, 0.006));
  const thick = [...foot, at(side * (HALF - 0.012), LOW - 0.012, 0.006), ...edge.slice().reverse()];
  const kf = shade(on(side * 0.2, 0, 0.03), [0, 0.1, -1], { skip: ["slope"] });
  dab(L, thick, lit("#a48c6c", kf));
  const outer = [foot[N], top[N], at(side * (HALF - 0.008), HIGH, 0.004), at(side * (HALF - 0.012), LOW - 0.012, 0.006)];
  dab(L, outer, lit("#8d7658", shade(on(side * HALF, 0.5, 0.02), [side, 0.3, -0.2], { skip: ["slope"] })));
  for (let q = 1; q < 5; q++) {
    const t = q / 5;
    pen(L, foot.map((p, i) => [p[0] + (edge[i][0] - p[0]) * t, p[1] + (edge[i][1] - p[1]) * t]), 0.9, { passes: 1, a: 0.65, wob: 0.5, gap: 0.12 });
  }
  pen(L, [at(side * (HALF - 0.012), LOW - 0.012, 0.006), at(side * (HALF - 0.008), HIGH, 0.004)], 1.3, { passes: 1 });

  // the page itself, strip by strip, so it turns through the light
  const shape = [...foot, ...top.slice().reverse()];
  inside(L, shape, () => {
    for (let i = 0; i < N; i++) {
      const s = (i + 0.5) / N;
      const rise = (swell(s + 0.03, side) - swell(Math.max(0, s - 0.03), side)) / (0.06 * HALF);
      const n = [-side * rise * 0.75, OUT[1], OUT[2]];
      const m = Math.hypot(...n);
      for (let j = 0; j < 6; j++) {
        const v = LOW + ((HIGH - LOW) * (j + 0.5)) / 6;
        const k = shade(on(side * s * HALF, v, 0.06), n.map((q) => q / m), { skip: ["slope"], power: 1.08 });
        const cut = (t) => [foot[i][0] + (top[i][0] - foot[i][0]) * t, foot[i][1] + (top[i][1] - foot[i][1]) * t];
        const cut2 = (t) => [foot[i + 1][0] + (top[i + 1][0] - foot[i + 1][0]) * t, foot[i + 1][1] + (top[i + 1][1] - foot[i + 1][1]) * t];
        C.fillStyle = lit("#c9b48e", k);
        const strip = [cut(j / 6), cut2(j / 6), cut2((j + 1) / 6), cut((j + 1) / 6)];
        const [a, b, c, d] = side > 0 ? strip : [strip[1], strip[0], strip[3], strip[2]];
        trace(C, [[a[0] - 1, a[1] + 1], [b[0] + 1, b[1] + 1], [c[0] + 1, c[1] - 1], [d[0] - 1, d[1] - 1]]);
        C.fill();
      }
    }
    // age: brown at the edges, a few stains
    for (let i = 0; i < 16; i++) {
      const s = R() < 0.6 ? R.r(0.82, 1) : R();
      const [x, y] = at(side * s * HALF, R() < 0.5 ? R.pick([LOW + 0.03, HIGH - 0.04]) : R.r(LOW, HIGH), 0.04);
      puddle(L, x, y, R.r(10, 34), R.r(8, 22), R.pick(["#8a5f3c", "#7a5a48", "#a06f3f"]), R.r(0.08, 0.2), 7);
    }
    const g = C.createLinearGradient(at(0, 0.5, 0)[0], 0, at(side * 0.085, 0.5, 0)[0], 0);
    g.addColorStop(0, "rgba(44,20,16,.78)");
    g.addColorStop(0.4, "rgba(60,30,20,.34)");
    g.addColorStop(1, "rgba(60,30,20,0)");
    C.fillStyle = g;
    C.fillRect(VP[0] - 100, 560, 700, 400);
  });
  // on the page: strokes that are nearly writing
  const spot = (s, v) => {
    const i = Math.min(N - 1, Math.floor(s * N));
    const f = s * N - i;
    const x0 = foot[i][0] + (foot[i + 1][0] - foot[i][0]) * f;
    const y0 = foot[i][1] + (foot[i + 1][1] - foot[i][1]) * f;
    const x1 = top[i][0] + (top[i + 1][0] - top[i][0]) * f;
    const y1 = top[i][1] + (top[i + 1][1] - top[i][1]) * f;
    return [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v];
  };
  const line = (s0, s1, v, w = 1.5, a = 0.62) => {
    let s = s0;
    while (s < s1) {
      const e = Math.min(s1, s + R.r(0.04, 0.13));
      const p = [];
      for (let q = 0; q <= 5; q++) p.push([...spot(s + ((e - s) * q) / 5, v)].map((c, i) => c + (i ? R.r(-1.3, 1.3) : 0)));
      stroke(L, p, "#4a2a1e", w * R.r(0.75, 1.25), a);
      s = e + 0.022;
    }
  };
  const ring = (s, v, r, n = 30) => Array.from({ length: n + 1 }, (_, i) => spot(s + (Math.cos((i / n) * TAU) * r) / 1.02, v + Math.sin((i / n) * TAU) * r * 1.28));
  if (side < 0) {
    // left: a drawing of three wheels that mesh
    for (const [s, v, r] of [[0.6, 0.64, 0.17], [0.38, 0.42, 0.1], [0.73, 0.35, 0.115]]) {
      stroke(L, ring(s, v, r), "#5a2f22", 1.8, 0.75);
      stroke(L, ring(s, v, r * 0.72), "#5a2f22", 1.1, 0.6);
      stroke(L, ring(s, v, r * 0.2, 12), "#5a2f22", 1.4, 0.7);
      const n = Math.round(r * 110);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU;
        const p = (q) => spot(s + (Math.cos(a) * q) / 1.02, v + Math.sin(a) * q * 1.28);
        stroke(L, [p(r), p(r * 1.13)], "#5a2f22", 2.2, 0.65);
        if (i % 4 === 0) stroke(L, [p(r * 0.2), p(r * 0.72)], "#5a2f22", 1.1, 0.55);
      }
    }
    line(0.3, 0.88, 0.9, 2.2, 0.7);
    for (let k = 0; k < 3; k++) line(0.24, k === 2 ? 0.6 : 0.9, 0.19 - k * 0.055);
  } else {
    line(0.3, 0.84, 0.9, 2.4, 0.72);
    // a painted square with a sprig in it, where the first letter would be
    dab(L, [spot(0.17, 0.66), spot(0.33, 0.66), spot(0.33, 0.81), spot(0.17, 0.81)], lit("#7d3a36", [1.25, 1.1, 1]), 0.85);
    const gold = "#d9b98a";
    stroke(L, quad(spot(0.2, 0.68), spot(0.27, 0.72), spot(0.27, 0.8), 8), gold, 1.8, 0.85);
    for (const [s, v, e] of [[0.225, 0.7, 0.2], [0.25, 0.73, 0.215], [0.255, 0.715, 0.3], [0.266, 0.76, 0.31]]) stroke(L, [spot(s, v), spot(e, v + 0.03)], gold, 2.6, 0.8);
    for (let k = 0; k < 12; k++) line(k < 3 ? 0.38 : 0.17, k === 11 ? 0.55 : 0.92, 0.8 - k * 0.058);
  }
  pen(L, foot, 1.9, { wob: 0.6 });
  pen(L, top, 1.6, { wob: 0.6 });
  pen(L, [foot[N], top[N]], 1.9, { wob: 0.6 });
  for (const p of [...edge, ...top]) grow(p);
}

let grown;
const grow = ([x, y]) => {
  grown = grown ? [Math.min(grown[0], x), Math.min(grown[1], y), Math.max(grown[2], x), Math.max(grown[3], y)] : [x, y, x, y];
};

function book(L) {
  grown = null;
  const { x0, x1, z0, z1, h0, h1 } = SLOPE;

  // the slope: a wedge of dark wood standing on the desk
  const flat = [to2([x0 - 0.02, DESK.h, z0 - 0.02]), to2([x1 + 0.02, DESK.h, z0 - 0.02]), to2([x1 + 0.04, DESK.h, z1]), to2([x0 - 0.1, DESK.h, z1])];
  shadow(L, flat, 0.75, 7, -4, 4);
  const board = [at(x0 - middle, 0), at(x1 - middle, 0), at(x1 - middle, 1), at(x0 - middle, 1)];
  const sideL = [to2([x0, DESK.h, z0]), to2([x0, h0, z0]), to2([x0, h1, z1]), to2([x0, DESK.h, z1])];
  face(L, sideL, WOOD, { p: [x0, 0, 0], n: [-1, 0, 0] }, { blots: 2, skip: ["slope"] });
  pen(L, sideL, 1.6);
  face(L, board, WOOD, BOARD, { blots: 6, skip: ["slope"] });
  pen(L, [...board, board[0]], 2, { over: 5 });
  const lip = [to2([x0 - 0.015, DESK.h, z0 - 0.02]), to2([x1 + 0.015, DESK.h, z0 - 0.02]), to2([x1 + 0.015, h0 + 0.03, z0 - 0.02]), to2([x0 - 0.015, h0 + 0.03, z0 - 0.02])];

  // covers: oxblood leather, a little bigger than the pages
  const cover = [];
  const c = (u, v, w) => cover.push(at(u, v, w));
  c(-HALF - 0.018, LOW - 0.05, 0.012);
  c(-0.03, LOW - 0.055, 0.004);
  c(0.03, LOW - 0.055, 0.004);
  c(HALF + 0.018, LOW - 0.05, 0.012);
  c(HALF + 0.022, HIGH + 0.035, 0.012);
  c(0.03, HIGH + 0.04, 0.01);
  c(-0.03, HIGH + 0.04, 0.01);
  c(-HALF - 0.02, HIGH + 0.03, 0.012);
  shadow(L, cover, 0.7, 7, -7, 5);
  face(L, cover, "#6b3433", BOARD, { blots: 5, skip: ["slope"] });
  pen(L, [...cover, cover[0]], 2.4, { over: 3, wob: 0.6 });
  cover.forEach(grow);
  page(L, -1);
  page(L, 1);
  // brass on the corners of the cover
  for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) {
    const cu = u * (HALF + 0.02);
    const cv = v ? HIGH + 0.035 : LOW - 0.05;
    const dv = v ? -0.13 : 0.13;
    const p = [at(cu, cv, 0.016), at(cu - u * 0.075, cv, 0.016), at(cu, cv + dv, 0.016)];
    if (v === 0) {
      dab(L, p, lit("#8f7448", shade(on(cu, cv), OUT, { skip: ["slope"] })));
      pen(L, [...p, p[0]], 1.4, { passes: 1, wob: 0.3 });
    }
  }
  // the ribbon falls out of the fold, over the lip of the slope
  face(L, lip, WOOD, { p: [0, 0, z0 - 0.02], n: FRONT }, { blots: 4 });
  pen(L, [...lip, lip[0]], 1.9, { over: 5 });
  const rib = [...quad(at(0.012, 0.5, 0.012), at(0.02, 0.2, 0.05), at(0.035, LOW - 0.02, 0.05), 10), ...quad(at(0.035, LOW - 0.06, 0.04), [at(0.045, 0, 0.03)[0] + 5, at(0, 0, 0)[1] + 12], [at(0.04, 0, 0)[0] - 2, at(0, 0, 0)[1] + 47], 8)];
  const ribbon = [...rib.map(([x, y], i) => [x - 2 - Math.min(5, i * 0.5), y]), [rib[rib.length - 1][0], rib[rib.length - 1][1] - 6], ...rib.map(([x, y], i) => [x + 2 + Math.min(5, i * 0.5), y]).reverse()];
  dab(L, ribbon, lit("#7a2f30", [1.05, 0.85, 0.75]));
  pen(L, [...ribbon, ribbon[0]], 1.3, { passes: 1, wob: 0.4 });
  bookBox.splice(0, 4, grown[0], grown[1], grown[2] - grown[0], grown[3] - grown[1]);
}

// ---- the candle -------------------------------------------------------------------------------

/** A flame: orange at its rim, pale inside, with a cooler root around the wick. */
export function paintFlame(L) {
  const { C } = L;
  const { x, y, h } = FLAME;
  const drop = (w, tall, up) => [...quad([x, y - up], [x - w * 1.5, y - up - tall * 0.3], [x + 1, y - up - tall], 16), ...quad([x + 1, y - up - tall], [x + w * 1.45, y - up - tall * 0.24], [x, y - up], 16)];
  dab(L, drop(12, h, 0), "#d9812f");
  dab(L, drop(9, h * 0.84, 1), "#f6b64c");
  dab(L, drop(5.5, h * 0.6, 3), "#ffe9b0");
  C.fillStyle = "rgba(96,70,80,.55)";
  C.beginPath();
  C.ellipse(x, y - 3, 3.6, 6, 0, 0, TAU);
  C.fill();
}

/** The flame at rest: its foot and its height, in page units. */
export const FLAME = { x: to2(CANDLE)[0], y: to2(CANDLE)[1] + 17, h: 46 };

function candle(L) {
  const { C, R } = L;
  const [x] = to2(CANDLE);
  const foot = to2([CANDLE[0], DESK.h, CANDLE[2]])[1];
  const top = FLAME.y + 9;
  shadow(L, circle(x, foot + 3, 50, 15), 0.7, 5, 0, 3);
  // a pewter dish with a ring to carry it by
  const k = [0.92, 0.72, 0.56];
  const dish = circle(x, foot - 4, 46, 13);
  stroke(L, circle(x + 54, foot - 6, 12, 8), "#8d6f48", 5);
  for (const e of [-3, 3]) pen(L, circle(x + 54, foot - 6, 12 + e, 8 + e), 1.3, { passes: 1, wob: 0.3 });
  dab(L, circle(x, foot, 44, 13), lit("#4a4038", k));
  pen(L, circle(x, foot, 44, 13), 1.8, { passes: 1, wob: 0.4 });
  inside(L, dish, () => {
    dab(L, dish, lit("#8d7550", k));
    puddle(L, x + 8, foot - 2, 30, 7, "#1c141a", 0.55);
    dab(L, [...circle(x, foot - 4, 46, 13).slice(8, 26)], lit("#e2bd82", k), 0.35);
  });
  pen(L, dish, 1.9, { wob: 0.4 });
  const w = 15;
  const body = [[x - w - 1, foot - 5], [x - w, top + 6], ...quad([x - w, top + 4], [x - w * 0.5, top - 3], [x, top + 3], 4), ...quad([x, top + 3], [x + w * 0.6, top - 2], [x + w, top + 8], 4), [x + w + 1, foot - 5], ...quad([x + w + 1, foot - 5], [x, foot + 3], [x - w - 1, foot - 5], 6)];
  inside(L, body, () => {
    // wax lets the light through near the flame
    const g = C.createLinearGradient(0, top, 0, foot);
    g.addColorStop(0, "#f7d08a");
    g.addColorStop(0.18, "#dba662");
    g.addColorStop(0.5, "#a8805c");
    g.addColorStop(1, "#77604f");
    C.fillStyle = g;
    C.fillRect(x - 30, top - 10, 60, foot - top + 20);
    C.fillStyle = "rgba(38,20,26,.42)";
    C.fillRect(x + 5, top + 20, 20, foot - top);
    for (let i = 0; i < 6; i++) puddle(L, x + R.r(-14, 14), R.r(top + 20, foot), 8, 18, R.pick(["#5a3f3a", "#e0b888"]), 0.2, 6);
  });
  pen(L, body, 1.8, { wob: 0.5 });
  // runs of wax
  for (const [dx, a, b, t] of [[-w, 6, 62, 5], [w - 3, 8, 38, 5], [-3, 6, 30, 4]]) {
    const p = [[x + dx - t, top + a], ...quad([x + dx - t, top + b], [x + dx, top + b + t * 2.4], [x + dx + t, top + b], 6), [x + dx + t, top + a]];
    dab(L, p, dx > 5 ? "#a27a54" : "#d3a368");
    pen(L, p, 1.2, { passes: 1, wob: 0.3 });
  }
  pen(L, [[x, top + 2], [x + 1.5, FLAME.y - 5]], 2.4, { passes: 2, wob: 0.1, gap: 0 });
}

// ---- the desk ---------------------------------------------------------------------------------

/** Paper tape from the machine: a ribbon along `mid`, `w` wide, darker where it turns under. */
function tape(L, mid, across, tone) {
  const { C } = L;
  const n = mid.length - 1;
  for (let i = 0; i < n; i++) {
    const [a, b] = [mid[i], mid[i + 1]];
    const [wa, wb] = [across(i / n), across((i + 1) / n)];
    const q = [[a[0] - wa[0], a[1] - wa[1]], [b[0] - wb[0], b[1] - wb[1]], [b[0] + wb[0], b[1] + wb[1]], [a[0] + wa[0], a[1] + wa[1]]];
    dab(L, q, tone(i / n));
    C.strokeStyle = tone(i / n);
    C.lineWidth = 1.2;
    C.stroke();
  }
  const l = mid.map(([x, y], i) => [x - across(i / n)[0], y - across(i / n)[1]]);
  const r = mid.map(([x, y], i) => [x + across(i / n)[0], y + across(i / n)[1]]);
  pen(L, l, 1.5, { passes: 1, wob: 0.4 });
  pen(L, r, 1.5, { passes: 1, wob: 0.4 });
  // punched holes: a pattern, not a message
  for (let i = 1; i < n; i++) {
    const w = across(i / n);
    for (const s of [-0.5, 0, 0.5]) if (L.R() < 0.55) dab(L, circle(mid[i][0] + w[0] * s, mid[i][1] + w[1] * s, 1.8, 1.6, 8), "#2a1c20", 0.9);
  }
}

export function paintDesk(L) {
  const { R } = L;
  const { h, z0, z1, x0, x1 } = DESK;
  const front = (x, y, z = z0) => to2([x, y, z]);

  // everything under the top is out of the candle's reach
  const under = [front(x0 + 0.05, h - 0.05), front(x1 - 0.05, h - 0.05), front(x1 - 0.08, 0.2), front(x0 + 0.08, 0.2)];
  face(L, under, "#3a2c30", { p: [0, 0, z0 + 0.04], n: FRONT }, { blots: 8, cool: 0.7, wet: 0.45 });
  hatch(L, under, 0, 6, 0.4, 0.3);
  const apron = [front(x0 + 0.03, h - 0.05), front(x1 - 0.03, h - 0.05), front(x1 - 0.03, h - 0.25), front(x0 + 0.03, h - 0.24)];
  face(L, apron, WOOD, { p: [0, 0, z0 + 0.02], n: FRONT }, { blots: 7, cool: 0.9 });
  pen(L, [...apron, apron[0]], 1.9, { over: 6 });
  for (const [a, b] of [[x0 + 0.2, x0 + 0.76], [x1 - 0.76, x1 - 0.2]]) {
    const d = [front(a, h - 0.075), front(b, h - 0.075), front(b, h - 0.225), front(a, h - 0.22)];
    dab(L, d, "#0c0a14", 0.3);
    pen(L, [...d, d[0]], 1.5, { passes: 1, over: 4 });
    const [kx, ky] = front((a + b) / 2, h - 0.145);
    dab(L, circle(kx, ky, 9, 8), "#4a3a30");
    pen(L, circle(kx, ky, 9, 8), 1.7);
  }
  for (const lx of [x0 + 0.09, x1 - 0.09]) {
    const w = 0.05;
    const leg = [];
    const right = [];
    for (const [y, s] of [[h - 0.24, 1.2], [h - 0.32, 1.2], [h - 0.345, 0.7], [h - 0.4, 1.35], [h - 0.55, 1], [h - 0.8, 0.7]]) {
      leg.push(front(lx - w * s, y));
      right.push(front(lx + w * s, y));
    }
    const p = [...leg, ...right.reverse()];
    face(L, p, WOOD, { p: [0, 0, z0], n: FRONT }, { blots: 3, cool: 0.85 });
    pen(L, leg, 1.8);
    pen(L, right, 2);
  }

  // the top: old, thick, and not quite straight
  const top = [front(x0, h), ...[0.25, 0.5, 0.75].map((t) => { const [x, y] = front(x0 + (x1 - x0) * t, h); return [x, y + Math.sin(t * Math.PI) * 4]; }), front(x1, h), to2([x1 - 0.02, h, z1]), to2([x0 + 0.02, h, z1])];
  face(L, top, "#785541", { p: [0, h, 0], n: UP }, {
    skip: ["desk"],
    step: 5,
    blots: 12,
    then: () => {
      for (let i = 1; i < 6; i++) {
        const z = z0 + ((z1 - z0) * i) / 6;
        pen(L, [to2([x0, h, z]), to2([(x0 + x1) / 2, h, z + 0.01]), to2([x1, h, z])], i % 2 ? 0.9 : 1.4, { passes: 1, a: 0.6, gap: 0.12 });
      }
      for (let i = 0; i < 26; i++) {
        const z = R.r(z0, z1);
        const x = R.r(x0, x1);
        stroke(L, quad(to2([x, h, z]), to2([x + 0.15, h, z + R.r(-0.02, 0.02)]), to2([x + R.r(0.2, 0.5), h, z]), 6), "#20130f", R.r(0.8, 2), R.r(0.1, 0.3));
      }
    },
  });
  pen(L, [top[4], top[5], top[6], top[0]], 1.7, { over: 4 });
  const lip = [...top.slice(0, 5), front(x1 - 0.005, h - 0.05), ...[0.75, 0.5, 0.25].map((t) => { const [x, y] = front(x0 + (x1 - x0) * t, h - 0.05); return [x, y + Math.sin(t * Math.PI) * 4]; }), front(x0 + 0.005, h - 0.055)];
  face(L, lip, "#7a5843", { p: [0, 0, z0], n: [0, 0.35, -0.94] }, { blots: 4, skip: ["desk"], power: 0.7 });
  stroke(L, top.slice(0, 5), "#d9a26a", 2.4, 0.4);
  pen(L, top.slice(0, 5), 1.6);
  pen(L, lip.slice(5), 2.3, { over: 4 });
  shadow(L, [lip[5], lip[9], [lip[9][0] + 6, lip[9][1] + 20], [lip[5][0] - 6, lip[5][1] + 20]], 0.5, 6);

  // tape: out of the machine, onto the desk, and off its near edge
  const mouth = [[1496, 676], [1564, 677], [1566, 712], [1494, 711]];
  shadow(L, mouth, 0.6, 6, 6, 8);
  dab(L, mouth, "#8f6f48");
  dab(L, [[1504, 698], [1556, 699], [1556, 708], [1504, 707]], "#120c12", 0.9);
  for (const sx of [1503, 1557]) pen(L, circle(sx, 685, 2.6, 2.6, 8), 1.3, { passes: 1, wob: 0.1 });
  pen(L, [...mouth, mouth[0]], 1.9, { over: 3 });
  const drop = quad([1530, 706], [1524, 806], [1500, 836], 14);
  const lie = quad([1500, 836], [1482, 858], [1494, 893], 9).slice(1);
  const fall = quad([1494, 893], [1502, 948], [1484, 1010], 10).slice(1);
  shadow(L, [[1474, 838], [1540, 826], [1530, 890], [1478, 894]], 0.5, 6, 7, 3);
  const w = 17;
  tape(L, [...drop, ...lie, ...fall], (t) => [w * (0.86 + t * 0.2), t < 0.5 ? 1 : 3], (t) => lit("#b49f7e", t < 0.4 ? [0.86 - t * 0.2, 0.7 - t * 0.2, 0.52] : t < 0.7 ? [1, 0.8, 0.6] : [0.42, 0.4, 0.42]));

  // ink and a quill, in the shade of the book
  const [ix, iy] = to2([x0 + 0.075, h, 3.0]);
  shadow(L, circle(ix - 6, iy, 27, 8), 0.7, 5);
  const pot = [[ix - 20, iy - 2], [ix - 21, iy - 24], [ix - 10, iy - 33], [ix - 10, iy - 40], [ix + 10, iy - 40], [ix + 10, iy - 33], [ix + 21, iy - 24], [ix + 20, iy - 2], ...quad([ix + 20, iy - 2], [ix, iy + 9], [ix - 20, iy - 2], 6)];
  dab(L, pot, "#2a3144");
  dab(L, [[ix + 8, iy - 28], [ix + 17, iy - 22], [ix + 16, iy - 6], [ix + 8, iy - 6]], "#a88a6a", 0.4);
  pen(L, [...pot, pot[0]], 1.8);
  pen(L, circle(ix, iy - 40, 10, 3, 14), 1.3, { passes: 1, wob: 0.2 });
  const spine = quad([ix + 1, iy - 42], [ix - 12, iy - 110], [ix - 50, iy - 172], 14);
  const vane = [...spine.slice(4).map(([x, y], i) => [x - 4 - Math.sin((i / 10) * Math.PI) * 13, y + 3]), ...spine.slice(4).map(([x, y], i) => [x + 3 + Math.sin((i / 10) * Math.PI) * 7, y]).reverse()];
  dab(L, vane, "#7b7377");
  dab(L, [...spine.slice(4), ...spine.slice(4).map(([x, y], i) => [x + 3 + Math.sin((i / 10) * Math.PI) * 7, y]).reverse()], "#c0a182", 0.55);
  pen(L, [...vane, vane[0]], 1.4, { passes: 1, wob: 0.6 });
  pen(L, spine, 1.6, { passes: 1, wob: 0.3, gap: 0 });
  for (let i = 5; i < 14; i++) pen(L, [spine[i], [spine[i][0] - 11, spine[i][1] - 3]], 0.8, { passes: 1, a: 0.5 });

  book(L);
  candle(L);
}
