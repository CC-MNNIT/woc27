// The owlery for a laptop. Behind everything the night, then the far wall, then what hangs and stands in the room, and
// in front the broad sill with the writing slope. The page puts its questions on the left, and the open letter on the slope.

import { canvas, mix, pen, quad, TAU, trace, wash } from "../castle/tools.js";
import { burn } from "../climb/floor.js";
import { finish, light, loop, shadow, sheet, STONES, timber } from "../climb/tools.js";
import { lantern } from "../people/wall.js";
import { space } from "./space.js";
import { arch, courses, envelope, eyes, feather, hole, ivy, owl, paintNight, scroll, straw } from "./wall.js";

/** What every layer covers: the page and a margin, because they may shift against each other. */
export const BOX = [-40, -30, 2000, 1390];
const S = space({ eye: [960, 580] });
const A = { x: 1284, foot: 742, w: 400, h: 500 };
const B = { x: 1808, foot: 742, w: 250, h: 478 };
export const MOON = [1306, 366, 56];
const FLAME = [1590, 470];
const CANDLE = [612, 1010];

// Every layer is lit by the same lamps
const LAMPS = [
  [...FLAME, 820, "#ffa95c", 1.5],
  [...FLAME, 260, "#ffcf8c", 0.75],
  [A.x, 560, 520, "#8fb0ee", 0.42],
  [B.x, 560, 380, "#8fb0ee", 0.36],
  [CANDLE[0], CANDLE[1], 820, "#ff9f58", 0.9, 0.95],
];
const DARK = "#3f4569";

export const paintSky = (scale) => paintNight(scale, { box: [960, 150, 1000, 640], moon: MOON, hills: 580 });

export function oakRing(L, S, W) {
  const { R } = L;
  // the ring of oak that carries the roof
  shadow(L, [...S.course(-60, W + 60, 40), ...S.course(-60, W + 60, 126).reverse()], 0.75, 14);
  for (let x = -50; x < W + 60; x += 118) {
    const [x0, x1] = [x, x + 54];
    const v = S.bend(x, 74);
    const end = [[x0, v - 8], [x1, v - 8], [x1, v + 36], [x0, v + 36]];
    wash(L, end, "#7a604d", { blots: 3, warm: 0.7 });
    pen(L, loop(end), 1.9);
    pen(L, Array.from({ length: 11 }, (_, k) => [(x0 + x1) / 2 + Math.cos((k / 10) * TAU) * 14, v + 14 + Math.sin((k / 10) * TAU) * 10]), 1, { passes: 1, a: 0.6 });
  }
  const oak = [...S.course(-60, W + 60, -60), ...S.course(-60, W + 60, 76).reverse()];
  wash(L, oak, "#76594a", { blots: 40, warm: 0.7, lit: 0.05, dark: 0.1, size: 0.8 });
  pen(L, loop(oak), 2.3);
  for (let i = 0; i < W / 21; i++) {
    const x = R.r(-40, W - 100);
    pen(L, S.course(x, x + R.r(60, 190), R.r(-20, 68)), 0.9, { passes: 1, a: 0.5, gap: 0.1 });
  }
  for (let x = 240; x < W; x += 470) pen(L, [[x, S.bend(x, -20)], [x + 3, S.bend(x, 26)], [x - 5, S.bend(x, 26)], [x, S.bend(x, 76)]], 1.8, { passes: 1 });
}

export function paintWall(scale) {
  const L = sheet(scale, 920, BOX);
  courses(L, S, { x0: -60, x1: 1980, y0: 60, y1: 1010, calm: [110, 420, 840, 1010] });

  arch(L, S, A);
  arch(L, S, B);

  const kids = (kind, s, o) => (x, y) => owl(L, x, y + 2, s, kind, o);
  hole(L, S, 905, 372, 92, 112, kids("little", 0.92, { eyes: "shut", low: 5 }));
  hole(L, S, 950, 526, 88, 108, (x, y) => {
    envelope(L, x - 12, y - 30, 78, 46, -0.42, { back: false });
    envelope(L, x + 10, y - 25, 82, 48, 0.3, { wax: "#7a2f30" });
  });
  hole(L, S, 892, 694, 104, 130, kids("barn", 1.16, { look: -0.6, turn: -0.7 }));
  hole(L, S, 1590, 346, 86, 104, (x, y) => eyes(L, x, y - 50, 1, 0.4), { perch: false });
  hole(L, S, 734, 340, 88, 106, kids("tawny", 0.86, { eyes: "half", low: 3 }));
  hole(L, S, 44, 420, 80, 110, (x, y) => eyes(L, x + 6, y - 50, 0.95, 0.8));

  ivy(L, [[1975, 880], [1948, 700], [1962, 520], [1936, 380], [1880, 262], [1800, 226]], { n: 120, size: 12, spread: 20 });

  // the floor behind the sill
  const back = S.course(-60, 1980, 1000);
  const floor = [...back, [1980, 1170], [-60, 1170]];
  wash(L, floor, "#5d4a40", { blots: 40, warm: 0.6, lit: 0.05, dark: 0.1, size: 0.12 });
  for (let k = -16; k <= 16; k++) pen(L, [[960 + k * 92, S.bend(960 + k * 92, 1000)], [960 + k * 150, 1180]], 1.5, { passes: 1, a: 0.8 });
  shadow(L, [...back.map(([x, y]) => [x, y - 10]), ...back.slice().reverse().map(([x, y]) => [x, y + 30])], 0.7, 12);
  straw(L, 0, 1920, 1050, 260, 40, { drop: 0.1, high: 44 });

  oakRing(L, S, 1920);

  const done = finish(L, scale);
  light(done, DARK, [...LAMPS, [910, 560, 300, "#c9a98c", 0.34], [800, 300, 240, "#a79cb4", 0.3]]);
  const c = done.c;
  halo(c, FLAME, 460, 0.42);
  halo(c, CANDLE, 340, 0.36);
  c.save();
  c.globalCompositeOperation = "source-atop";
  let g = c.createLinearGradient(-40, 0, 1960, 0);
  for (const [t, a] of [[0, 0.7], [0.1, 0.3], [0.3, 0.12], [0.5, 0], [0.88, 0], [1, 0.5]]) g.addColorStop(t, `rgba(11,11,24,${a})`);
  c.fillStyle = g;
  c.fillRect(...BOX);
  g = c.createLinearGradient(0, 880, 0, 1180);
  g.addColorStop(0, "rgba(9,9,20,0)");
  g.addColorStop(1, "rgba(9,9,20,.7)");
  c.fillStyle = g;
  c.fillRect(...BOX);
  c.restore();
  return done.out;
}

/** The breath of light around a flame, on the wall behind it. */
export function halo(c, [x, y], r, a) {
  const { canvas: all } = c;
  const shape = canvas(all.width, all.height);
  shape.getContext("2d").drawImage(all, 0, 0);
  c.save();
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.clip();
  c.globalCompositeOperation = "overlay"; // the ink stays dark
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (let k = 0; k <= 8; k++) g.addColorStop(k / 8, `rgba(255,186,104,${Math.min(1, a * 1.5) * Math.pow(1 - k / 8, 1.7)})`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  // not in the openings, where there is no wall
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "destination-in";
  c.drawImage(shape, 0, 0);
  c.restore();
}

export function crossbeam(L, W, y) {
  const { C } = L;
  timber(L, -60, y, W + 60, y + 54, "#7a5d49");
  C.fillStyle = "rgba(8,8,16,.4)";
  C.fillRect(-60, y + 36, W + 120, 20);
  C.fillStyle = "rgba(230,206,176,.16)";
  C.fillRect(-60, y + 1, W + 120, 8);
  for (let x = 330; x < W; x += 640) {
    pen(L, [[x, y + 4], [x + 16, y + 16], [x + 6, y + 30], [x + 20, y + 50]], 1.4, { passes: 1 });
    pen(L, [[x + 60, y + 18], [x + 74, y + 24], [x + 60, y + 30], [x + 47, y + 24], [x + 60, y + 18]], 1.3, { passes: 1 });
  }
}

/** A lantern on a chain from the beam at `top`. (x, y) is its flame. */
export function hang(L, x, flame, s, top) {
  const y = flame + 32 * s;
  for (let v = top + 58; v < y - 102 * s; v += 17) pen(L, Array.from({ length: 11 }, (_, k) => [x + Math.cos((k / 10) * TAU) * (v % 34 < 17 ? 4.5 : 2.4), v + 8 + Math.sin((k / 10) * TAU) * 10.5]), 2, { passes: 1, wob: 0.2, gap: 0 });
  const wrap = [[x - 15, top - 4], [x + 15, top - 4], [x + 16, top + 60], [x - 16, top + 60]];
  wash(L, wrap, "#4a4754", { blots: 3, lit: 0.4 });
  pen(L, loop(wrap), 1.8);
  return lantern(L, x, y, s);
}

/** What hangs in the room: the beam with three owls, and the lantern on its chain. */
export function paintNear(scale) {
  const L = sheet(scale, 931, BOX);
  crossbeam(L, 1920, 142);
  owl(L, 1010, 144, 1.16, "eared", { look: -0.7, turn: -0.5 });
  owl(L, 1092, 143, 0.98, "tawny", { eyes: "shut", tilt: 0.12 });
  owl(L, 1764, 143, 1.22, "snowy", { look: -0.8, turn: -0.8 });
  shadow(L, [[-60, 196], [1980, 196], [1980, 210], [-60, 210]], 0.35, 6);
  straw(L, 960, 1160, 147, 26, 34, { drop: 0.5 });
  straw(L, 1700, 1830, 147, 18, 34, { drop: 0.5 });

  const flame = hang(L, ...FLAME, 2, 142);

  const done = finish(L, scale);
  light(done, DARK, [...LAMPS, [1050, 90, 300, "#dcb898", 0.62], [1764, 90, 240, "#dcc4b0", 0.5]]);
  burn(done.c, flame, 1.8);
  return done.out;
}

/** The broad sill in front, its top at `y`, on carved blocks. Returns how high a point on it is seen. */
export function ledge(L, W, y, drop = 34) {
  const { C, R } = L;
  // this side of the round wall curves the other way
  const N = (x, v) => v - drop * ((x - W / 2) / (W / 2 + 40)) ** 2;
  const band = (x0, x1, y0, y1) => {
    const n = Math.max(2, Math.round((x1 - x0) / 26));
    const q = Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n);
    return [...q.map((x) => [x, N(x, y0)]), ...q.slice().reverse().map((x) => [x, N(x, y1)])];
  };
  const row = (y0, y1, wide, tone, o = {}) => {
    for (let x = -60 - R.r(0, 80); x < W + 60; ) {
      const w = R.r(...wide);
      const p = band(x, x + w, y0, y1);
      wash(L, p, mix(tone, R.pick(STONES), R.r(0.1, 0.6)), { blots: 6, lit: 0.12, dark: 0.18, warm: 0.45, ...o });
      const n = p.length / 2;
      C.fillStyle = "rgba(232,222,208,.16)";
      trace(C, [...p.slice(0, n), ...p.slice(0, n).map(([a, b]) => [a, b + 5]).reverse()]);
      C.fill();
      C.fillStyle = "rgba(9,8,16,.34)";
      trace(C, [...p.slice(n), ...p.slice(n).map(([a, b]) => [a, b - 7]).reverse()]);
      C.fill();
      pen(L, loop(p), 1.9, { wob: 0.8, gap: 0.05 });
      x += w;
    }
  };
  // carved blocks under the ledge
  for (let x = -20; x < W + 60; x += 132) {
    const b = N(x, y + 176);
    const p = [[x, b - 10], [x + 58, b - 10], [x + 56, b + 26], ...quad([x + 56, b + 26], [x + 30, b + 66], [x + 3, b + 28], 8)];
    wash(L, p, mix("#7d7886", R.pick(STONES), R.r(0, 0.5)), { blots: 3 });
    pen(L, loop(p), 2);
  }
  row(y + 110, y + 178, [150, 270], "#86808c");
  row(y + 86, y + 114, [180, 320], "#9a949d");
  row(y, y + 88, [190, 330], "#b4aba9", { lit: 0.08, dark: 0.08 });
  shadow(L, band(-60, W + 60, y + 90, y + 106), 0.4, 5);
  return N;
}

/** The writing slope: where its board and the letter lie. */
export const SLOPE = { l: 985, r: 1785, top: 610, foot: 1112, in: 26 };

/** The broad sill in front, and everything on it. */
export function paintFront(scale) {
  const L = sheet(scale, 947, BOX);
  const { R } = L;
  const N = ledge(L, 1920, 1086);

  // the slope stands on the sill
  const { l, r, top, foot, in: inn } = SLOPE;
  shadow(L, [[l - 10, foot - 40], [r + 40, foot - 40], [r + 70, foot + 44], [l + 20, foot + 44]], 0.75, 18);
  const cheek = [[r - inn, top + 4], [r - inn + 34, top + 40], [r + 40, foot + 6], [r, foot + 22]];
  wash(L, cheek, "#5a4236", { blots: 6, warm: 0.7 });
  pen(L, loop(cheek), 2);
  const board = [[l + inn, top], [r - inn, top], [r, foot], [l, foot]];
  wash(L, board, "#8a6549", { blots: 26, warm: 0.8, lit: 0.1, dark: 0.16, size: 0.22, pale: false });
  const at = (u, v) => [l + inn * (1 - v) + (r - l - 2 * inn * (1 - v)) * u, top + (foot - top) * v];
  for (const u of [0.24, 0.5, 0.77]) pen(L, [at(u, 0), at(u + 0.002, 0.5), at(u, 1)], 1.8, { passes: 1 });
  for (let k = 0; k < 90; k++) {
    const [u, v] = [R.r(0.01, 0.99), R.r(0, 0.85)];
    pen(L, [at(u, v), at(u + R.r(-0.004, 0.004), v + 0.07), at(u + R.r(-0.004, 0.004), v + R.r(0.1, 0.15))], 0.9, { passes: 1, a: 0.5, gap: 0.1 });
  }
  pen(L, loop(board), 2.4);
  const edge = (p, tone) => {
    wash(L, p, tone, { blots: 9, warm: 0.8, lit: 0.12, dark: 0.18, size: 0.7 });
    pen(L, loop(p), 2.1);
  };
  edge([[l + inn - 12, top - 14], [r - inn + 12, top - 14], [r - inn + 13, top + 14], [l + inn - 13, top + 14]], "#7d5b43");
  shadow(L, [at(0, 0.95), at(1, 0.95), at(1, 1), at(0, 1)], 0.5, 8);
  edge([[l - 14, foot - 12], [r + 12, foot - 12], [r + 14, foot + 24], [l - 16, foot + 24]], "#8c674b");
  for (let k = 0; k < 18; k++) {
    const x = R.r(l, r - 130);
    pen(L, [[x, foot + R.r(-4, 18)], [x + R.r(50, 130), foot + R.r(-4, 18)]], 0.9, { passes: 1, a: 0.5 });
  }
  for (const x of [l + 4, r - 6]) pen(L, Array.from({ length: 9 }, (_, k) => [x + Math.cos((k / 8) * TAU) * 5, foot + 6 + Math.sin((k / 8) * TAU) * 5]), 1.8, { passes: 1 });

  candle(L, CANDLE[0], CANDLE[1] + 22);
  // ink, a quill, a stick of wax
  inkwell(L, 1862, 1118);
  // letters that came tonight, on the left
  bundle(L, 196, 1106);
  scroll(L, 372, 1118, 150, 15, -0.05, "#cdb58c", "#2f4568");
  envelope(L, 470, 1132, 120, 40, 0.05, { back: false });
  feather(L, 640, 1140, 96, -0.25);
  feather(L, 860, 1126, 74, 0.2, "#8a7360");
  straw(L, -40, 620, 1128, 110, 46, { drop: 0.25, high: 26, at: (x) => N(x, 0) });
  straw(L, 600, 1960, 1160, 70, 38, { drop: 0.3, high: 34, at: (x) => N(x, 0) });
  straw(L, -40, 1960, 1188, 60, 44, { drop: 0.9, high: 8, at: (x) => N(x, 0) });
  owl(L, 66, 1112, 1.3, "little", { look: 0.8, turn: 0.8 });

  for (const [x, long] of [[34, 165], [98, 96], [392, 70], [1846, 110], [1912, 175]]) ivy(L, [[x, N(x, 1186)], [x + 8, 1220], [x - 6, 1220 + long * 0.5], [x + 5, 1210 + long]], { n: 30 + long / 3, size: 12, spread: 22 });

  const done = finish(L, scale);
  light(done, DARK, [...LAMPS, [1400, 800, 620, "#ffb878", 0.6], [130, 1040, 300, "#c9a184", 0.5]]);
  const c = done.c;
  burn(c, CANDLE, 0.9);
  c.save();
  c.globalCompositeOperation = "source-atop";
  let g = c.createLinearGradient(-40, 0, 1960, 0);
  for (const [t, a] of [[0, 0.5], [0.2, 0.2], [0.45, 0], [1, 0.1]]) g.addColorStop(t, `rgba(11,11,24,${a})`);
  c.fillStyle = g;
  c.fillRect(...BOX);
  g = c.createLinearGradient(0, 1170, 0, 1330);
  g.addColorStop(0, "rgba(14,17,36,0)");
  g.addColorStop(1, "rgba(14,17,36,.8)");
  c.fillStyle = g;
  c.fillRect(...BOX);
  c.restore();
  return done.out;
}

/** A stub of a candle in a dish. (x, y) is the foot of its flame. */
export function candle(L, x, y) {
  const { C } = L;
  const dish = Array.from({ length: 24 }, (_, k) => [x + Math.cos((k / 24) * TAU) * 52, y + 84 + Math.sin((k / 24) * TAU) * 13]);
  shadow(L, dish, 0.7, 10, 0, 10);
  wash(L, dish, "#8a6a42", { blots: 4, warm: 0.8, lit: 0.4, dark: 0.4 });
  pen(L, loop(dish), 1.9);
  pen(L, Array.from({ length: 12 }, (_, k) => [x + 58 + Math.cos(k * 0.6) * 11, y + 82 + Math.sin(k * 0.6) * 10]), 2.4, { passes: 1, wob: 0.3 });
  const wax = [[x - 19, y + 80], [x - 20, y + 14], [x - 13, y + 5], [x + 2, y + 9], [x + 14, y + 4], [x + 20, y + 13], [x + 19, y + 44], [x + 25, y + 58], [x + 22, y + 82], [x, y + 87]];
  wash(L, wax, "#e9d5a8", { blots: 3, warm: 0.9, lit: 0.1, dark: 0.3, pale: false });
  pen(L, loop(wax), 1.8, { wob: 0.4 });
  for (const [u, v, l] of [[-12, 16, 26], [6, 14, 38], [14, 18, 18]]) pen(L, [[x + u, y + v], [x + u + 1, y + v + l], [x + u - 3, y + v + l + 5], [x + u - 4, y + v + l - 2]], 1, { passes: 1, a: 0.6, wob: 0.2 });
  pen(L, [[x, y + 8], [x + 1, y - 4]], 2.4, { passes: 1, gap: 0, wob: 0.1 });
  const flame = [...quad([x - 1, y - 2], [x - 13, y - 14], [x + 1, y - 44], 9), ...quad([x + 1, y - 44], [x + 12, y - 14], [x + 1, y - 2], 9)];
  C.fillStyle = "#ffd98a";
  trace(C, flame);
  C.fill();
  C.fillStyle = "#fff6d8";
  trace(C, [...quad([x, y - 4], [x - 6, y - 13], [x + 1, y - 30], 7), ...quad([x + 1, y - 30], [x + 6, y - 13], [x, y - 4], 7)]);
  C.fill();
  pen(L, flame, 1, { passes: 1, a: 0.5, wob: 0.2 });
}

export function inkwell(L, x, y) {
  const { C } = L;
  const pot = [[x - 34, y], [x - 38, y - 38], [x - 20, y - 54], [x - 18, y - 68], [x + 18, y - 68], [x + 20, y - 54], [x + 38, y - 38], [x + 34, y]];
  shadow(L, pot, 0.7, 10, -8, 8);
  wash(L, pot, "#3d5578", { blots: 5, lit: 0.4, dark: 0.5 });
  pen(L, loop(pot), 2);
  C.fillStyle = "rgba(230,236,246,.5)";
  trace(C, [[x - 28, y - 34], [x - 23, y - 39], [x - 22, y - 10], [x - 27, y - 8]]);
  C.fill();
  const rim = Array.from({ length: 20 }, (_, k) => [x + Math.cos((k / 20) * TAU) * 19, y - 68 + Math.sin((k / 20) * TAU) * 5]);
  wash(L, rim, "#1a1c2c", { blots: 0 });
  pen(L, loop(rim), 1.6, { passes: 1 });
  // the quill stands in it
  const spine = quad([x + 2, y - 66], [x + 12, y - 170], [x - 34, y - 262], 16);
  const vane = [...spine.slice(4).map(([a, b], i) => [a - 5 - Math.sin((i / 12) * Math.PI) * 17, b + 6]), ...spine.slice(4).reverse().map(([a, b], i) => [a + 4 + Math.sin((i / 12) * Math.PI) * 13, b + 2])];
  wash(L, vane, "#d9d3c8", { blots: 5, lit: 0.1, dark: 0.24, pale: false });
  pen(L, loop(vane), 1.6, { passes: 1, wob: 0.6 });
  pen(L, spine, 1.9, { passes: 1, wob: 0.3 });
  for (let k = 5; k < 15; k++) for (const d of [-1, 1]) pen(L, [spine[k], [spine[k][0] + d * 13, spine[k][1] - 12]], 0.8, { passes: 1, a: 0.5 });
}

export function bundle(L, x, y) {
  for (const [dx, dy, w, h, a, tone] of [[8, 0, 190, 26, 0.02, "#bdbcb4"], [-6, -22, 178, 24, -0.03, "#cfae94"], [4, -44, 184, 25, 0.025, "#d9c8a4"], [-2, -65, 170, 22, -0.02, "#c6bd9c"]]) {
    const { C } = L;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    const at = (u, v) => [x + dx + u * w * c - v * h * s, y + dy + u * w * s + v * h * c];
    const p = [at(-0.5, -0.5), at(0.5, -0.5), at(0.5, 0.5), at(-0.5, 0.5)];
    shadow(L, p, 0.5, 6, 4, 6);
    wash(L, p, tone, { blots: 5, warm: 0.9, lit: 0.1, dark: 0.2, pale: false });
    C.fillStyle = "rgba(40,26,24,.3)";
    trace(C, [at(-0.5, 0.15), at(0.5, 0.15), p[2], p[3]]);
    C.fill();
    for (const v of [-0.12, 0.16]) pen(L, [at(-0.49, v), at(0.49, v + 0.02)], 0.9, { passes: 1, a: 0.6 });
    pen(L, loop(p), 1.7);
  }
  // string
  for (const d of [-34, 40]) {
    pen(L, [[x + d, y - 78], [x + d + 3, y - 40], [x + d - 1, y + 14]], 3, { passes: 2, wob: 0.6, gap: 0 });
  }
  envelope(L, x - 6, y - 92, 150, 34, -0.03, { wax: "#7a2f30" });
}

export const LAYERS = { sky: paintSky, wall: paintWall, near: paintNear, front: paintFront };
