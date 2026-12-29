// The sponsors' board in front of the street: its wood in three parts, so that it can be as long as it needs, the parchments on it, the
// candle by each of them, the lantern that gets the lamplighter's flame, his cat, and the snow. The units are those of the page's board.

import { canvas, layer, mix, pen, puddle, quad, rng, TAU, trace, wash } from "../castle/tools.js";
import { beam, ring, roof, snow } from "./houses.js";
import { finished, sketch, warmed } from "./tools.js";

const loop = (p) => [...p, p[0]];
const POST = "#4a3634";
const SKETCH = "#3a4460";

/** `part` is "top", "row" or "foot", `w` how wide the board is. The row fits onto itself. */
export const BOARD = { top: 150, row: 96, foot: 120 };
export const paintBoard = (part, w, ink) => (scale) => {
  const h = BOARD[part];
  const L = layer(Math.max(1.4, scale), 811 + part.length + (w > 700 ? 0 : 5));
  const inset = w > 700 ? 64 : 26;
  const posts = [inset + 26, w - inset - 26];
  const thick = w > 700 ? 32 : 22;
  const { R } = L;
  const planks = (from, count, tall) => {
    for (let k = 0; k < count; k++) {
      const y = from + k * tall;
      const p = [[inset + R.r(-4, 4), y], [w - inset + R.r(-4, 4), y], [w - inset + R.r(-4, 4), y + tall], [inset + R.r(-4, 4), y + tall]];
      wash(L, p, mix("#54403a", R.pick(["#3f2f33", "#5f4a3f", "#4d3c3e"]), 0.6), { blots: Math.round(w / 90), warm: 0.7, lit: 0.3, dark: 0.35, size: 0.8 });
      for (let g = 0; g < w / 160; g++) {
        const [x, at] = [R.r(inset + 10, w - inset - 180), y + R.r(8, tall - 8)];
        pen(L, quad([x, at], [x + 90, at + R.r(-3, 3)], [x + R.r(130, 170), at], 9), 0.9, { passes: 1, a: 0.4, gap: 0.2 });
      }
      pen(L, [p[0], p[1]], 1.8, { over: 5, wob: 0.7 });
      pen(L, [p[1], p[2]], 1.7, { passes: 1 });
      pen(L, [p[3], p[0]], 1.7, { passes: 1 });
    }
  };
  if (part === "row") planks(-48, 4, 48);
  if (part === "top") {
    for (const x of posts) beam(L, [x, 90], [x, 160], thick, POST);
    planks(102, 2, 48);
    beam(L, [inset - 14, 104], [w - inset + 14, 102], 20);
    const over = w > 700 ? 44 : 14;
    roof(L, quad([inset - over, 100], [inset - over * 0.3, 62], [inset + 40, 22], 8), quad([w - inset + over, 98], [w - inset + over * 0.3, 60], [w - inset - 40, 20], 8), "#6b3433", 5);
    snow(L, Array.from({ length: 21 }, (_, i) => [inset + 38 + ((w - inset * 2 - 76) * i) / 20, 21]), 13);
  }
  if (part === "foot") {
    for (const x of posts) beam(L, [x, 0], [x + 1, 108], thick, POST);
    planks(-48, 1, 48);
    beam(L, [inset - 14, 8], [w - inset + 14, 10], 22);
    snow(L, Array.from({ length: 21 }, (_, i) => [inset - 8 + ((w - inset * 2 + 16) * i) / 20, 0]), 6);
    for (const x of posts) {
      const heap = [...quad([x - 46, 114], [x - 8, 84 + R.r(-3, 3)], [x + 44, 114], 14)];
      wash(L, heap, "#b4c0da", { blots: 3, warm: 0.1, lit: 0.12, dark: 0.22 });
      pen(L, heap, 1.3, { passes: 1, a: 0.6, wob: 0.6 });
    }
  }
  const look = [scale, { edge: 1, loose: 0.5 }, { view: [0, 0, w, h], grain: 0.55 }];
  if (ink) return sketch(L, SKETCH, ...look);
  const out = finished(L, ...look);
  return w > 700 ? warmed(warmed(out, scale, [0, h / 2], 820, 0.4), scale, [w / 2, h / 2], 640, 0.16) : warmed(out, scale, [w / 2, h / 2], 320, 0.34);
};

/** A torn piece of parchment on two nails. The page stretches it to fit its words. */
export const paintSlip = (seed, w, h, ink) => (scale) => {
  const L = layer(Math.max(1.4, scale), seed);
  const { C, R } = L;
  const r = (a) => R.r(-a, a);
  const p = [];
  const long = Math.round(w / 40);
  for (let i = 0; i <= long; i++) p.push([8 + ((w - 16) * i) / long, 8 + r(2)]);
  for (let i = 1; i <= 4; i++) p.push([w - 8 + r(2.5), 8 + ((h - 18) * i) / 4]);
  for (let i = long - 1; i >= 0; i--) p.push([8 + ((w - 16) * i) / long, h - 10 + r(2.5)]);
  for (let i = 3; i >= 1; i--) p.push([8 + r(2.5), 8 + ((h - 18) * i) / 4]);
  C.fillStyle = "rgba(16,10,18,0.5)";
  trace(C, p.map(([x, y]) => [x + 2, y + 5]));
  C.fill();
  C.fillStyle = ink ? "#aeb2bd" : "#efe1c0"; // by moonlight and by candlelight, like the shop signs
  trace(C, p);
  C.fill();
  C.save();
  trace(C, p);
  C.clip();
  for (const [x, y] of [[10, 10], [w - 10, 12], [12, h - 12], [w - 14, h - 10], [w * 0.6, h]]) puddle(L, x, y, 56, 20, ink ? "#8d92a3" : "#c9ae86", 0.3, 8);
  C.restore();
  pen(L, loop(p), 1.6, { wob: 0.6 });
  for (const x of [20, w - 20]) {
    const nail = ring(x, 18, 4, 4, 12);
    C.fillStyle = "#3b3640";
    trace(C, nail);
    C.fill();
    pen(L, nail, 1.4, { passes: 1, wob: 0.2 });
  }
  const look = [scale, { edge: 0.9, loose: 0.5 }, { view: [0, 0, w, h], grain: 0.5 }];
  return ink ? sketch(L, SKETCH, ...look, p) : finished(L, ...look);
};

/** A stub of a candle on an iron holder. 40 x 64, its wick ends at (20, 18). The flame is a picture of its own. */
export const paintCandle = (ink) => (scale) => {
  const L = layer(Math.max(3, scale), 853);
  const wax = [[13, 27], [16, 23], [25, 24], [28, 28], [27, 52], [13, 52]];
  wash(L, wax, "#d9c9a6", { blots: 2, lit: 0.2, dark: 0.35 });
  pen(L, loop(wax), 1.3, { passes: 1, wob: 0.4 });
  pen(L, [[20, 24], [20, 18]], 1.6, { passes: 1, wob: 0 });
  pen(L, quad([24, 26], [25, 34], [24, 38], 5), 0.9, { passes: 1, a: 0.6 });
  const dish = [[6, 51], [34, 51], [29, 58], [11, 58]];
  wash(L, dish, "#4a4754", { blots: 0, lit: 0.6 });
  pen(L, loop(dish), 1.4, { passes: 1, wob: 0.3 });
  const look = [scale, { edge: 0.6, loose: 0.3 }, { view: [0, 0, 40, 64], grain: 0.4 }];
  return ink ? sketch(L, "#4a546c", ...look) : warmed(finished(L, ...look), scale, [20, 14], 60, 0.4);
};

function flameAt(c, x, y, s) {
  for (const [r, col] of [[8.5, "#ffb84f"], [5, "#fff0c4"]]) {
    const k = r * s;
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x, y - k * 2.1);
    c.bezierCurveTo(x + k * 1.5, y - k * 0.2, x + k, y + k, x, y + k);
    c.bezierCurveTo(x - k, y + k, x - k * 1.5, y - k * 0.2, x, y - k * 2.1);
    c.fill();
  }
}

/** The flame of a candle with its glow, 120 x 120, with the wick in the middle. */
export function paintCandleFlame(scale) {
  const out = canvas(120 * scale, 120 * scale);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  const g = c.createRadialGradient(60, 56, 0, 60, 56, 58);
  for (const [t, a] of [[0, 0.7], [0.2, 0.34], [0.55, 0.1], [1, 0]]) g.addColorStop(t, `rgba(250,180,90,${a})`);
  c.fillStyle = g;
  c.fillRect(0, 0, 120, 120);
  flameAt(c, 60, 55, 0.8);
  return out;
}

/** The lantern on its iron arm, which comes out of the board on the right. 150 x 170, the flame at (52, 108). `lit` paints it with light. */
export const paintLantern = (lit) => (scale) => {
  const L = layer(Math.max(2, scale), 861);
  const IRON = "#4a4754";
  beam(L, [150, 24], [30, 26], 8, IRON);
  for (const p of [quad([140, 62], [96, 58], [74, 28], 10), quad([30, 26], [14, 24], [18, 10], 8)]) {
    L.C.strokeStyle = IRON;
    L.C.lineWidth = 5;
    L.C.beginPath();
    p.forEach((q, i) => (i ? L.C.lineTo(...q) : L.C.moveTo(...q)));
    L.C.stroke();
    pen(L, p, 2, { passes: 1, wob: 0.4 });
  }
  snow(L, Array.from({ length: 10 }, (_, i) => [36 + i * 11, 20]), 6);
  for (let k = 0; k < 3; k++) pen(L, ring(52, 36 + k * 8, k % 2 ? 2 : 4, 5.5, 12), 1.9, { passes: 1, wob: 0.2 });
  const cap = [...quad([24, 80], [36, 72], [44, 58], 7), ...quad([60, 58], [68, 72], [80, 80], 7)];
  const glass = [[30, 80], [74, 80], [68, 128], [36, 128]];
  wash(L, glass, lit ? "#8a6844" : "#2f3a56", { blots: 0, lit: 0.1, dark: 0.1 });
  pen(L, loop(glass), 2.4, { wob: 0.4 });
  wash(L, cap, IRON, { blots: 2, lit: 0.6 });
  pen(L, loop(cap), 2);
  const cup = [[32, 128], [72, 128], [66, 138], [38, 138]];
  wash(L, cup, IRON, { blots: 0, lit: 0.6 });
  pen(L, loop(cup), 1.8);
  snow(L, quad([28, 76], [40, 66], [52, 57], 7), 5);
  const look = [scale, { edge: 0.8, loose: 0.35 }, { view: [0, 0, 150, 170], grain: 0.5 }];
  if (!lit) return sketch(L, "#4a546c", ...look);
  const out = warmed(finished(L, ...look), scale, [52, 108], 130, 0.4);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  const g = c.createRadialGradient(52, 112, 2, 52, 106, 34);
  for (const [t, col] of [[0, "#fff0c0"], [0.45, "#ffce6b"], [1, "#e09a4a"]]) g.addColorStop(t, col);
  c.fillStyle = g;
  for (const [a, b, m, n] of [[-20, -8, -14.5, -6], [-6, 6, -4.5, 4.5], [8, 20, 6, 14.5]]) {
    c.beginPath();
    c.moveTo(52 + a, 83);
    c.lineTo(52 + b, 83);
    c.lineTo(52 + n, 126);
    c.lineTo(52 + m, 126);
    c.fill();
  }
  flameAt(c, 52, 114, 0.8);
  return out;
};

// ---- the cat of the castle's stair. Seven poses of 130 x 90, her feet at y 82: six of her walk, then sitting and looking up ------------

export const CAT = { w: 130, h: 90, steps: 6 };
const FUR = "#2b2632";

function limbOf(L, a, b, c, w) {
  const line = [...quad(a, b, c, 8)];
  const shape = [...line.map(([x, y], i) => [x - w * (1 - i * 0.05), y]), ...line.map(([x, y], i) => [x + w * (1 - i * 0.05), y]).reverse()];
  shape.splice(line.length, 0, [c[0] + w + 3, c[1]], [c[0] + w + 3, c[1] + 2], [c[0] - w, c[1] + 2]);
  wash(L, line.length ? shape : [], FUR, { blots: 0, lit: 0.3, dark: 0.2 });
}

function head(L, x, y, up = 0) {
  const skull = ring(x, y, 12.5, 11, 20);
  const ears = [[[x - 10, y - 5], [x - 8, y - 17], [x - 1, y - 10]], [[x + 2, y - 10], [x + 8, y - 17], [x + 11, y - 5]]];
  for (const e of ears) wash(L, e, FUR, { blots: 0, lit: 0.3 });
  wash(L, skull, FUR, { blots: 1, lit: 0.35, dark: 0.15 });
  for (const e of ears) pen(L, e, 1.4, { passes: 1, wob: 0.2 });
  pen(L, ring(x, y, 12.5, 11, 20, -0.6, Math.PI + 0.6), 1.4, { passes: 1, wob: 0.3 });
  L.C.fillStyle = "#e8c15c";
  for (const d of [2, 9]) {
    trace(L.C, ring(x + d, y - 1 - up, 1.9, 2.3, 10));
    L.C.fill();
  }
  pen(L, [[x + 11, y + 4], [x + 21, y + 2]], 0.8, { passes: 1, a: 0.6 });
  pen(L, [[x + 11, y + 5], [x + 20, y + 7]], 0.8, { passes: 1, a: 0.6 });
}

function tail(L, line) {
  const p = [...line.map(([x, y]) => [x - 3, y]), ...line.map(([x, y]) => [x + 3, y + 1]).reverse()];
  wash(L, p, FUR, { blots: 0, lit: 0.3 });
  pen(L, loop(p), 1.3, { passes: 1, wob: 0.3 });
}

function walks(L, t) {
  const bob = Math.sin(t * TAU * 2) * 1.2;
  const step = (x, shift) => {
    const u = (t + shift) % 1;
    const on = u < 0.6;
    const at = on ? 11 - (22 * u) / 0.6 : -11 + (22 * (u - 0.6)) / 0.4;
    limbOf(L, [x, 54 + bob], [x + at * 0.3 + 2, 68], [x + at, 80 - (on ? 0 : Math.sin(((u - 0.6) / 0.4) * Math.PI) * 6)], 4);
  };
  step(38, 0.5);
  step(84, 0.25);
  tail(L, quad([30, 46 + bob], [10, 40], [16, 12 + Math.sin(t * TAU) * 3], 12));
  const body = [...quad([28, 44 + bob], [58, 32 + bob], [90, 40 + bob], 14), ...quad([96, 50 + bob], [62, 70 + bob], [30, 60 + bob], 14)];
  wash(L, body, FUR, { blots: 4, lit: 0.35, dark: 0.2 });
  pen(L, loop(body), 1.6, { wob: 0.4 });
  step(34, 0);
  step(88, 0.75);
  head(L, 101, 37 + bob);
}

function sits(L) {
  tail(L, quad([46, 76], [24, 84], [20, 66], 12));
  const body = [...quad([84, 44], [66, 40], [54, 62], 12), ...quad([50, 72], [50, 84], [66, 82], 8), [92, 82], ...quad([93, 80], [94, 62], [92, 46], 8)];
  wash(L, body, FUR, { blots: 4, lit: 0.35, dark: 0.2 });
  pen(L, loop(body), 1.6, { wob: 0.4 });
  pen(L, [[84, 60], [84, 81]], 1.2, { passes: 1, a: 0.6 });
  head(L, 89, 35, 2);
}

export function paintCat(scale) {
  const out = canvas(CAT.w * (CAT.steps + 1) * scale, CAT.h * scale);
  for (let k = 0; k <= CAT.steps; k++) {
    const L = layer(Math.max(3, scale), 871, [CAT.w, CAT.h]);
    if (k < CAT.steps) walks(L, k / CAT.steps);
    else sits(L);
    const picture = warmed(finished(L, scale, { edge: 0.7, loose: 0.3 }, { grain: 0.4 }), scale, [120, 0], 130, 0.14);
    out.getContext("2d").drawImage(picture, Math.round(k * CAT.w * scale), 0);
  }
  return out;
}

/** Flakes on nothing. The square fits onto itself on all sides. */
export const paintSnow = (count, big) => (scale) => {
  const size = 480;
  const out = canvas(size * scale, size * scale);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  const R = rng(881 + count);
  for (let i = 0; i < count; i++) {
    const [x, y, r, a] = [R.r(0, size), R.r(0, size), R.r(0.45, 1) * big, R.r(0.4, 0.9)];
    for (const dx of [-size, 0, size]) for (const dy of [-size, 0, size]) {
      const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
      g.addColorStop(0, `rgba(226,232,246,${a})`);
      g.addColorStop(0.5, `rgba(226,232,246,${a * 0.8})`);
      g.addColorStop(1, "rgba(226,232,246,0)");
      c.fillStyle = g;
      c.beginPath();
      c.ellipse(x + dx, y + dy, r, r * 0.86, i, 0, TAU);
      c.fill();
    }
  }
  return out;
};
