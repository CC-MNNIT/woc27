// The way down: the stair with its balustrade, and the two landings.
// Units are the stair's own: styles/people.css calls one of them --u.

import { canvas, hatch, layer, mix, pen, puddle, quad, rng, stones, trace, wash } from "../castle/tools.js";
import { paintLayer } from "../castle/watercolour.js";
import { ring } from "./frames.js";
import { lantern, shine } from "./wall.js";

const loop = (p) => [...p, p[0]];
const SLAB = 26; // the thick edge of the top stone

/** The stair goes down FALL for every unit to the right. The same number is in styles/people.css. */
export const FALL = 0.56;
export const STAIR = { w: 960, steps: 15, above: 40, deep: 92, shade: 90 };

/** Lays the strip that was painted too wide over the other end, so the pieces meet. `drop` is how far the next piece hangs lower. */
function joinEnds(sheet, scale, w, h, extra, drop = 0) {
  const out = canvas(w * scale, h * scale);
  const c = out.getContext("2d");
  const strip = canvas(extra * scale, h * scale);
  const s = strip.getContext("2d");
  s.drawImage(sheet, -w * scale, -drop * scale);
  s.globalCompositeOperation = "destination-in";
  const fade = s.createLinearGradient(0, 0, strip.width, 0);
  fade.addColorStop(0, "#000");
  fade.addColorStop(1, "rgba(0,0,0,0)");
  s.fillStyle = fade;
  s.fillRect(0, 0, strip.width, h * scale);
  // what lies under the strip fades out as the strip fades in
  c.drawImage(sheet, 0, 0);
  c.globalCompositeOperation = "destination-out";
  c.fillStyle = fade;
  c.fillRect(0, 0, strip.width, h * scale);
  c.globalCompositeOperation = "lighter";
  c.drawImage(strip, 0, 0);
  return out;
}

/** One dressed stone in the band under the steps. */
function bandStone(L, q) {
  const { R } = L;
  wash(L, q, mix("#4a4658", R.pick(["#33344c", "#5e5058", "#4a5064"]), R.r(0.2, 0.8)), { blots: 7, lit: 0.26, dark: 0.3 });
  hatch(L, q, 0.5, 5, 0.42);
  pen(L, [q[1], q[2]], 1.5, { passes: 1, over: 3 });
  pen(L, [q[0], q[3]], 1.2, { passes: 1, over: 3 });
}

// ---- the stair: one piece, from the top left to the bottom right. The next piece starts where it ends ----

export function paintStair(scale) {
  const { w, steps, above, deep, shade } = STAIR;
  const extra = 90;
  const run = w / steps;
  const rise = run * FALL;
  const h = w * FALL + above + deep + shade;
  const L = layer(Math.max(1.3, scale), 41);
  const { C } = L;
  const line = (x) => above + x * FALL;
  const each = (from, to, draw) => {
    for (let k = from; k <= to; k++) {
      L.R = rng(9000 + ((k + steps * 4) % steps) * 77); // a step looks the same in every piece
      draw(k);
    }
  };
  for (let k = 0; k < 9; k++) {
    C.fillStyle = "rgba(7,6,13,.13)";
    const d = deep + 4 + k * 9;
    trace(C, [[-40, line(-40)], [w + 160, line(w + 160)], [w + 160, line(w + 160) + d], [-40, line(-40) + d]]);
    C.fill();
  }
  each(-1, steps + 2, (k) => {
    const x = k * run;
    const y = line(x);
    const { R } = L;
    // The tread of step k lies at height y and the riser drops to the next one on its right.
    const face = [[x - 3, y + 4], [x + run, y + 4], [x + run, y + rise + 38], [x - 3, y + 38]];
    wash(L, face, mix("#6d6673", R.pick(["#7a6c70", "#5a5a72", "#75625f"]), 0.5), { blots: 3, lit: 0.4, dark: 0.34 });
    stones(L, x + 8, y + 14, x + run - 14, y + rise - 4, 2, 0.55);
    pen(L, [[x + run, y], [x + run, y + rise]], 1.9, { passes: 1, wob: 0.4 });
    const dip = R.r(1.5, 4);
    const slab = [[x - 2, y + 7], ...quad([x - 2, y - 1], [x + run / 2, y + dip * 2 - 1], [x + run + 7, y - 1], 7), [x + run + 7, y + 7]];
    wash(L, slab, mix("#b3a497", "#8a8390", R.r(0.1, 0.8)), { blots: 2, warm: 0.7, lit: 0.5, dark: 0.26 });
    pen(L, slab, 2, { wob: 0.5 });
    pen(L, [slab[0], slab[slab.length - 1]], 1.4, { passes: 1, wob: 0.5 });
  });
  each(-1, steps + 2, (k) => {
    if ((k + steps) % 3) return;
    const { R } = L;
    const a = k * run + R.r(-6, 6);
    const b = (k + 3) * run + 6;
    const top = 30;
    bandStone(L, [[a, line(a) + top], [b, line(b) + top], [b, line(b) + deep], [a, line(a) + deep]]);
  });
  L.R = rng(5);
  const edge = (d) => [[-30, line(-30) + d], [w * 0.5, line(w * 0.5) + d + 1], [w + 130, line(w + 130) + d]];
  pen(L, edge(30), 2.2, { gap: 0.01 });
  pen(L, edge(39), 1.1, { passes: 1, a: 0.8 });
  pen(L, edge(deep - 9), 1.1, { passes: 1, a: 0.7 });
  pen(L, edge(deep), 2.5, { gap: 0.01 });
  // a tuft of moss here and there
  for (const [k, o] of [[2, 20], [7, 34], [12, 10]]) puddle(L, k * run + o, line(k * run + o) + 26, 20, 7, "#46594c", 0.7, 6);
  const sheet = paintLayer(L, scale, { edge: 1.15, loose: 0.65 }, { view: [0, 0, w + extra, h + extra * FALL], grain: 0.7 });
  return joinEnds(sheet, scale, w, h, extra, w * FALL);
}

// ---- a landing: worn flagstones seen from the side. It repeats to the left and to the right ----

export const FLOOR = { w: 960, above: 12, deep: 92, shade: 150 };

export function paintFloor(scale) {
  const { w, above, deep, shade } = FLOOR;
  const extra = 90;
  const h = above + deep + shade;
  const L = layer(Math.max(1.3, scale), 47);
  const { C, R } = L;
  const stops = [0, 168, 300, 470, 610, 790, 960];
  const spans = [...stops.slice(0, -1).map((x, i) => [x, stops[i + 1], i]), [960, 1128, 0], [-170, 0, 5]];
  for (let k = 0; k < 14; k++) {
    C.fillStyle = "rgba(7,6,13,.12)";
    trace(C, [[-30, above + 20], [w + 160, above + 20], [w + 160, above + deep + 4 + k * 9], [-30, above + deep + 4 + k * 9]]);
    C.fill();
  }
  for (const [a, b, i] of spans) {
    L.R = rng(700 + i * 31);
    bandStone(L, [[a + 24, above + SLAB], [b + 24, above + SLAB], [b + 24, above + deep], [a + 24, above + deep]]);
  }
  for (const [a, b, i] of spans) {
    L.R = rng(300 + i * 31);
    const top = [[a, above + SLAB], [a, above], ...quad([a + 2, above], [(a + b) / 2, above + L.R.r(1, 5)], [b, above], 8), [b, above + SLAB]];
    wash(L, top, mix("#a79a90", "#7f7a88", L.R.r(0.1, 0.8)), { blots: 5, warm: 0.7, lit: 0.36, dark: 0.26 });
    pen(L, loop(top), 1.9, { wob: 0.6 });
    stones(L, a + 10, above + 9, b - 20, above + SLAB - 5, 3, 0.5);
  }
  L.R = R;
  pen(L, [[-30, above + SLAB + 7], [w + 130, above + SLAB + 7]], 1.1, { passes: 1, a: 0.8 });
  pen(L, [[-30, above + deep], [w + 130, above + deep]], 2.4, { gap: 0.01 });
  const sheet = paintLayer(L, scale, { edge: 1.15, loose: 0.65 }, { view: [0, 0, w + extra, h], grain: 0.7 });
  return joinEnds(sheet, scale, w, h, extra);
}

// ---- the ground floor: the same flagstones on the rock the castle stands on, which melts into the night ----

export const GROUND = { h: 312 };

export function paintGround(scale) {
  const { w, above, deep } = FLOOR;
  const { h } = GROUND;
  const extra = 90;
  const L = layer(Math.max(1.3, scale), 53);
  const { R } = L;
  const top = above + deep - 6;
  // rough rock, in uneven courses that get paler on the way down
  const rows = [[top, 82], [top + 74, 104]];
  rows.forEach(([y, tall], r) => {
    const joints = [[0, 118, 330, 402, 566, 760, 838], [0, 190, 262, 470, 640, 700, 884], [0, 96, 288, 512, 596, 802, 900]][r];
    const n7 = joints.length;
    for (let k = -1; k <= n7; k++) {
      const i = (k + n7) % n7;
      L.R = rng(4000 + r * 97 + i * 13);
      const x = joints[i] + Math.floor(k / n7) * w;
      const n = (joints[i + 1] ?? w) - joints[i] + 14;
      const j = (a) => L.R.r(-a, a);
      const p = [[x + j(5), y + 12 + j(12)], [x + n * (0.3 + j(0.12)), y + j(12)], [x + n * (0.72 + j(0.1)), y + 4 + j(12)], [x + n + j(5), y + 14 + j(12)], [x + n + j(8), y + tall * (0.6 + j(0.2))], [x + n * (0.8 + j(0.1)), y + tall + 10 + j(12)], [x + n * (0.25 + j(0.12)), y + tall + 6 + j(14)], [x + j(8), y + tall * (0.65 + j(0.2))]];
      wash(L, p, mix("#2c3350", L.R.pick(["#3d3a50", "#26304c", "#3a4258"]), L.R.r(0.2, 0.9)), { blots: 7, lit: 0.2, dark: 0.4 });
      hatch(L, p, 0.55, 7, 0.4);
      pen(L, loop(p), 2, { wob: 1.3, gap: 0.06, a: 0.9 - r * 0.2 });
      pen(L, [[x + n * 0.3, y + tall * 0.4], [x + n * 0.5, y + tall * 0.55], [x + n * 0.46, y + tall * 0.8]], 1.1, { passes: 1, a: 0.6 });
    }
  });
  L.R = R;
  const rock = joinEnds(paintLayer(L, scale, { edge: 1.1, loose: 0.9 }, { view: [0, 0, w + extra, h], grain: 0.8 }), scale, w, h, extra);
  const c = rock.getContext("2d");
  c.globalCompositeOperation = "destination-in";
  const fade = c.createLinearGradient(0, top * scale, 0, (h - 20) * scale);
  for (const [t, a] of [[0, 1], [0.25, 0.9], [0.6, 0.42], [0.85, 0.1], [1, 0]]) fade.addColorStop(t, `rgba(0,0,0,${a})`);
  c.fillStyle = fade;
  c.fillRect(0, 0, rock.width, rock.height);
  c.globalCompositeOperation = "source-over";
  c.drawImage(paintFloor(scale), 0, 0);
  return rock;
}

// ---- the balustrade in front of the stair: five steps of it, which repeat. The foot of post k stands on tread k -------------

export const RAIL = { w: 320, h: 330, above: 126 };
const OAK = "#6a4a3a";

/** A turned post, `tall` high, standing at (x, y): square at both ends, with a vase and two rings between. */
function turned(L, x, y, tall, s = 1) {
  const cut = [[0, 7.5], [0.1, 7.5], [0.11, 4.6], [0.15, 6.8], [0.19, 4], [0.28, 6.4], [0.4, 8], [0.5, 6], [0.62, 3.8], [0.72, 3.4], [0.76, 6.4], [0.8, 3.8], [0.88, 5.2], [0.9, 7], [1, 7]];
  const side = (d) => cut.map(([t, r]) => [x + d * r * s, y - t * tall]);
  const shape = [...side(-1), ...side(1).reverse()];
  wash(L, shape, OAK, { blots: 4, warm: 0.8, lit: 0.62, dark: 0.6 });
  pen(L, loop(shape), 1.5, { wob: 0.3, gap: 0.01 });
  for (const t of [0.1, 0.15, 0.19, 0.76, 0.9]) pen(L, [[x - 5 * s, y - t * tall], [x + 5 * s, y - t * tall + 0.6]], 1.1, { passes: 1, wob: 0.2 });
  pen(L, [[x + 2.4 * s, y - 0.24 * tall], [x + 4 * s, y - 0.4 * tall], [x + 2.2 * s, y - 0.56 * tall]], 0.9, { passes: 1, a: 0.7 });
}

export function paintRail(scale) {
  const { w, h, above } = RAIL;
  const extra = 64;
  const [run, high] = [64, 98]; // one step, and the rail over the edge of the steps
  const line = (x) => above + x * FALL;
  const L = layer(Math.max(1.5, scale), 43);
  for (let k = -2; k <= 7; k++) {
    L.R = rng(600 + ((k + 10) % 5) * 31);
    for (const x of [k * run + 17, k * run + 49]) turned(L, x, line(k * run) + 7, line(k * run) + 7 - (line(x) - high + 8));
  }
  // the rail, in one length: a flat top that catches the light, a round side and a thin lip
  const board = (a, b) => [[-90, line(-90) - a], [w + 160, line(w + 160) - a], [w + 160, line(w + 160) - b], [-90, line(-90) - b]];
  L.R = rng(77);
  wash(L, board(high + 14, high - 7), "#543a32", { blots: 12, warm: 0.8, lit: 0.1, dark: 0.12, size: 1.4 });
  wash(L, board(high + 15, high + 7), "#a07a58", { blots: 9, warm: 0.9, lit: 0.16, dark: 0.1, size: 1.2 });
  for (const [d, t, a] of [[high + 15, 2.1, 1], [high + 7, 1.2, 0.9], [high - 1, 1, 0.7], [high - 7, 2, 1]]) pen(L, [[-90, line(-90) - d], [w * 0.5, line(w * 0.5) - d + 0.6], [w + 160, line(w + 160) - d]], t, { passes: 1, wob: 0.6, gap: 0.01, a });
  const sheet = paintLayer(L, scale, { edge: 1.15, loose: 0.4 }, { view: [0, 0, w + extra, h + extra * FALL], grain: 0.7 });
  return joinEnds(sheet, scale, w, h, extra, w * FALL);
}

// ---- the thick post at the foot of the balustrade, with a lantern on it --------------------------------------------

export const NEWEL = { w: 130, h: 310, x: 62, floor: 300 };

export function paintNewel(scale) {
  const { w, h, x, floor } = NEWEL;
  const L = layer(Math.max(1.6, scale), 45);
  const block = (r, a, b, col = OAK) => {
    const q = [[x - r, floor - b], [x + r, floor - b], [x + r, floor - a], [x - r, floor - a]];
    wash(L, q, col, { blots: 7, warm: 0.8, lit: 0.6, dark: 0.55, size: 0.9 });
    hatch(L, q, 0.66, 5, 0.45);
    pen(L, loop(q), 1.9, { over: 3, wob: 0.5 });
  };
  block(25, 0, 14, "#4e3831");
  block(19, 14, 122);
  block(23, 122, 131, "#8a6448");
  block(17, 131, 150);
  block(27, 150, 161, "#8a6448");
  const panel = [[x - 11, floor - 108], [x + 11, floor - 108], [x + 11, floor - 28], [x - 11, floor - 28]];
  wash(L, panel, "#4e3831", { blots: 5, warm: 0.7, lit: 0.1, dark: 0.3 });
  pen(L, loop(panel), 1.4, { wob: 0.4 });
  // a crescent moon, cut into the panel
  const moon = [...ring(x, floor - 78, 7.5, 7.5, 18, 0.8, 5.5), ...ring(x + 3.6, floor - 78, 5.6, 5.6, 14, 5.1, 1.2)];
  wash(L, moon, "#a07a58", { blots: 1, warm: 0.9 });
  pen(L, loop(moon), 1.1, { passes: 1, wob: 0.2 });
  const [fx, fy] = lantern(L, x, floor - 161, 1.24);
  const painted = paintLayer(L, scale, { edge: 1.2, loose: 0.45 }, { view: [0, 0, w, h], grain: 0.6 });
  const out = canvas(painted.width, painted.height);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  c.drawImage(painted, 0, 0, w, h);
  c.globalCompositeOperation = "source-atop";
  shine(c, fx, fy, 150, 0.6);
  return out;
}
