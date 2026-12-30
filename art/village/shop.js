// The sponsors' shop: the crooked old building in the middle of the street, and its window from near by, in the pieces the page puts
// together: the roof over the window, its posts, the sill, the shelves, and what stands on them. docs/07-sponsors.md

import { chimney } from "../castle/buildings.js";
import { arc, canvas, hatch, layer, mix, pen, puddle, quad, rng, stones, TAU, trace, wash } from "../castle/tools.js";
import { beam, between, door, framed, onlyLight, PAPER, pane, ring, roof, snow, stoneFloor } from "./houses.js";
import { finished, reached, sketch, warmed } from "./tools.js";

const loop = (p) => [...p, p[0]];
const box = (x, y, w, h, R, j = 1.2) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]].map(([a, b]) => [a + R.r(-j, j), b + R.r(-j, j)]);
const line = (n, x0, x1, y) => Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, y]);
const GREEN = "#2c4a48";
const BRASS = "#b08a4a";
const OAK = "#7a5236";

// ---- frost -------------------------------------------------------------------------------------------

/** Ice needles that grow from a corner, `r` far. */
function needles(c, R, [cx, cy], [dx, dy], r, n, a = 0.55) {
  for (let i = 0; i < n; i++) {
    const turn = (R() * Math.PI) / 2;
    const far = R() ** 1.7 * r;
    const [x, y] = [cx + dx * Math.cos(turn) * far * 1.2, cy + dy * Math.sin(turn) * far];
    star(c, R, x, y, (1 - far / r) * r * 0.12 + 2.5, a * (1 - far / r) + 0.05);
  }
}
function star(c, R, x, y, size, a) {
  const turn = R() * TAU;
  c.strokeStyle = `rgba(220,232,250,${a})`;
  c.lineWidth = Math.max(0.8, size * 0.07);
  c.beginPath();
  for (let k = 0; k < 3; k++) {
    const [u, v] = [Math.cos(turn + (k * TAU) / 6), Math.sin(turn + (k * TAU) / 6)];
    c.moveTo(x - u * size, y - v * size);
    c.lineTo(x + u * size, y + v * size);
    for (const d of [-0.6, 0.6]) for (const side of [-1, 1]) {
      const [bx, by] = [x + u * size * d, y + v * size * d];
      const way = Math.sign(d);
      c.moveTo(bx, by);
      c.lineTo(bx + (u * 0.5 * way - v * 0.5 * side) * size * 0.4, by + (v * 0.5 * way + u * 0.5 * side) * size * 0.4);
    }
  }
  c.stroke();
}

/** One of the pieces the frost on the window is made of. Its edge is soft, and they lie over each other: 420 x 360, the middle is closed. */
export const paintFrost = (seed) => (scale) => {
  const [w, h] = [420, 360];
  const out = canvas(w * scale, h * scale);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  const R = rng(seed);
  c.fillStyle = "#28365a";
  c.fillRect(0, 0, w, h);
  for (let i = 0; i < 46; i++) {
    const [x, y, r] = [R.r(0, w), R.r(0, h), R.r(30, 110)];
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, R.pick(["rgba(150,176,214,.22)", "rgba(92,118,166,.3)", "rgba(24,32,60,.34)", "rgba(196,214,240,.12)"]));
    g.addColorStop(1, "rgba(80,100,150,0)");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (let i = 0; i < 90; i++) star(c, R, R.r(0, w), R.r(0, h), R.r(4, 26), R.r(0.12, 0.5));
  // soft all around, with a ragged edge
  c.globalCompositeOperation = "destination-in";
  c.filter = `blur(${26 * scale}px)`;
  c.fillStyle = "#000";
  trace(c, Array.from({ length: 60 }, (_, i) => {
    const t = (i / 60) * TAU;
    const k = R.r(0.86, 1.02);
    const [u, v] = [Math.cos(t), Math.sin(t)];
    const edge = 1 / Math.max(Math.abs(u) / (w / 2 - 44), Math.abs(v) / (h / 2 - 44));
    return [w / 2 + u * Math.min(edge, w * 0.5) * k, h / 2 + v * Math.min(edge, w * 0.5) * k];
  }));
  c.fill();
  return out;
};

/** What stays in the corners of the window. The corner is the top left one. */
export function paintCorner(scale) {
  const out = canvas(260 * scale, 170 * scale);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 120);
  g.addColorStop(0, "rgba(214,226,246,.75)");
  g.addColorStop(0.4, "rgba(200,216,242,.3)");
  g.addColorStop(1, "rgba(200,216,242,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 260, 170);
  needles(c, rng(31), [0, 0], [1, 1], 165, 190, 0.6);
  return out;
}

// ---- the building: 900 x 980, its doorstep at y 960. The window it shows is x 118 to 642, y 700 to 896 -------------

export const SHOP = { w: 900, h: 980 };
export const paintShop = (part) => (scale) => {
  const { w, h } = SHOP;
  const L = layer(Math.max(1.4, scale), 1201);
  L.lit = [];
  const { C, R } = L;
  const floors = [];
  const floor = (draw) => {
    const from = L.lit.length;
    draw();
    floors.push([from, L.lit.length]);
  };

  chimney(L, 196, 268, 44, 150, "#5b4147", -9);
  chimney(L, 560, 196, 40, 150, "#5b4147", 10);
  chimney(L, 604, 250, 32, 120, "#54404a", 14);

  // the ground floor
  stoneFloor(L, [[84, 610], [806, 606], [800, 960], [88, 960]], "#4e4b60");

  // the tower, leaning away from the house
  const lean = (y) => 724 + (620 - y) * 0.045;
  const shaft = [[lean(150) - 66, 150], [lean(150) + 68, 146], [lean(600) + 72, 600], [lean(600) + 40, 668], [lean(600), 700], [lean(600) - 42, 668], [lean(600) - 74, 600]];
  floor(() => {
    wash(L, shaft, "#5a566e", { blots: 16, lit: 0.45, dark: 0.6 });
    hatch(L, shaft, 0.66, 5, 0.5);
    stones(L, lean(300) - 54, 170, lean(300) + 20, 590, 34, 0.6);
    pen(L, loop(shaft), 2.6);
    for (const y of [330, 596]) {
      const x = lean(y);
      beam(L, [x - 80, y + 2], [x + 80, y - 2], 15, "#6a6478");
      snow(L, line(8, x - 76, x + 76, y - 8), 6);
    }
    for (const [y, tall] of [[196, 92], [404, 118]]) {
      const x = lean(y);
      const p = [...ring(x, y + 14, 26, 24, 10, Math.PI, TAU), [x + 25, y + tall], [x - 25, y + tall]];
      wash(L, p, "#1a1826", { blots: 0 });
      const bars = [[[x, y - 10], [x - 1, y + tall]], [[x - 26, y + tall * 0.42], [x + 26, y + tall * 0.42]], [[x - 26, y + tall * 0.72], [x + 26, y + tall * 0.72]]];
      for (const b of bars) pen(L, b, 1.4, { passes: 1, wob: 0.4 });
      pen(L, loop(p), 2.4);
      snow(L, line(5, x - 30, x + 30, y + tall + 3), 5);
      L.lit.push({ p, bars });
    }
    // its hat, bent at the tip
    const x = lean(150);
    const tip = [x + 74, 14];
    const hat = [...quad([x - 104, 168], [x - 34, 96], [x + 6, 26], 14), ...quad([x + 6, 26], [x + 30, -8], tip, 7), ...quad(tip, [x + 34, 40], [x + 50, 96], 7), ...quad([x + 50, 96], [x + 70, 136], [x + 106, 160], 8)];
    wash(L, hat, "#40325a", { blots: 12, warm: 0.6, lit: 0.5, dark: 0.65 });
    hatch(L, hat, 0.56, 5, 0.5, 1.1);
    for (let k = 1; k < 9; k++) pen(L, arc(x - 104 + k * 11, x + 104 - k * 9.5, 164 - k * 15, -5), 1, { passes: 1, a: 0.6, gap: 0.3 });
    pen(L, loop(hat), 2.5);
    snow(L, hat.slice(2, 16), 15, [0.7, 0.7]);
    snow(L, arc(x - 98, x + 98, 158, -8), 11);
    const ball = ring(tip[0] + 3, tip[1] + 3, 6, 6, 14);
    wash(L, ball, BRASS, { blots: 0 });
    pen(L, loop(ball), 1.5, { passes: 1, wob: 0.2 });
  });

  // the second floor and the roof
  floor(() => {
    const up = [[150, 322], [600, 312], [628, 448], [128, 454]];
    framed(L, up, "#75695f", 6);
    for (const u of [0.2, 0.36, 0.53, 0.69]) pane(L, between(up, u, 0.2, u + 0.11, 0.8), 2, 3);
    roof(L, quad([96, 340], [186, 262], [236, 108], 14), quad([652, 326], [566, 244], [520, 92], 14), "#6b3433", 13);
    const ridge = quad([230, 108], [380, 134], [526, 90], 16);
    C.strokeStyle = "#7d4a44";
    C.lineWidth = 13;
    C.beginPath();
    ridge.forEach((q, i) => (i ? C.lineTo(...q) : C.moveTo(...q)));
    C.stroke();
    pen(L, ridge.map(([x, y]) => [x, y - 7]), 2.5, { over: 6 });
    snow(L, ridge.map(([x, y]) => [x, y - 5]), 13);
    for (const [x, y, s] of [[290, 300, 1], [452, 294, 1.12]]) {
      const face = [[x - 40 * s, y - 72 * s], [x + 40 * s, y - 74 * s], [x + 42 * s, y + 6], [x - 42 * s, y + 8]];
      wash(L, face, "#75695f", { blots: 5 });
      pen(L, loop(face), 1.9);
      pane(L, [[x - 23 * s, y - 60 * s], [x + 23 * s, y - 61 * s], [x + 23 * s, y - 8], [x - 23 * s, y - 7]], 2, 2);
      wash(L, [[x - 44 * s, y - 64 * s], [x, y - 116 * s], [x + 44 * s, y - 66 * s]], "#54485a", { blots: 2 });
      const cap = [...quad([x - 62 * s, y - 58 * s], [x - 22 * s, y - 96 * s], [x + 6, y - 152 * s], 10), ...quad([x + 6, y - 152 * s], [x + 26 * s, y - 98 * s], [x + 62 * s, y - 61 * s], 10), [x + 46 * s, y - 56 * s], [x + 2, y - 110 * s], [x - 46 * s, y - 54 * s]];
      wash(L, cap, "#29404f", { blots: 6, lit: 0.5 });
      hatch(L, cap, 0.58, 5, 0.5);
      pen(L, loop(cap), 2.2);
      snow(L, cap.slice(2, 20), 11);
    }
  });

  // the first floor hangs over, with a bay in its middle
  floor(() => {
    const up = [[76, 452], [668, 444], [676, 612], [68, 618]];
    framed(L, up, "#6c5f62", 8);
    for (const u of [0.055, 0.18, 0.715, 0.84]) pane(L, between(up, u, 0.2, u + 0.095, 0.8), 2, 3);
    const bay = [[258, 462], [484, 458], [496, 606], [246, 610]];
    wash(L, bay, "#7a6a58", { blots: 9, warm: 0.6, lit: 0.4, dark: 0.4 });
    pen(L, loop(bay), 2.4);
    for (const [a, b] of [[0.05, 0.27], [0.32, 0.68], [0.73, 0.95]]) pane(L, between(bay, a, 0.2, b, 0.84), b - a > 0.3 ? 4 : 2, 3);
    const lid = [...quad([232, 470], [270, 442], [300, 426], 6), ...quad([446, 422], [474, 440], [512, 464], 6)];
    wash(L, lid, "#3d5049", { blots: 5, lit: 0.5 });
    pen(L, loop(lid), 2.2);
    snow(L, [...lid.slice(1, 7), ...lid.slice(7, 13)], 10);
    for (const x of [276, 370, 466]) beam(L, [x, 612], [x + (370 - x) * 0.16, 642], 10);
  });

  // the shopfront: a small roof, the name board, the window, its foot
  const front = box(100, 640, 560, 318, R);
  wash(L, front, GREEN, { blots: 18, warm: 0.3, lit: 0.3, dark: 0.45 });
  pen(L, loop(front), 2.4);
  const board = box(94, 662, 572, 32, R);
  wash(L, board, mix(GREEN, "#101c22", 0.3), { blots: 6 });
  pen(L, loop(board), 2);
  C.strokeStyle = BRASS;
  C.lineWidth = 1.6;
  trace(C, box(104, 667, 552, 22, R, 0.4));
  C.stroke();
  roof(L, quad([72, 662], [84, 650], [116, 630], 6), quad([688, 660], [676, 648], [644, 628], 6), "#6b3433", 3);
  snow(L, line(24, 74, 686, 660), 8);
  const glass = [[118, 700], [642, 700], [642, 896], [118, 896]];
  wash(L, glass, "#28365a", { blots: 24, warm: 0.05, lit: 0.12, dark: 0.3 });
  L.frost = glass;
  pen(L, loop(glass), 2.6);
  for (const x of [118, 642]) beam(L, [x, 694], [x, 902], 11, "#1f3836");
  beam(L, [92, 904], [668, 904], 13, "#35524f");
  snow(L, line(26, 98, 662, 897), 8);
  for (let x = 128; x < 640; x += 64) {
    const p = box(x, 918, 54, 28, R, 0.6);
    pen(L, loop(p), 1.2, { passes: 1, a: 0.7 });
  }

  // the door, and a round window over it
  door(L, 732, 960, 92, 190, "#6b3433");
  const eye = ring(732, 730, 21, 21, 22);
  wash(L, eye, "#1a1826", { blots: 0 });
  pen(L, loop(eye), 2.4);
  L.lit.push({ p: eye, bars: [[[711, 730], [753, 730]], [[732, 709], [732, 751]]] });
  floors[2][1] = L.lit.length;
  snow(L, line(8, 676, 790, 954), 7);

  // over the door, on an iron arm: a star that went out long ago
  beam(L, [806, 716], [880, 712], 6, "#4a4754");
  pen(L, quad([806, 750], [846, 746], [860, 716], 8), 2.2, { passes: 1 });
  for (const x of [832, 866]) pen(L, [[x, 716], [x, 732]], 2, { passes: 1, wob: 0.3 });
  const sign = Array.from({ length: 10 }, (_, i) => [849 + Math.sin((i * TAU) / 10) * (i % 2 ? 15 : 33), 762 - Math.cos((i * TAU) / 10) * (i % 2 ? 15 : 33)]);
  wash(L, sign, BRASS, { blots: 4, lit: 0.5 });
  pen(L, loop(sign), 2.2);
  snow(L, line(6, 810, 876, 709), 6);

  for (let x = 80; x < w - 90; x += 9) puddle(L, x, h - 19, 14, 5, "#0b0c18", 0.5, 4);
  const look = [scale, { edge: 1.2, loose: 0.6 }, { view: [0, 0, w, h], grain: 0.7 }];
  const ice = (picture, a) => {
    const c = picture.getContext("2d");
    c.save();
    c.scale(scale, scale);
    trace(c, L.frost);
    c.clip();
    const F = rng(77);
    c.globalAlpha = a;
    for (let i = 0; i < 260; i++) star(c, F, F.r(118, 642), F.r(700, 896), F.r(2, 9), F.r(0.15, 0.55));
    for (const [x, dx] of [[118, 1], [642, -1]]) for (const [y, dy] of [[700, 1], [896, -1]]) needles(c, F, [x, y], [dx, dy], 74, 70, 0.6);
    c.restore();
    return picture;
  };
  if (part === "ink") return ice(sketch(L, PAPER, ...look), 0.5);
  const lamp = [70, 760];
  const n = Number(part.at(-1)); // windows-1 to windows-3, from the ground up
  if (n) return onlyLight(finished(L, ...look), scale, L.lit.slice(...floors[3 - n]));
  const painted = ice(warmed(finished(L, ...look), scale, lamp, 640, 0.55), 1);
  if (part === "near") return reached(painted, scale, lamp, 380, 1);
  if (part === "mid") return reached(painted, scale, lamp, 720, 2);
  return painted;
};

// ---- the window from near by --------------------------------------------------------------------------

/** Parts that the page stretches to the size of the window. `w` is 1320, or 420 for phones. */
export const FRONT = { top: 120, foot: 120, shelf: 220 };
export const paintTop = (w) => (scale) => {
  const h = FRONT.top;
  const L = layer(Math.max(1.5, scale), 1301 + (w > 700 ? 0 : 1));
  const { C, R } = L;
  const board = box(34, 50, w - 68, 66, R);
  wash(L, board, "#263f3e", { blots: Math.round(w / 90), warm: 0.4, lit: 0.35 });
  pen(L, loop(board), 2.4, { over: 5 });
  C.strokeStyle = BRASS;
  C.lineWidth = 1.8;
  trace(C, box(48, 63, w - 96, 43, R, 0.6));
  C.stroke();
  for (const x of [62, w - 62]) {
    const knob = ring(x, 84, 4.5, 4.5, 12);
    wash(L, knob, BRASS, { blots: 0 });
    pen(L, loop(knob), 1.2, { passes: 1, wob: 0.2 });
  }
  roof(L, quad([4, 52], [24, 32], [66, 10], 8), quad([w - 4, 51], [w - 24, 31], [w - 66, 9], 8), "#6b3433", 4);
  snow(L, line(Math.round(w / 32), 8, w - 8, 50), 12);
  snow(L, line(Math.round(w / 32), 64, w - 64, 9), 10);
  // icicles
  for (let x = R.r(30, 60); x < w - 30; x += R.r(24, 90)) {
    const [t, y] = [R.r(2, 4), R.r(9, 24)];
    const p = [[x - t, 54], [x + t, 54], [x + R.r(-0.6, 0.6), 54 + y]];
    wash(L, p, "#b4c0da", { blots: 0, lit: 0.3, dark: 0.1 });
    pen(L, loop(p), 1, { passes: 1, a: 0.6, wob: 0.2 });
  }
  return warmed(finished(L, scale, { edge: 1, loose: 0.5 }, { view: [0, 0, w, h], grain: 0.5 }), scale, [40, 120], 460, 0.36);
};

export const paintFoot = (w) => (scale) => {
  const h = FRONT.foot;
  const L = layer(Math.max(1.5, scale), 1311 + (w > 700 ? 0 : 1));
  const { R } = L;
  const wall = box(26, 24, w - 52, h - 20, R);
  wash(L, wall, "#54546a", { blots: Math.round(w / 60), lit: 0.4, dark: 0.4 });
  // rows of stone
  for (let y = 34, k = 0; y < h; y += 28, k++) for (let x = 26 - (k % 2) * 34; x < w - 30; ) {
    const long = R.r(52, 96);
    const p = box(Math.max(28, x), y, Math.min(long, w - 28 - x) - 5, 24, R, 1.6);
    if (R() < 0.4) wash(L, p, R.pick(["#5f5c74", "#4a4c64", "#66606e"]), { blots: 2 });
    pen(L, loop(p), 1.2, { passes: 1, a: 0.6, wob: 0.8 });
    x += long;
  }
  pen(L, [wall[0], wall[3]], 2.4);
  pen(L, [wall[1], wall[2]], 2.4);
  beam(L, [8, 15], [w - 8, 15], 21, "#35524f");
  snow(L, line(Math.round(w / 26), 14, w - 14, 5), 12);
  return warmed(finished(L, scale, { edge: 1, loose: 0.5 }, { view: [0, 0, w, h], grain: 0.5 }), scale, [40, 0], 480, 0.3);
};

export const paintPost = (scale) => {
  const L = layer(Math.max(1.5, scale), 1321);
  beam(L, [18, -10], [18, 410], 30, "#1f3836");
  for (const x of [10, 26]) pen(L, [[x, 0], [x, 400]], 1, { passes: 1, a: 0.6 });
  return finished(L, scale, { edge: 0.8, loose: 0.3 }, { view: [0, 0, 36, 400], grain: 0.5 });
};

/** The back of one shelf, packed with old wand boxes, and its board. */
export const paintShelf = (w, seed) => (scale) => {
  const h = FRONT.shelf;
  const L = layer(Math.max(1.5, scale), seed);
  const { C, R } = L;
  const cols = ["#6b3f38", "#7a5a3c", "#4a4a56", "#5a3a4a", "#80663f", "#3f5250", "#8a5a40"];
  wash(L, box(-6, -6, w + 12, h + 12, R), "#3a2728", { blots: Math.round(w / 40), warm: 0.9, lit: 0.2, dark: 0.3 });
  for (let x = R.r(-24, 0); x < w; ) {
    const wide = R.r(48, 66);
    const up = R.r(0.55, 0.96) * (h - 34);
    let col = R.pick(cols);
    if (R() < 0.12) {
      x += wide * 0.6;
      continue;
    }
    for (let y = h - 38; y > h - 20 - up; y -= 17.5) {
      if (R() < 0.3) col = R.pick(cols);
      const o = R.r(-2.5, 2.5);
      const p = box(x + o, y, wide - 4, 16, R, 0.7);
      wash(L, p, mix(col, "#2a1a1e", R.r(0.1, 0.42)), { blots: 1, lit: 0.4, dark: 0.4 });
      C.fillStyle = "rgba(232,218,188,.7)";
      C.fillRect(x + o + wide * 0.32, y + 4.5, wide * 0.27, 6.5);
      pen(L, loop(p), 1.1, { passes: 1, a: 0.9, wob: 0.3 });
    }
    x += wide;
  }
  // the shade of the shelf above
  const g = C.createLinearGradient(0, 0, 0, 60);
  g.addColorStop(0, "rgba(14,8,16,.72)");
  g.addColorStop(1, "rgba(14,8,16,0)");
  C.fillStyle = g;
  C.fillRect(0, 0, w, 60);
  beam(L, [-6, h - 11], [w + 6, h - 11], 20, OAK);
  const out = finished(L, scale, { edge: 0.9, loose: 0.4 }, { view: [0, 0, w, h], grain: 0.5 });
  const c = out.getContext("2d");
  c.save();
  c.scale(scale, scale);
  c.globalCompositeOperation = "soft-light";
  c.fillStyle = "rgba(255,190,104,.3)";
  c.fillRect(0, 0, w, h);
  // dim, so that what stands in front of them is seen first
  c.globalCompositeOperation = "source-over";
  c.fillStyle = "rgba(30,14,20,.36)";
  c.fillRect(0, 0, w, h - 21);
  c.restore();
  return warmed(out, scale, [w / 2, h * 0.7], w * 0.6, 0.2);
};

/** The label of a box. Nothing else may lie on it. */
function label(L, x, y, w, h) {
  const { C, R } = L;
  const p = [];
  const n = Math.max(4, Math.round(w / 34));
  for (let i = 0; i <= n; i++) p.push([x + (w * i) / n, y + R.r(-1.4, 1.4)]);
  for (let i = 1; i < 4; i++) p.push([x + w + R.r(-1.5, 1.5), y + (h * i) / 4]);
  for (let i = n; i >= 0; i--) p.push([x + (w * i) / n, y + h + R.r(-1.4, 1.4)]);
  for (let i = 3; i > 0; i--) p.push([x + R.r(-1.5, 1.5), y + (h * i) / 4]);
  C.fillStyle = "rgba(16,10,18,.4)";
  trace(C, p.map(([a, b]) => [a + 1, b + 3]));
  C.fill();
  C.fillStyle = "#f1e5c8";
  trace(C, p);
  C.fill();
  L.I.fillStyle = "#000";
  trace(L.I, p);
  L.I.fill();
  C.save();
  trace(C, p);
  C.clip();
  for (const [a, b] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) puddle(L, a, b, 34, 13, "#c9ae86", 0.32, 7);
  C.restore();
  pen(L, loop(p), 1.3, { wob: 0.5 });
}

const shade = (L, x, y, w, h) => {
  L.C.fillStyle = "rgba(12,8,14,.45)";
  L.C.fillRect(x, y, w, h);
};
const soft = [{ edge: 0.8, loose: 0.35 }];

/** Prizes and goodies: a trunk with straps. 340 x 190, its label x 28 to 312, y 41 to 176. */
export const paintTrunk = (col, seed) => (scale) => {
  const [w, h] = [340, 190];
  const L = layer(Math.max(1.8, scale), seed);
  const { R } = L;
  shade(L, 8, 14, w - 10, h - 15);
  const b = box(10, 26, w - 20, h - 28, R);
  wash(L, b, col, { blots: 8, warm: 0.6, lit: 0.45, dark: 0.45 });
  pen(L, loop(b), 2.2, { over: 3 });
  const lid = [[5, 36], [6, 16], ...quad([12, 8], [w / 2, -1], [w - 12, 8], 10), [w - 6, 16], [w - 5, 36]];
  wash(L, lid, mix(col, "#1a1420", 0.16), { blots: 6, warm: 0.6, lit: 0.5 });
  pen(L, loop(lid), 2.2);
  for (const x of [14, w - 25]) {
    const s = box(x, 7, 11, h - 10, R, 0.6);
    wash(L, s, "#3a2726", { blots: 0, lit: 0.45 });
    pen(L, loop(s), 1.2, { passes: 1 });
    const buckle = box(x - 2, 27, 15, 12, R, 0.5);
    wash(L, buckle, BRASS, { blots: 0 });
    pen(L, loop(buckle), 1.3, { passes: 1, wob: 0.3 });
  }
  for (const [x, dx] of [[10, 1], [w - 10, -1]]) {
    const c = [[x, h - 2], [x + dx * 26, h - 2], [x, h - 28]];
    wash(L, c, BRASS, { blots: 0 });
    pen(L, loop(c), 1.3, { passes: 1 });
  }
  label(L, 28, 41, w - 56, h - 55);
  return warmed(finished(L, scale, ...soft, { view: [0, 0, w, h], grain: 0.4 }), scale, [w / 2, h], 260, 0.12);
};

/** Credits and licences: a box with a lid. 240 x 160, its label x 13 to 227, y 34 to 151. */
export const paintBox = (col, seed) => (scale) => {
  const [w, h] = [240, 160];
  const L = layer(Math.max(2, scale), seed);
  const { R } = L;
  shade(L, 6, 12, w - 8, h - 13);
  const b = box(7, 18, w - 14, h - 20, R);
  wash(L, b, col, { blots: 7, warm: 0.6, lit: 0.42, dark: 0.45 });
  pen(L, loop(b), 2, { over: 3 });
  const lid = box(3, 4, w - 6, 26, R);
  wash(L, lid, mix(col, "#efe0b9", 0.13), { blots: 5, warm: 0.6, lit: 0.5 });
  pen(L, loop(lid), 2, { over: 3 });
  // a ribbon, tied on the lid
  const at = w - 46;
  const band = box(at - 5, 4, 10, 26, R, 0.4);
  wash(L, band, "#c9ae86", { blots: 0 });
  pen(L, loop(band), 1, { passes: 1 });
  label(L, 14, 35, w - 28, h - 45);
  return warmed(finished(L, scale, ...soft, { view: [0, 0, w, h], grain: 0.4 }), scale, [w / 2, h], 200, 0.12);
};

/** Community and media: a jar of sweets. 200 x 164, its label x 11 to 189, y 38 to 145. */
export const paintJar = (col, seed) => (scale) => {
  const [w, h] = [200, 164];
  const L = layer(Math.max(2, scale), seed);
  const { C, R } = L;
  shade(L, 8, 30, w - 10, h - 31);
  const b = [[18, 23], ...quad([9, 27], [5, 31], [5, 42], 5), ...quad([5, h - 14], [5, h - 2], [18, h - 2], 5), ...quad([w - 18, h - 2], [w - 5, h - 2], [w - 5, h - 14], 5), ...quad([w - 5, 42], [w - 5, 31], [w - 9, 27], 5), [w - 18, 23]];
  wash(L, b, mix(col, "#efe0b9", 0.18), { blots: 9, warm: 0.6, lit: 0.5, dark: 0.35 });
  C.save();
  trace(C, b);
  C.clip();
  for (let i = 0; i < 120; i++) {
    const [x, y, r] = [R.r(4, w - 4), R() < 0.35 ? R.r(30, 44) : R.r(h - 24, h - 2), R.r(4.5, 7.5)];
    C.fillStyle = mix(col, R.pick(["#f3d9a0", "#8a3a3a", "#d8a777", "#46606a"]), R.r(0.2, 0.7));
    trace(C, ring(x, y, r, r, 14));
    C.fill();
    if (R() < 0.5) pen(L, ring(x, y, r, r, 10), 0.8, { passes: 1, a: 0.6 });
  }
  C.fillStyle = "rgba(255,246,220,.4)";
  C.fillRect(9, 40, 4, h - 60);
  C.restore();
  pen(L, loop(b), 2.1);
  const cork = box(20, 3, w - 40, 22, R);
  wash(L, cork, "#8a6446", { blots: 4, warm: 0.7, lit: 0.6 });
  pen(L, loop(cork), 1.9);
  label(L, 12, 39, w - 24, h - 58);
  return warmed(finished(L, scale, ...soft, { view: [0, 0, w, h], grain: 0.4 }), scale, [w / 2, h], 180, 0.12);
};

/** The glass case for the main sponsor: 900 x 190, lined with velvet and lit from inside. */
export const paintCase = (scale) => {
  const [w, h] = [900, 190];
  const L = layer(Math.max(1.6, scale), 1351);
  const { R } = L;
  shade(L, 6, 14, w - 8, h - 16);
  const b = box(16, 14, w - 32, h - 36, R, 0.6);
  wash(L, b, "#4a2f4a", { blots: 18, warm: 0.7, lit: 0.3, dark: 0.45 });
  for (let x = 40; x < w - 30; x += R.r(26, 52)) pen(L, quad([x, 22], [x + R.r(-9, 9), 90], [x + R.r(-6, 6), h - 26], 8), 1, { passes: 1, a: 0.35 }); // folds
  pen(L, loop(b), 2.4);
  const pad = [...quad([70, h - 30], [w / 2, h - 52], [w - 70, h - 30], 16), [w - 60, h - 20], [60, h - 20]];
  wash(L, pad, "#6b3433", { blots: 8, lit: 0.5 });
  pen(L, loop(pad), 1.6);
  for (const x of [11, w - 21]) {
    const s = box(x, 10, 10, h - 26, R, 0.4);
    wash(L, s, BRASS, { blots: 2 });
    pen(L, loop(s), 1.3, { passes: 1 });
  }
  beam(L, [4, 9], [w - 4, 9], 15, "#8a6236");
  beam(L, [0, h - 11], [w, h - 11], 20, "#6b4430");
  const out = finished(L, scale, { edge: 0.8, loose: 0.35 }, { view: [0, 0, w, h], grain: 0.4 });
  const c = out.getContext("2d");
  c.save();
  c.scale(scale, scale);
  c.beginPath();
  c.rect(21, 17, w - 42, h - 40);
  c.clip();
  c.globalCompositeOperation = "screen";
  for (const [x, k] of [[w * 0.16, 0.5], [w / 2, 0.3], [w * 0.84, 0.5]]) {
    const g = c.createRadialGradient(x, h * 0.5, 0, x, h * 0.5, 190);
    g.addColorStop(0, `rgba(255,190,98,${k})`);
    g.addColorStop(1, "rgba(255,180,90,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
  c.globalCompositeOperation = "source-over";
  for (const [x, wide] of [[50, 34], [104, 12], [w - 190, 44]]) {
    c.fillStyle = "rgba(235,240,255,.1)";
    trace(c, [[x, h - 24], [x + 96, 17], [x + 96 + wide, 17], [x + wide, h - 24]]);
    c.fill();
  }
  c.restore();
  return out;
};

/** The paper with the main sponsor's logo in the glass case. 560 x 130, all of it is label. */
export const paintLabel = (scale) => {
  const L = layer(Math.max(1.6, scale), 1361);
  label(L, 6, 5, 548, 116);
  return finished(L, scale, ...soft, { view: [0, 0, 560, 130], grain: 0.4 });
};

/** The wand that floats in the glass case, with a glow of its own. 260 x 150. */
export const paintFloating = (scale) => {
  const L = layer(Math.max(2.4, scale), 1371);
  const { C, R } = L;
  const [a, e] = [[40, 112], [214, 42]];
  const at = (t) => [a[0] + (e[0] - a[0]) * t, a[1] + (e[1] - a[1]) * t];
  beam(L, a, e, 6, "#7a5236");
  beam(L, a, at(0.3), 11, "#4a2c2a");
  for (const t of [0.02, 0.15, 0.3]) {
    const k = ring(...at(t), 6.5, 8, 14);
    wash(L, k, BRASS, { blots: 0 });
    pen(L, loop(k), 1.2, { passes: 1, wob: 0.2 });
  }
  C.fillStyle = "#fff0c0";
  for (let i = 0; i < 15; i++) {
    const [x, y, r] = [e[0] + R.r(-26, 32), e[1] + R.r(-30, 26), R.r(1.6, 5)];
    trace(C, Array.from({ length: 8 }, (_, k) => [x + Math.sin((k * TAU) / 8) * (k % 2 ? r * 0.5 : r * 2), y - Math.cos((k * TAU) / 8) * (k % 2 ? r * 0.5 : r * 2)]));
    C.fill();
  }
  const out = finished(L, scale, { edge: 0.6, loose: 0.2 }, { view: [0, 0, 260, 150], grain: 0.3 });
  const c = out.getContext("2d");
  c.scale(scale, scale);
  c.globalCompositeOperation = "destination-over";
  const g = c.createRadialGradient(e[0] - 4, e[1] + 4, 0, e[0] - 4, e[1] + 4, 42);
  g.addColorStop(0, "rgba(255,214,130,.8)");
  g.addColorStop(1, "rgba(255,190,98,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, 260, 150);
  return out;
};

// ---- the shopkeeper's own things, for the shelf with the letter: each 300 x 180, standing on the lower edge --------------

function bottle(L, x, w, h, neck, col, glow) {
  const y = 176;
  const { C, R } = L;
  const round = neck < 0.3;
  const top = y - h;
  const n = w * 0.17;
  const p = round
    ? [[x - n, top], [x - n, y - w * 0.98], ...ring(x, y - w * 0.5, w / 2, w / 2, 26, -Math.PI / 2 - 0.35, -Math.PI / 2 + 0.35 - TAU).slice(1, -1), [x + n, y - w * 0.98], [x + n, top]]
    : [[x - n, top], [x - n, top + h * 0.22], [x - w / 2, top + h * 0.42], [x - w / 2, y], [x + w / 2, y], [x + w / 2, top + h * 0.42], [x + n, top + h * 0.22], [x + n, top]];
  wash(L, p, mix(col, "#20283c", 0.35), { blots: 3, lit: 0.4, dark: 0.3 });
  C.save();
  trace(C, p);
  C.clip();
  const level = y - (round ? w * 0.62 : h * 0.44);
  C.fillStyle = col;
  C.fillRect(x - w, level, w * 2, h);
  const g = C.createRadialGradient(x, y - w * 0.4, 0, x, y - w * 0.4, w * 0.6);
  g.addColorStop(0, glow);
  g.addColorStop(1, "rgba(255,255,255,0)");
  C.fillStyle = g;
  C.fillRect(x - w, level, w * 2, h);
  for (let i = 0; i < 5; i++) {
    C.fillStyle = "rgba(255,250,225,.6)";
    trace(C, ring(x + R.r(-w * 0.3, w * 0.3), R.r(level + 4, y - 6), R.r(1.2, 3), R.r(1.2, 3), 9));
    C.fill();
  }
  C.fillStyle = "rgba(255,250,230,.35)";
  C.fillRect(x - w * 0.32, y - h * 0.36, w * 0.08, h * 0.26);
  C.restore();
  pen(L, [[x - w * 0.42, level], [x + w * 0.42, level]], 1, { passes: 1, a: 0.6 });
  pen(L, loop(p), 1.9);
  const cork = box(x - n - 1.5, top - 9, n * 2 + 3, 12, R, 0.5);
  wash(L, cork, "#8a6446", { blots: 1 });
  pen(L, loop(cork), 1.4, { passes: 1 });
}

function books(L, x, y, list) {
  for (const [w, h, col, dx] of list) {
    const p = box(x + dx, y - h, w, h, L.R, 0.9);
    wash(L, p, col, { blots: 4, warm: 0.5, lit: 0.45, dark: 0.4 });
    for (const t of [0.12, 0.2, 0.84]) {
      L.C.fillStyle = "rgba(196,156,84,.85)";
      L.C.fillRect(x + dx + w * t, y - h + 1.5, 3, h - 3);
    }
    pen(L, loop(p), 1.8, { over: 2 });
    y -= h;
  }
  return y;
}

function candleOn(L, x, y, h) {
  const wax = [[x - 8, y - h + 3], [x - 3, y - h - 1], [x + 4, y - h + 2], [x + 8, y - h], [x + 8, y], [x - 8, y]];
  wash(L, wax, "#e2d2ac", { blots: 2, lit: 0.3, dark: 0.3 });
  pen(L, loop(wax), 1.5, { passes: 1, wob: 0.4 });
  pen(L, quad([x + 5, y - h + 4], [x + 6, y - h * 0.6], [x + 4, y - h * 0.4], 5), 1, { passes: 1, a: 0.6 });
  const dish = [[x - 17, y - 6], [x + 17, y - 6], [x + 12, y], [x - 12, y]];
  wash(L, dish, BRASS, { blots: 0, lit: 0.6 });
  pen(L, loop(dish), 1.4, { passes: 1, wob: 0.3 });
  pen(L, [[x, y - h], [x, y - h - 6]], 1.8, { passes: 1, wob: 0 });
}

const THINGS = [
  // potions
  (L) => {
    bottle(L, 58, 74, 128, 0.2, "#4f7a5a", "rgba(190,240,170,.55)");
    bottle(L, 226, 66, 106, 0.2, "#7a4a86", "rgba(236,180,250,.5)");
    bottle(L, 132, 50, 158, 0.5, "#a8542f", "rgba(255,200,120,.6)");
    bottle(L, 180, 36, 92, 0.5, "#3f6c8a", "rgba(170,220,250,.55)");
    bottle(L, 276, 30, 74, 0.5, "#a88a2f", "rgba(255,236,150,.6)");
  },
  // books with a candle, and an hourglass. The wick ends at (92, 34)
  (L) => {
    const y = books(L, 18, 176, [[150, 28, "#5a2f33", 0], [136, 22, "#2f4a4a", 8], [142, 26, "#4a3f63", -2]]);
    candleOn(L, 92, y, 60);
    const [x, top] = [232, 64];
    for (const at of [top, 170]) beam(L, [x - 38, at], [x + 38, at], 11, "#6b4430");
    for (const d of [-31, 31]) beam(L, [x + d, top], [x + d, 170], 6, OAK);
    const g = [...quad([x - 24, top + 6], [x - 24, 112], [x - 3, 117], 8), ...quad([x - 3, 117], [x - 24, 124], [x - 24, 164], 8), ...quad([x + 24, 164], [x + 24, 124], [x + 3, 117], 8), ...quad([x + 3, 117], [x + 24, 112], [x + 24, top + 6], 8)];
    wash(L, g, "#6a7a92", { blots: 2, lit: 0.6, dark: 0.2 });
    for (const p of [[[x - 19, 100], [x + 19, 100], [x + 2, 116], [x - 2, 116]], [[x - 22, 163], [x - 12, 146], [x, 138], [x + 12, 147], [x + 22, 163]]]) {
      wash(L, p, "#d8a95a", { blots: 1 });
      pen(L, loop(p), 0.9, { passes: 1, a: 0.6 });
    }
    pen(L, loop(g), 1.7);
  },
  // a crystal ball, and a small cauldron
  (L) => {
    const x = 88;
    const foot = [[x - 40, 176], [x - 26, 150], [x + 26, 150], [x + 40, 176]];
    wash(L, foot, BRASS, { blots: 3, lit: 0.5 });
    pen(L, loop(foot), 1.8);
    const ball = ring(x, 96, 58, 58, 44);
    wash(L, ball, "#5a5a92", { blots: 10, lit: 0.5, dark: 0.5 });
    const { C } = L;
    C.save();
    trace(C, ball);
    C.clip();
    for (const [a, b, r, col] of [[x + 6, 104, 46, "rgba(206,176,255,.6)"], [x - 14, 84, 30, "rgba(160,214,255,.5)"], [x - 22, 72, 12, "rgba(255,255,255,.75)"]]) {
      const g = C.createRadialGradient(a, b, 0, a, b, r);
      g.addColorStop(0, col);
      g.addColorStop(1, "rgba(200,200,255,0)");
      C.fillStyle = g;
      C.fillRect(0, 0, 300, 180);
    }
    C.restore();
    for (let k = 0; k < 3; k++) pen(L, quad([x - 40 + k * 8, 100 + k * 12], [x, 84 + k * 18], [x + 38 - k * 7, 96 + k * 14], 10), 1, { passes: 1, a: 0.35 });
    pen(L, loop(ball), 2.1);
    const c = 222;
    const pot = [[c - 56, 98], ...quad([c - 62, 120], [c - 58, 168], [c, 170], 10), ...quad([c, 170], [c + 58, 168], [c + 62, 120], 10), [c + 56, 98]];
    wash(L, pot, "#3b3a48", { blots: 8, lit: 0.55, dark: 0.5 });
    hatch(L, pot, 0.6, 5, 0.5);
    pen(L, loop(pot), 2.1);
    for (const d of [-34, 34]) beam(L, [c + d, 160], [c + d * 1.15, 176], 8, "#3b3a48");
    const brew = ring(c, 98, 56, 12, 30);
    wash(L, brew, "#5f8f5a", { blots: 4, lit: 0.6 });
    for (const [a, b, r] of [[-26, -5, 8], [6, -9, 11], [30, -4, 7], [-6, -20, 5], [18, -30, 4]]) {
      const p = ring(c + a, 98 + b, r, r, 16);
      wash(L, p, "#8fbf7a", { blots: 0, lit: 0.6 });
      pen(L, loop(p), 1.1, { passes: 1, wob: 0.2 });
    }
    pen(L, loop(brew), 1.9);
  },
  // more books, and a small owl that has fallen asleep on them
  (L) => {
    const y = books(L, 130, 176, [[150, 26, "#2f4a4a", 0], [134, 22, "#6b3433", 9]]);
    for (const [x, w, h, col, tilt] of [[24, 26, 132, "#4a3f63", 0], [52, 22, 116, "#80663f", 0], [76, 28, 140, "#5a2f33", 9]]) {
      const p = [[x + tilt, 176 - h], [x + w + tilt, 176 - h], [x + w, 176], [x, 176]];
      wash(L, p, col, { blots: 4, lit: 0.45, dark: 0.4 });
      for (const t of [0.14, 0.8]) pen(L, [[x + tilt * (1 - t), 176 - h * (1 - t)], [x + w + tilt * (1 - t), 176 - h * (1 - t)]], 2, { passes: 1 });
      pen(L, loop(p), 1.8);
    }
    const x = 204;
    const body = [...ring(x, y - 40, 33, 42, 30)];
    wash(L, body, "#9a7a58", { blots: 9, warm: 0.6, lit: 0.5, dark: 0.4 });
    pen(L, loop(body), 2);
    for (let r = 0; r < 3; r++) for (let k = -1; k <= 1; k++) pen(L, arc(x + k * 13 - 6, x + k * 13 + 6, y - 30 + r * 10, -4), 1.1, { passes: 1, a: 0.7 });
    for (const d of [-1, 1]) {
      const wing = [...quad([x + d * 24, y - 58], [x + d * 40, y - 34], [x + d * 24, y - 6], 9), ...quad([x + d * 24, y - 6], [x + d * 18, y - 34], [x + d * 24, y - 58], 9)];
      wash(L, wing, "#6e523c", { blots: 3, lit: 0.4 });
      pen(L, loop(wing), 1.5);
      const eye = ring(x + d * 12, y - 58, 12, 12, 18);
      wash(L, eye, "#d9c39a", { blots: 0 });
      pen(L, loop(eye), 1.3, { passes: 1, wob: 0.3 });
      pen(L, arc(x + d * 12 - 7, x + d * 12 + 7, y - 58, -4), 2, { passes: 1, wob: 0.3 });
      const tuft = [[x + d * 10, y - 74], [x + d * 26, y - 92], [x + d * 27, y - 62]];
      wash(L, tuft, "#6e523c", { blots: 0, lit: 0.4 });
      pen(L, loop(tuft), 1.5, { passes: 1 });
    }
    const beak = [[x - 4, y - 52], [x + 4, y - 52], [x, y - 43]];
    wash(L, beak, "#d8a777", { blots: 0 });
    pen(L, loop(beak), 1.2, { passes: 1, wob: 0.2 });
  },
];
export const paintThings = (k) => (scale) => {
  const L = layer(Math.max(1.8, scale), 1401 + k);
  THINGS[k](L);
  return warmed(finished(L, scale, ...soft, { view: [0, 0, 300, 180], grain: 0.4 }), scale, [150, 90], 240, 0.16);
};

/** The letter to the next sponsor, open, with the marks of its folds. 420 x 190. The seal is a picture of its own. */
export const paintLetter = (scale) => {
  const [w, h] = [420, 190];
  const L = layer(Math.max(1.8, scale), 1421);
  const { C, R } = L;
  shade(L, 16, 16, w - 26, h - 18);
  const p = [];
  for (let i = 0; i <= 12; i++) p.push([14 + ((w - 28) * i) / 12, 10 + R.r(-2, 2)]);
  for (let i = 1; i < 6; i++) p.push([w - 14 + R.r(-2.5, 2.5), 10 + ((h - 18) * i) / 6]);
  for (let i = 12; i >= 0; i--) p.push([10 + ((w - 20) * i) / 12, h - 7 + R.r(-2, 2)]);
  for (let i = 5; i > 0; i--) p.push([14 + R.r(-2.5, 2.5), 10 + ((h - 18) * i) / 6]);
  C.fillStyle = "#f4e9ce";
  trace(C, p);
  C.fill();
  C.save();
  trace(C, p);
  C.clip();
  for (const [y, a] of [[68, 0.2], [128, 0.24]]) {
    const g = C.createLinearGradient(0, y - 16, 0, y + 14);
    g.addColorStop(0, "rgba(150,116,70,0)");
    g.addColorStop(0.5, `rgba(150,116,70,${a})`);
    g.addColorStop(0.54, "rgba(255,250,232,.5)");
    g.addColorStop(1, "rgba(255,250,232,0)");
    C.fillStyle = g;
    C.fillRect(0, y - 16, w, 30);
  }
  for (const [x, y] of [[14, 10], [w - 14, 10], [14, h - 8], [w - 14, h - 8]]) puddle(L, x, y, 58, 20, "#c9ae86", 0.4, 8);
  C.restore();
  pen(L, loop(p), 1.7, { wob: 0.7 });
  return finished(L, scale, ...soft, { view: [0, 0, w, h], grain: 0.4 });
};

/** Red wax with a wand and a star pressed into it. 110 x 110. */
export const paintWax = (scale) => {
  const L = layer(Math.max(3, scale), 1431);
  const { C, R } = L;
  const p = Array.from({ length: 26 }, (_, i) => [55 + Math.cos((i / 26) * TAU) * R.r(43, 50), 54 + Math.sin((i / 26) * TAU) * R.r(42, 49)]);
  C.fillStyle = "rgba(40,14,16,.4)";
  trace(C, p.map(([x, y]) => [x + 1, y + 4]));
  C.fill();
  wash(L, p, "#8a2f33", { blots: 6, warm: 0.4, lit: 0.55, dark: 0.45 });
  pen(L, loop(p), 1.8);
  const rim = ring(55, 54, 33, 33, 34);
  pen(L, loop(rim), 1.6, { passes: 1, wob: 0.4 });
  C.strokeStyle = "rgba(255,190,170,.5)";
  C.lineWidth = 2;
  C.beginPath();
  C.arc(55, 55, 34, 2.6, 4.4);
  C.stroke();
  beam(L, [40, 71], [62, 45], 5, "#5a1c22");
  const s = Array.from({ length: 8 }, (_, k) => [66 + Math.sin((k * TAU) / 8) * (k % 2 ? 3.4 : 12), 39 - Math.cos((k * TAU) / 8) * (k % 2 ? 3.4 : 12)]);
  wash(L, s, "#5a1c22", { blots: 0 });
  pen(L, loop(s), 1.2, { passes: 1, wob: 0.2 });
  return finished(L, scale, { edge: 0.8, loose: 0.3 }, { view: [0, 0, 110, 110], grain: 0.3 });
};

/** A quill in an ink pot. 120 x 190. */
export const paintQuill = (scale) => {
  const L = layer(Math.max(2, scale), 1441);
  const vane = [...quad([44, 140], [34, 70], [84, 8], 14), ...quad([84, 8], [92, 66], [52, 138], 14)];
  wash(L, vane, "#e6dcc6", { blots: 5, lit: 0.4, dark: 0.35 });
  for (let t = 0.12; t < 0.9; t += 0.085) {
    const [x, y] = [48 + t * 34, 134 - t * 118];
    pen(L, [[x, y], [x - 13, y - 9]], 0.9, { passes: 1, a: 0.5 });
    pen(L, [[x, y], [x + 11, y - 16]], 0.9, { passes: 1, a: 0.5 });
  }
  pen(L, loop(vane), 1.7);
  pen(L, quad([46, 158], [50, 90], [83, 12], 14), 2);
  const pot = [[20, 150], [32, 142], [62, 142], [74, 150], [80, 186], [14, 186]];
  wash(L, pot, "#33405c", { blots: 4, lit: 0.55, dark: 0.4 });
  pen(L, loop(pot), 1.9);
  const lip = box(30, 134, 34, 10, L.R, 0.5);
  wash(L, lip, BRASS, { blots: 0 });
  pen(L, loop(lip), 1.4, { passes: 1 });
  return warmed(finished(L, scale, ...soft, { view: [0, 0, 120, 190], grain: 0.4 }), scale, [60, 90], 160, 0.14);
};

/** The plank under the window that takes the letter's place when the shelves are full. 520 x 74. */
export const paintInvite = (scale) => {
  const L = layer(Math.max(1.8, scale), 1451);
  for (const x of [70, 450]) for (let k = 0; k < 2; k++) pen(L, ring(x, 6 + k * 8, k ? 2.4 : 4.4, 6, 12), 2.2, { passes: 1, wob: 0.2 });
  const p = [[8, 18], [512, 15], [514, 68], [10, 70]];
  wash(L, p, "#6b4a34", { blots: 12, warm: 0.7, lit: 0.4, dark: 0.35 });
  for (const y of [32, 46, 58]) pen(L, [[18, y], [500, y - 2]], 0.9, { passes: 1, a: 0.45, gap: 0.2 });
  pen(L, loop(p), 2.3, { over: 5 });
  snow(L, line(18, 14, 506, 16), 6);
  return finished(L, scale, ...soft, { view: [0, 0, 520, 74], grain: 0.5 });
};
