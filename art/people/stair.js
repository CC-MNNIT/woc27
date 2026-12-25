// The way down: the stair, the two landings, and the door at the bottom that stands open to the street.
// Units are the stair's own: styles/people.css calls one of them --u.

import { canvas, hatch, layer, mix, pen, puddle, quad, rgba, rng, stones, trace, wash } from "../castle/tools.js";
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

export const GROUND = { h: 420 };

export function paintGround(scale) {
  const { w, above, deep } = FLOOR;
  const { h } = GROUND;
  const extra = 90;
  const L = layer(Math.max(1.3, scale), 53);
  const { R } = L;
  const top = above + deep - 6;
  // rough rock, in uneven courses that get bigger and paler on the way down
  const rows = [[top, 74], [top + 66, 96], [top + 152, 118]];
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
  for (const [t, a] of [[0, 1], [0.25, 0.92], [0.6, 0.45], [0.85, 0.12], [1, 0]]) fade.addColorStop(t, `rgba(0,0,0,${a})`);
  c.fillStyle = fade;
  c.fillRect(0, 0, rock.width, rock.height);
  c.globalCompositeOperation = "source-over";
  c.drawImage(paintFloor(scale), 0, 0);
  return rock;
}

// ---- the door -------------------------------------------------------------------------------------

export const DOOR = { w: 700, h: 760, floor: 716 };

/** What you see through the door: the street at night, going up between the houses, with one lamp near. */
function street(L, hole) {
  const { C, I, R } = L;
  const [x0, x1] = [262, 566];
  const base = DOOR.floor;
  for (const c of [C, I]) {
    c.save();
    trace(c, hole);
    c.clip();
  }
  const sky = C.createLinearGradient(0, 130, 0, 520);
  for (const [t, c] of [[0, "#16203f"], [0.5, "#2b3f68"], [0.85, "#5b6484"], [1, "#8a7480"]]) sky.addColorStop(t, c);
  C.fillStyle = sky;
  C.fillRect(x0 - 20, 100, x1 - x0 + 40, base - 80);
  for (let k = 0; k < 14; k++) puddle(L, R.r(x0, x1), R.r(140, 470), R.r(40, 90), R.r(16, 40), R.pick(["#1d2746", "#3a5273", "#4c5a80", "#141a33"]), 0.4);
  for (let k = 0; k < 26; k++) {
    C.fillStyle = `rgba(240,228,200,${R.r(0.4, 0.95)})`;
    C.beginPath();
    C.arc(R.r(x0, x1), R.r(150, 360), R.r(0.7, 1.9), 0, 7);
    C.fill();
  }
  // far roofs, then the houses on both sides
  const far = [[x0, 640], [x0, 470], [330, 440], [352, 398], [376, 440], [392, 446], [398, 380], [408, 350], [418, 380], [424, 448], [452, 430], [474, 452], [x1, 440], [x1, 640]];
  wash(L, far, "#3b4767", { blots: 5, lit: 0.2, dark: 0.3 });
  pen(L, far.slice(1, -1), 1.3, { passes: 1, a: 0.8 });
  const glow = (x, y, w, h) => {
    C.fillStyle = "#f0ac50";
    C.fillRect(x, y, w, h);
    puddle(L, x + w / 2, y + h / 2, w * 0.5, h * 0.5, "#ffe09a", 0.9, 5);
    I.fillStyle = "#000";
    I.fillRect(x, y, w, h);
    pen(L, loop([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), 1.4, { passes: 1, wob: 0.3 });
    pen(L, [[x + w / 2, y], [x + w / 2, y + h]], 1, { passes: 1, wob: 0.2 });
    pen(L, [[x, y + h * 0.45], [x + w, y + h * 0.45]], 1, { passes: 1, wob: 0.2 });
  };
  for (const [x, y] of [[404, 470], [436, 478], [386, 492]]) glow(x, y, 7, 10);
  const houseA = [[x0 - 20, 650], [x0 - 20, 270], [292, 236], [346, 338], [342, 350], [342, 612]];
  wash(L, houseA, "#3c3850", { blots: 9, lit: 0.12, dark: 0.35, warm: 0.5 });
  const roofA = [[x0 - 20, 292], [x0 - 20, 214], [290, 214], [354, 344], [338, 352]];
  wash(L, roofA, "#56323a", { blots: 4, lit: 0.25, dark: 0.4 });
  hatch(L, roofA, 0.1, 7, 0.5);
  pen(L, loop(roofA), 1.9);
  pen(L, [[342, 350], [342, 612]], 1.8);
  for (const y of [404, 500]) pen(L, [[x0 - 20, y - 6], [342, y]], 1.6, { passes: 1 });
  glow(284, 424, 26, 44);
  glow(284, 326, 22, 34);
  glow(318, 428, 14, 38);
  const houseB = [[x1 + 20, 660], [x1 + 20, 330], [522, 300], [478, 384], [480, 604]];
  wash(L, houseB, "#4a3f4f", { blots: 9, lit: 0.3, dark: 0.3, warm: 0.6 });
  const roofB = [[x1 + 20, 350], [x1 + 20, 268], [520, 278], [468, 382], [486, 392]];
  wash(L, roofB, "#38405c", { blots: 4, lit: 0.4, dark: 0.3 });
  hatch(L, roofB, 0.3, 7, 0.45);
  pen(L, loop(roofB), 1.9);
  pen(L, [[480, 390], [480, 604]], 1.8);
  glow(502, 424, 24, 42);
  glow(536, 420, 24, 46);
  glow(504, 516, 26, 40);
  // cobbles, running up the street
  const road = [[x0 - 20, base + 30], [x0 - 20, 640], [342, 606], [398, 566], [426, 566], [480, 598], [x1 + 20, 650], [x1 + 20, base + 30]];
  wash(L, road, "#4b4d68", { blots: 14, lit: 0.1, dark: 0.12, warm: 0.4 });
  for (let row = 0; row < 15; row++) {
    const t = row / 14;
    const y = 572 + (base + 14 - 572) * t ** 1.5;
    const s = 5 + 24 * t ** 1.3;
    for (let x = 408 - (30 + 210 * t); x < 408 + 30 + 210 * t; x += s * 2.1) {
      const cx = x + (row % 2) * s + R.r(-2, 2);
      pen(L, ring(cx, y, s * 0.92, s * 0.36, 9, Math.PI * 0.95, Math.PI * 2.05), 0.9 + t * 0.6, { passes: 1, a: 0.4 + t * 0.4, wob: 0.3 });
    }
  }
  // the lamp, and its light on the stones
  puddle(L, 452, 388, 96, 108, "#a87456", 0.26, 16);
  puddle(L, 452, 384, 72, 82, "#c98a4e", 0.3, 16);
  puddle(L, 452, 380, 50, 56, "#e9a552", 0.6, 12);
  puddle(L, 446, 652, 104, 34, "#d99a52", 0.62, 14);
  puddle(L, 440, 668, 54, 17, "#f2bd6e", 0.55, 10);
  C.strokeStyle = "#2c2b3a";
  C.lineWidth = 7;
  C.beginPath();
  C.moveTo(452, 650);
  C.lineTo(452, 420);
  C.stroke();
  for (const d of [-3.5, 3.5]) pen(L, [[452 + d, 650], [452 + d, 420]], 1.5, { passes: 1, wob: 0.4 });
  const foot = [[440, 656], [445, 624], [459, 624], [464, 656]];
  wash(L, foot, "#34323f", { blots: 1 });
  pen(L, loop(foot), 1.6);
  pen(L, [[436, 432], [468, 432]], 3, { passes: 1, wob: 0.3 });
  lantern(L, 452, 420, 0.86);
  for (const c of [C, I]) c.restore();
}

export function paintDoor(scale) {
  const { w, h, floor } = DOOR;
  const L = layer(Math.max(1.4, scale), 83);
  const { C, I, R } = L;
  const [cx, r, spring] = [414, 150, 296];
  const arch = (d) => [[cx - r - d, floor], [cx - r - d, spring], ...ring(cx, spring, r + d, r + d * 1.05, 28, Math.PI, Math.PI * 2), [cx + r + d, spring], [cx + r + d, floor]];
  // light that falls in over the floor
  const spill = [[cx - r, floor - 2], [cx + r, floor - 2], [cx + r - 20, floor + SLAB - 2], [cx - r - 60, floor + SLAB - 2]];
  C.fillStyle = "rgba(233,166,92,.2)";
  trace(C, spill);
  C.fill();
  // the stones around the opening
  const n = 13;
  const block = (q) => {
    wash(L, q, mix("#85786f", R.pick(["#6b6674", "#94806c", "#77707e"]), R.r(0.2, 0.9)), { blots: 4, warm: 0.6, lit: 0.42, dark: 0.36 });
    hatch(L, q, 0.65, 5, 0.4);
    pen(L, loop(q), 1.9, { over: 4, wob: 0.8 });
  };
  for (const s of [-1, 1]) {
    let y = floor;
    while (y > spring + 6) {
      const tall = y - R.r(58, 82);
      const next = tall < spring + 30 ? spring : tall;
      const out = R.r(42, 62);
      block([[cx + s * r, y], [cx + s * (r + out), y], [cx + s * (r + out), next], [cx + s * r, next]]);
      y = next;
    }
  }
  for (let k = 0; k < n; k++) {
    const [a, b] = [Math.PI + (k / n) * Math.PI, Math.PI + ((k + 1) / n) * Math.PI];
    const out = k === 6 ? 74 : R.r(48, 56);
    const p = (t, d) => [cx + Math.cos(t) * (r + d), spring + Math.sin(t) * (r + d)];
    block([p(a, 0), p(a, out), p((a + b) / 2, out + 2), p(b, out), p(b, 0)]);
  }
  const hole = arch(0);
  I.fillStyle = "#000";
  street(L, hole);
  // the thickness of the wall, seen on the right
  const reveal = [[cx + r, floor], [cx + r, spring], ...ring(cx, spring, r, r * 1.05, 14, 0, -1.35), ...ring(cx - 14, spring + 6, r - 11, r * 1.05 - 7, 14, -1.3, 0), [cx + r - 25, spring + 6], [cx + r - 25, floor - 16]];
  wash(L, reveal, "#8d7258", { blots: 7, warm: 0.9, lit: 0.5, dark: 0.3 });
  hatch(L, reveal, 0.4, 6, 0.4);
  pen(L, loop(reveal), 1.6, { passes: 1 });
  for (let y = spring + 60; y < floor - 20; y += 74) pen(L, [[cx + r, y], [cx + r - 25, y - 6]], 1.3, { passes: 1 });
  const sill = [[cx - r - 14, floor + 13], [cx - r + 6, floor - 9], [cx + r - 18, floor - 12], [cx + r + 14, floor + 11]];
  wash(L, sill, "#a08a74", { blots: 4, warm: 0.8, lit: 0.4 });
  pen(L, loop(sill), 2);
  pen(L, loop(hole), 2.2, { passes: 1 });

  // the door itself, swung in to the left on its iron hinges
  const [hx, fx] = [cx - r - 2, 86];
  const m = (hx + fx) / 2;
  const leaf = [[hx, floor - 2], [hx, spring - 4], ...ring(m, spring, (hx - fx) / 2, r + 10, 22, 0, -Math.PI), [fx, spring], [fx, floor + 16]];
  const shadow = leaf.map(([x, y]) => [x - 26, y + 14]);
  C.fillStyle = "rgba(7,6,13,.5)";
  trace(C, shadow);
  C.fill();
  wash(L, leaf, "#6e4a38", { blots: 16, warm: 0.8, lit: 0.22, dark: 0.1, size: 0.5 });
  C.save();
  trace(C, leaf);
  C.clip();
  const g = C.createLinearGradient(fx, 0, hx, 0);
  g.addColorStop(0, "rgba(16,14,26,.5)");
  g.addColorStop(1, "rgba(226,150,84,.34)");
  C.fillStyle = g;
  C.fillRect(fx - 5, 100, hx - fx + 10, h);
  C.restore();
  for (const s of [L.C, L.I]) { s.save(); trace(s, leaf); s.clip(); }
  for (let k = 1; k < 7; k++) {
    const x = fx + (hx - fx) * (k / 7) ** 0.94;
    pen(L, [[x, 120], [x, floor + 44]], 1.8, { wob: 0.7 });
    for (let j = 0; j < 4; j++) {
      const y = R.r(180, floor - 60);
      pen(L, quad([x - 13, y], [x - 9, y + 40], [x - 12, y + R.r(50, 120)], 8), 0.9, { passes: 1, a: 0.55, gap: 0.1 });
    }
  }
  for (const y of [spring + 26, 610]) {
    const t = (y - spring) / (floor - spring);
    const low = 14 * t;
    const strap = [[hx + 2, y - 12], [fx + 34, y - 9 + low * 0.7], [fx + 14, y + 2 + low], [fx + 34, y + 11 + low * 0.7], [hx + 2, y + 12]];
    wash(L, strap, "#3d3a47", { blots: 3, lit: 0.6 });
    pen(L, loop(strap), 1.9);
    for (let k = 0; k < 4; k++) pen(L, ring(fx + 46 + k * 32, y + low * (0.62 - k * 0.17), 3.4, 3.4, 9), 1.4, { passes: 1, wob: 0.2 });
  }
  for (const s of [L.C, L.I]) s.restore();
  pen(L, loop(leaf), 2.6, { wob: 0.9 });
  const thick = [[fx, floor + 16], [fx, spring], [fx - 9, spring + 3], [fx - 9, floor + 13]];
  wash(L, thick, "#a87c58", { blots: 2, warm: 1 });
  pen(L, loop(thick), 1.7);
  const pull = ring(fx + 26, 520, 9, 15, 20);
  C.strokeStyle = "#8d7650";
  C.lineWidth = 5;
  trace(C, pull);
  C.stroke();
  pen(L, ring(fx + 26, 520, 12, 18, 20), 1.4, { passes: 1 });
  pen(L, ring(fx + 26, 520, 6, 12, 18), 1.2, { passes: 1 });

  const painted = paintLayer(L, scale, { edge: 1.15, loose: 0.6 }, { view: [0, 0, w, h], grain: 0.7 });
  const out = canvas(painted.width, painted.height);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  c.drawImage(painted, 0, 0, w, h);
  c.globalCompositeOperation = "source-atop";
  shine(c, 452, 392, 210, 0.4);
  shine(c, cx - 40, floor + 10, 190, 0.26);
  return out;
}
