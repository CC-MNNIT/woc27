// Everything around the registration book: the shut book with its strap, on a jetty in the lake, the candle that burns
// down to the opening day, the cover that swings open, the pen, and the light of a team's window. No words are painted.

import { arc, canvas, hatch, layer, mix, pen, puddle, quad, rgba, TAU, trace, wash } from "../castle/tools.js";
import { lancet } from "../castle/buildings.js";
import { paintLayer } from "../castle/watercolour.js";

const LEATHER = "#5a2c2d";
const STRAP = "#7a4a30";
const BRASS = "#a1824c";
const WOOD = "#4a3c40";
const CANDLE = "#ffce6b";

const loop = (pts) => [...pts, pts[0]];
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const ring = (x, y, rx, ry, n = 30) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos((i / n) * TAU) * rx, y + Math.sin((i / n) * TAU) * ry]);
const finish = (L, scale, [w, h], look = {}) => paintLayer(L, scale, { edge: 1.2, loose: 0.6, ...look }, { view: [0, 0, w, h], grain: 0.8 });

/** A leather board with worn edges, two tooled lines and brass corners. */
function board(L, x, y, w, h) {
  const { C, R } = L;
  const r = 12;
  const p = [
    ...quad([x, y + r], [x, y], [x + r, y], 5), ...quad([x + w - r, y], [x + w, y], [x + w, y + r], 5),
    ...quad([x + w, y + h - r], [x + w, y + h], [x + w - r, y + h], 5), ...quad([x + r, y + h], [x, y + h], [x, y + h - r], 5),
  ];
  wash(L, p, LEATHER, { blots: 26, warm: 0.65, lit: 0.22, dark: 0.36, size: 0.5, pale: false });
  C.save();
  trace(C, p);
  C.clip();
  // scuffs and cracks where hands have worn it
  for (let k = 0; k < 90; k++) {
    const [cx, cy] = [R.r(x, x + w), R.r(y, y + h)];
    C.strokeStyle = rgba(R.pick(["#8d5a4a", "#2a1217", "#9a6c55"]), R.r(0.08, 0.26));
    C.lineWidth = R.r(0.6, 2.4);
    C.beginPath();
    C.moveTo(cx, cy);
    C.quadraticCurveTo(cx + R.r(-20, 20), cy + R.r(-8, 8), cx + R.r(-34, 34), cy + R.r(-18, 18));
    C.stroke();
  }
  C.lineJoin = "round";
  for (const [wide, a] of [[44, 0.14], [24, 0.2], [10, 0.3]]) {
    C.strokeStyle = `rgba(20,8,14,${a})`;
    C.lineWidth = wide;
    trace(C, p);
    C.stroke();
  }
  C.restore();
  pen(L, loop(p), 2.6, { wob: 0.8 });
  // tooled lines: a dark groove with a worn, lighter side
  for (const [d, w2] of [[24, 1.5], [32, 0.9]]) {
    const q = loop(box(x + d, y + d, w - d * 2, h - d * 2));
    C.strokeStyle = rgba("#a5765c", 0.4);
    C.lineWidth = 1.6;
    C.beginPath();
    q.forEach(([a, b], i) => (i ? C.lineTo(a + 1.6, b + 1.8) : C.moveTo(a + 1.6, b + 1.8)));
    C.stroke();
    pen(L, q, w2, { passes: 1, a: 0.75, gap: 0.06, wob: 0.5 });
  }
  return p;
}

function corner(L, x, y, sx, sy, size = 58) {
  const at = ([u, v]) => [x + u * size * sx, y + v * size * sy];
  const p = [[-0.06, -0.06], [1, -0.06], [0.94, 0.12], ...quad([0.86, 0.16], [0.52, 0.2], [0.42, 0.42], 6), ...quad([0.42, 0.42], [0.2, 0.52], [0.16, 0.86], 6), [0.12, 0.94], [-0.06, 1]].map(at);
  wash(L, p, BRASS, { blots: 5, warm: 0.8, lit: 0.45, dark: 0.5, size: 0.7 });
  hatch(L, p, 0.5, 5, 0.4);
  pen(L, loop(p), 1.8, { wob: 0.5 });
  for (const [u, v] of [[0.72, 0.03], [0.03, 0.72], [0.14, 0.14]]) {
    const [cx, cy] = at([u, v]);
    pen(L, ring(cx, cy, 3.6, 3.6, 10), 1.2, { passes: 1, wob: 0.2 });
  }
}

/** A strap that goes round the book, with a stitched edge and a brass buckle low down. */
function strap(L, x, y, w, h) {
  const { C, R } = L;
  C.fillStyle = "rgba(14,6,12,.42)";
  C.fillRect(x + 5, y, w + 5, h);
  const p = [];
  for (let v = 0; v <= 12; v++) p.push([x + R.r(-1, 1), y + (h * v) / 12]);
  for (let v = 12; v >= 0; v--) p.push([x + w + R.r(-1, 1), y + (h * v) / 12]);
  wash(L, p, STRAP, { blots: 14, warm: 0.8, lit: 0.4, dark: 0.5, size: 1.4 });
  pen(L, p.slice(0, 13), 2);
  pen(L, p.slice(13), 2.4);
  for (const s of [x + 7, x + w - 7]) for (let v = y + 8; v < y + h - 6; v += 11) pen(L, [[s, v], [s + R.r(-0.6, 0.6), v + 5.5]], 1.2, { passes: 1, a: 0.75, wob: 0.2, gap: 0 });
  const by = y + h * 0.79;
  const outer = box(x - 9, by, w + 18, 46);
  const inner = box(x + 3, by + 11, w - 6, 24);
  C.save();
  C.beginPath();
  for (const q of [outer, [...inner].reverse()]) {
    q.forEach(([a, b], i) => (i ? C.lineTo(a, b) : C.moveTo(a, b)));
    C.closePath();
  }
  C.fillStyle = BRASS;
  C.fill();
  C.clip();
  for (let k = 0; k < 7; k++) puddle(L, R.r(x - 9, x + w + 9), R.r(by, by + 46), 18, 14, R.pick(["#d8bb7c", "#6a5230", "#4b3a2c"]), 0.45);
  C.restore();
  pen(L, loop(outer), 1.9, { wob: 0.5 });
  pen(L, loop(inner), 1.5, { wob: 0.4, passes: 1 });
  pen(L, [[x + w / 2, by + 6], [x + w / 2 + 1, by + 40]], 3, { passes: 1, wob: 0.3, gap: 0 });
  for (let k = 1; k < 4; k++) pen(L, ring(x + w / 2, by + 52 + k * 17, 2.6, 3.2, 9), 1.5, { passes: 1, wob: 0.1 });
}

/** The jetty: old planks on posts, and the posts go down into the lake. */
function jetty(L, w, y, tall) {
  const { C, R } = L;
  const posts = tall ? [0.16, 0.82] : [0.08, 0.36, 0.66, 0.93];
  for (const u of posts) {
    const x = u * w;
    const p = [[x - 12, y + 26], [x - 14, y + 150], [x + 14, y + 150], [x + 12, y + 26]];
    wash(L, p, mix(WOOD, "#20263b", 0.35), { blots: 6, lit: 0.4 });
    hatch(L, p, 0.5, 5, 0.5);
    pen(L, [p[0], p[1]], 1.8);
    pen(L, [p[3], p[2]], 2.2);
  }
  const top = [[8, y], [w - 6, y - 2], [w - 2, y + 15], [3, y + 17]];
  wash(L, top, mix(WOOD, "#a08a7c", 0.3), { blots: 16, warm: 0.6, lit: 0.3, dark: 0.3, size: 2 });
  const face = [[3, y + 16], [w - 2, y + 14], [w - 5, y + 40], [7, y + 42]];
  wash(L, face, WOOD, { blots: 14, warm: 0.5, lit: 0.3, dark: 0.45, size: 1.4 });
  pen(L, loop(top), 1.8);
  pen(L, loop(face), 2.1);
  for (const v of [22, 29, 35]) pen(L, [[10, y + v + R.r(-1, 1)], [w - 8, y + v + R.r(-2, 1)]], 0.9, { passes: 1, a: 0.6, gap: 0.16 });
  for (let x = 60 + R.r(0, 40); x < w - 40; x += R.r(110, 190)) {
    pen(L, [[x, y], [x + 3, y + 16], [x + 2, y + 41]], 1.4, { passes: 1 });
    pen(L, ring(x + 14, y + 27, 2, 2, 8), 1.4, { passes: 1, wob: 0.1 });
  }
  // the posts lose themselves in the water
  C.save();
  C.globalCompositeOperation = "destination-out";
  const g = C.createLinearGradient(0, y + 60, 0, y + 146);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "#000");
  C.fillStyle = g;
  C.fillRect(0, y + 60, w, 120);
  C.restore();
  L.I.save();
  const k = L.I.createLinearGradient(0, y + 50, 0, y + 130);
  k.addColorStop(0, "rgba(0,0,0,0)");
  k.addColorStop(1, "#000");
  L.I.fillStyle = k;
  L.I.fillRect(0, y + 50, w, 130);
  L.I.restore();
}

/** The whole shut book. `tall` is for phones, where the candle stands in front of it. */
const shutBook = (tall) => (scale) => {
  const size = tall ? [420, 700] : [1120, 720];
  const [w] = size;
  const L = layer(Math.max(1.4, scale), tall ? 62 : 61, size);
  const { C } = L;
  const b = tall ? { x: 14, y: 18, w: 392, h: 536 } : { x: 34, y: 18, w: 748, h: 552 };
  const ground = b.y + b.h;
  jetty(L, w, ground - 2, tall);
  puddle(L, b.x + b.w / 2 + 14, ground + 5, b.w * 0.5, 6, "#0b0a14", 0.75, 10);
  // the pages behind the cover, seen a little from above
  const pages = [[b.x + 30, b.y + 4], [b.x + 40, b.y - 12], [b.x + b.w - 4, b.y - 13], [b.x + b.w - 8, b.y + 5]];
  wash(L, pages, "#cdbb95", { blots: 5, warm: 0.8, lit: 0.2, dark: 0.3 });
  for (const v of [2, 6, 10]) pen(L, [[b.x + 34, b.y - v], [b.x + b.w - 8, b.y - v - 1]], 0.8, { passes: 1, a: 0.6, gap: 0.14 });
  pen(L, pages, 1.5, { passes: 1 });
  board(L, b.x, b.y, b.w, b.h);
  // the spine, with raised bands
  const s = tall ? 26 : 40;
  C.fillStyle = "rgba(20,8,14,.34)";
  C.fillRect(b.x + s, b.y + 3, 7, b.h - 6);
  pen(L, [[b.x + s, b.y + 2], [b.x + s + 1, b.y + b.h - 2]], 1.6);
  for (let k = 1; k < 5; k++) {
    const y = b.y + (b.h * k) / 5;
    const band = [[b.x - 4, y - 8], [b.x + s, y - 7], [b.x + s, y + 7], [b.x - 4, y + 8]];
    wash(L, band, mix(LEATHER, "#8d5a4a", 0.25), { blots: 2, lit: 0.5, dark: 0.4 });
    pen(L, loop(band), 1.6, { passes: 1 });
  }
  corner(L, b.x + b.w, b.y, -1, 1, tall ? 44 : 58);
  corner(L, b.x + b.w, b.y + b.h, -1, -1, tall ? 44 : 58);
  strap(L, b.x + b.w * (tall ? 0.79 : 0.8), b.y - 9, tall ? 38 : 52, b.h + 14);
  return finish(L, scale, size);
};

export const paintShutWide = shutBook(false);
export const paintShutTall = shutBook(true);

/** The front cover alone, for the moment the book opens. */
export function paintCover(scale) {
  const size = [600, 640];
  const L = layer(Math.max(1.4, scale), 63, size);
  board(L, 10, 10, 580, 620);
  corner(L, 590, 10, -1, 1);
  corner(L, 590, 630, -1, -1);
  // a compass rose, pressed into the leather
  const [x, y] = [300, 320];
  const { C } = L;
  for (const [r, w] of [[118, 2], [108, 1.1], [44, 1.3]]) {
    C.strokeStyle = rgba("#a5765c", 0.4);
    C.lineWidth = 1.8;
    trace(C, ring(x + 1.6, y + 1.8, r, r, 60));
    C.stroke();
    pen(L, ring(x, y, r, r, 60), w, { passes: 1, a: 0.8, gap: 0.05, wob: 0.6 });
  }
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU - TAU / 4;
    const r = k % 2 ? 70 : 104;
    const tip = [x + Math.cos(a) * r, y + Math.sin(a) * r];
    const side = (d) => [x + Math.cos(a + d) * 22, y + Math.sin(a + d) * 22];
    const half = [[x, y], side(0.5), tip];
    C.fillStyle = rgba("#a5765c", 0.42);
    trace(C, half);
    C.fill();
    C.fillStyle = "rgba(24,8,14,.45)";
    trace(C, [[x, y], side(-0.5), tip]);
    C.fill();
    pen(L, [side(0.5), tip, side(-0.5)], 1.3, { passes: 1, a: 0.85, wob: 0.4 });
  }
  return finish(L, scale, size);
}

// ---- the candle: dish, wax and flame, so the wax can stand lower every day ---------------------------

export const MARKS = 14; // one ring in the wax for each day
const WAX = [70, 330];

export function paintDish(scale) {
  const size = [200, 96];
  const L = layer(Math.max(1.6, scale), 71, size);
  const { C } = L;
  puddle(L, 100, 84, 92, 9, "#0b0a14", 0.7, 9);
  const ear = ring(168, 46, 21, 18, 24);
  C.strokeStyle = "#7a6446";
  C.lineWidth = 8;
  trace(C, ear);
  C.stroke();
  pen(L, ring(168, 46, 26, 22, 26), 1.7, { passes: 1 });
  pen(L, ring(168, 46, 16, 13, 22), 1.5, { passes: 1 });
  const dish = [...quad([12, 52], [90, 76], [170, 50], 14), ...quad([152, 78], [90, 92], [30, 80], 12)];
  wash(L, dish, "#7a6446", { blots: 7, warm: 0.7, lit: 0.5, dark: 0.6 });
  hatch(L, dish, 0.6, 5, 0.5);
  pen(L, loop(dish), 2.1);
  const cup = [[54, 62], [58, 20], [122, 19], [126, 62], [90, 68]];
  wash(L, cup, "#8a734e", { blots: 4, warm: 0.7, lit: 0.5, dark: 0.6 });
  hatch(L, cup, 0.6, 5, 0.5);
  pen(L, loop(cup), 1.9);
  pen(L, arc(57, 123, 25, -2), 1.3, { passes: 1 });
  return finish(L, scale, size);
}

export function paintWax(scale) {
  const [w, h] = WAX;
  const L = layer(Math.max(1.6, scale), 72, WAX);
  const { C } = L;
  const body = [[10, h + 10], [9, 160], [10, 26], [14, 15], [24, 20], [36, 13], [50, 19], [58, 28], [60, 170], [60, h + 10]];
  wash(L, body, "#dcc89e", { blots: 12, warm: 0.9, lit: 0.18, dark: 0.36, size: 1.6 });
  hatch(L, body, 0.74, 7, 0.3);
  // a ring for each day: the longer ones are weeks
  const step = (h - 34) / MARKS;
  for (let k = 1; k < MARKS; k++) {
    const y = 28 + k * step;
    const line = arc(11, 59, y, -2.4);
    C.strokeStyle = rgba("#7a3a34", 0.4);
    C.lineWidth = k % 7 ? 1.6 : 4;
    C.beginPath();
    line.forEach(([a, b], i) => (i ? C.lineTo(a, b) : C.moveTo(a, b)));
    C.stroke();
    pen(L, line, k % 7 ? 0.8 : 1.3, { passes: 1, a: 0.36, wob: 0.3 });
  }
  pen(L, body, 1.9);
  for (const [x, y, n] of [[15, 19, 52], [53, 24, 84], [33, 17, 26]]) {
    const run = [[x - 5, y], [x - 4, y + n], [x, y + n + 9], [x + 5, y + n], [x + 5, y]];
    wash(L, run, "#ead8b0", { blots: 1, warm: 1, lit: 0.1, dark: 0.16 });
    pen(L, run, 1.3, { passes: 1, wob: 0.5 });
  }
  pen(L, [[35, 18], [36, 2]], 2.8, { passes: 1, wob: 0.2, gap: 0 });
  return finish(L, scale, [w, h]);
}

export function paintFlame(scale) {
  const size = [140, 160];
  const L = layer(Math.max(1.6, scale), 73, size);
  const { C } = L;
  const flame = [...quad([57, 122], [52, 86], [73, 44], 12), ...quad([73, 44], [92, 92], [82, 124], 12), ...quad([82, 124], [70, 136], [57, 122], 8)];
  C.fillStyle = CANDLE;
  trace(C, flame);
  C.fill();
  puddle(L, 70, 106, 8, 17, "#fff3cf", 1, 7);
  C.fillStyle = rgba("#6a7fa8", 0.5);
  trace(C, ring(70, 126, 6, 5, 12));
  C.fill();
  pen(L, loop(flame), 1.1, { passes: 1, a: 0.5 });
  const painted = finish(L, scale, size, { loose: 0.4 });
  // a breath of light behind it
  const out = canvas(painted.width, painted.height);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  const g = c.createRadialGradient(70, 94, 4, 70, 94, 66);
  g.addColorStop(0, rgba(CANDLE, 0.5));
  g.addColorStop(0.45, rgba(CANDLE, 0.16));
  g.addColorStop(1, rgba(CANDLE, 0));
  c.fillStyle = g;
  c.fillRect(0, 0, ...size);
  c.drawImage(painted, 0, 0, ...size);
  return out;
}

// ---- the pen --------------------------------------------------------------------------------------

/** A grey goose quill. The tip of its nib is at (14, 226). */
export function paintQuill(scale) {
  const size = [200, 240];
  const L = layer(Math.max(1.8, scale), 74, size);
  const { C, R } = L;
  const spine = quad([20, 216], [92, 120], [176, 14], 24);
  const side = (from, to, wide, sign) => {
    const out = [];
    for (let i = from; i <= to; i++) {
      const [x, y] = spine[i];
      const t = (i - from) / (to - from);
      const k = wide * Math.sin(Math.min(1, t * 1.25 + 0.12) * Math.PI * 0.62) * (1 - t * t * 0.75) * (i % 4 === 3 ? 0.76 : 1);
      out.push([x + 0.8 * k * sign, y + 0.6 * k * sign]);
    }
    return out;
  };
  for (const [wide, sign, col] of [[30, 1, "#8d92a3"], [21, -1, "#c9c3b6"]]) {
    const vane = [...spine.slice(8), ...side(8, 24, wide, sign).reverse()];
    wash(L, vane, col, { blots: 6, lit: 0.2, dark: 0.35, warm: 0.4 });
    for (let i = 9; i < 24; i++) {
      const [x, y] = spine[i];
      const k = wide * R.r(0.5, 0.9) * (1 - ((i - 8) / 16) ** 2 * 0.75);
      pen(L, [[x, y], [x + (0.8 * sign + 0.3) * k, y + (0.6 * sign - 0.5) * k]], 0.8, { passes: 1, a: 0.6, wob: 0.3 });
    }
    pen(L, side(8, 24, wide, sign), 1.5, { passes: 1, wob: 0.5 });
  }
  C.strokeStyle = "#e6dcc4";
  C.lineWidth = 4;
  C.beginPath();
  spine.forEach(([a, b], i) => (i ? C.lineTo(a, b) : C.moveTo(a, b)));
  C.stroke();
  pen(L, spine, 1.4, { wob: 0.3 });
  const nib = [[14, 226], [18, 211], [27, 210]];
  C.fillStyle = "#1a1522";
  trace(C, nib);
  C.fill();
  pen(L, loop(nib), 1.6, { passes: 1, wob: 0.2, gap: 0 });
  return finish(L, scale, size, { loose: 0.3 });
}

// ---- a team's window --------------------------------------------------------------------------------

/** The light of one window. The pane is 7 by 15 units in the middle of a 120 unit square. */
export function paintWindowLight(scale) {
  const out = canvas(120 * scale, 120 * scale);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  for (const [r, a] of [[60, 0.34], [30, 0.5], [14, 0.6]]) {
    const g = c.createRadialGradient(60, 60, 0, 60, 60, r);
    g.addColorStop(0, rgba(CANDLE, a));
    g.addColorStop(0.4, rgba(CANDLE, a * 0.36));
    g.addColorStop(1, rgba(CANDLE, 0));
    c.fillStyle = g;
    c.fillRect(0, 0, 120, 120);
  }
  const g = c.createLinearGradient(0, 68, 0, 52);
  g.addColorStop(0, "#fff0c2");
  g.addColorStop(1, "#ffc65c");
  c.fillStyle = g;
  lancet(c, 60, 67.5, 7.4, 15.4);
  c.fill();
  c.strokeStyle = "rgba(70,38,30,.75)";
  c.lineWidth = 0.7;
  c.beginPath();
  c.moveTo(60, 52);
  c.lineTo(60, 67.5);
  c.moveTo(56.3, 61.5);
  c.lineTo(63.7, 61.5);
  c.stroke();
  return out;
}
