// The owlery for a laptop. Behind everything the night, then the far wall, then what hangs and stands in the room, and
// in front the broad sill with the writing slope. The page puts its questions on the left, and the open letter on the slope.

import { canvas, mix, pen, quad, TAU, trace, wash } from "../castle/tools.js";
import { burn } from "../climb/floor.js";
import { finish, light, loop, shadow, sheet, STONES, timber } from "../climb/tools.js";
import { lantern } from "../people/wall.js";
import { space } from "./space.js";
import { arch, courses, envelope, feather, hole, ivy, owl, paintNight, scroll, straw } from "./wall.js";

/** What every layer covers. The page is 1920 wide, and more of the wall shows at both sides in a low window. */
export const BOX = [-240, -30, 2400, 1294];
const ENDS = [-260, 2180];
export const S = space({ eye: [960, 580], drum: 1320, turnBy: 0.36 });
export const A = { x: 1284, foot: 742, w: 400, h: 500 };
export const B = { x: 1822, foot: 742, w: 250, h: 478 };
export const MOON = [1306, 366, 56];
const FLAME = [1590, 396];
const CANDLE = [860, 914];

// Every layer is lit by the same lamps
const LAMPS = [
  [...FLAME, 820, "#ffa95c", 1.5],
  [...FLAME, 260, "#ffcf8c", 0.75],
  [A.x, 560, 520, "#8fb0ee", 0.42],
  [B.x, 560, 380, "#8fb0ee", 0.36],
  [CANDLE[0], CANDLE[1], 820, "#ff9f58", 0.9, 0.95],
];
const DARK = "#3f4569";

/** The wall is darkest at both ends, and so is the sill. */
function sides(c, stops) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  const g = c.createLinearGradient(-240, 0, 2160, 0);
  for (const [t, a] of stops) g.addColorStop(t, `rgba(11,11,24,${a})`);
  c.fillStyle = g;
  c.fillRect(...BOX);
  c.restore();
}

/** What falls on each layer: what is painted apart, because it moves, gets the same light. */
export const LIT = {
  wall: (done) => {
    light(done, DARK, [...LAMPS, [880, 420, 300, "#d0b8a4", 0.5], [734, 270, 210, "#c4b8cc", 0.62], [-104, 510, 200, "#a79cb4", 0.4], [446, 690, 420, "#d6b496", 0.42]]);
    sides(done.c, [[0, 0.74], [0.1, 0.52], [0.18, 0.26], [0.32, 0.08], [0.5, 0], [0.8, 0], [0.92, 0.42], [1, 0.7]]);
  },
  near: (done) => light(done, DARK, [...LAMPS, [1050, 90, 300, "#dcb898", 0.62], [1764, 90, 240, "#dcc4b0", 0.5]]),
  front: (done) => {
    light(done, DARK, [...LAMPS, [1330, 730, 620, "#ffb878", 0.6], [130, 950, 300, "#c9a184", 0.6]]);
    sides(done.c, [[0, 0.6], [0.12, 0.4], [0.26, 0.12], [0.45, 0], [0.85, 0.02], [1, 0.4]]);
  },
};

/**
 * The owls that move. Here only their bodies are painted: life.js has their heads, and the ruffled bodies that go over these.
 * `sits` is how the head is when nothing happens, a number of a pose in life.js.
 */
const inWall = (x, y) => S.bend(x, y) + 2;
export const OWLS = [
  { id: "tawny", kind: "tawny", x: 734, y: inWall(734, 330), s: 0.86, low: 3, on: "wall", sits: 2 },
  { id: "barn", kind: "barn", x: 250, y: inWall(250, 742), s: 0.94, low: 0, on: "wall", sits: 3 },
  { id: "white", kind: "snowy", x: 640, y: inWall(640, 742), s: 0.84, low: 3, on: "wall", sits: 2 },
  { id: "eared", kind: "eared", x: 1010, y: 144, s: 1.16, low: 0, on: "near", sits: 1 },
  { id: "sleeper", kind: "tawny", x: 1092, y: 143, s: 0.98, low: 0, on: "near", sits: 5 },
  { id: "snowy", kind: "snowy", x: 1764, y: 143, s: 1.22, low: 0, on: "near", sits: 0 },
  { id: "little", kind: "little", x: 50, y: 1018, s: 1.3, low: 0, on: "front", sits: 4 },
];
/** This one comes out of its hole, so all of it is painted apart. */
export const HOPPER = { kind: "little", x: 905, y: inWall(905, 345), s: 0.92, low: 5, on: "wall" };
/** Two eyes in the dark of a hole: x, y, size, and where they look. */
export const LURKERS = [[860, S.bend(860, 652) - 46, 0.95, -0.6], [50, S.bend(44, 420) - 50, 0.95, 0.8]];
export const sit = (L, owls, id) => {
  const { x, y, s, kind } = owls.find((one) => one.id === id);
  owl(L, x, y, s, kind, { part: "body" });
};

export const paintSky = (scale) => paintNight(scale, { box: [960, 150, 1000, 640], moon: MOON, hills: 580 });

export function oakRing(L, S, [x0, x1]) {
  const { R } = L;
  // the ring of oak that carries the roof
  shadow(L, [...S.course(x0, x1, 40), ...S.course(x0, x1, 126).reverse()], 0.75, 14);
  for (let x = x0 + 10; x < x1; x += 118) {
    const v = S.bend(x, 74);
    const end = [[x, v - 8], [x + 54, v - 8], [x + 54, v + 36], [x, v + 36]];
    wash(L, end, "#7a604d", { blots: 3, warm: 0.7 });
    pen(L, loop(end), 1.9);
    pen(L, Array.from({ length: 11 }, (_, k) => [x + 27 + Math.cos((k / 10) * TAU) * 14, v + 14 + Math.sin((k / 10) * TAU) * 10]), 1, { passes: 1, a: 0.6 });
  }
  const oak = [...S.course(x0, x1, -60), ...S.course(x0, x1, 76).reverse()];
  wash(L, oak, "#76594a", { blots: 40, warm: 0.7, lit: 0.05, dark: 0.1, size: 0.8 });
  pen(L, loop(oak), 2.3);
  for (let i = 0; i < (x1 - x0) / 21; i++) {
    const x = R.r(x0 + 20, x1 - 160);
    pen(L, S.course(x, x + R.r(60, 190), R.r(-20, 68)), 0.9, { passes: 1, a: 0.5, gap: 0.1 });
  }
  for (let x = x0 + 300; x < x1; x += 470) pen(L, [[x, S.bend(x, -20)], [x + 3, S.bend(x, 26)], [x - 5, S.bend(x, 26)], [x, S.bend(x, 76)]], 1.8, { passes: 1 });
}

export function paintWall(scale) {
  const L = sheet(scale, 920, BOX);
  courses(L, S, { x0: ENDS[0], x1: ENDS[1], y0: 60, y1: 914, calm: [110, 390, 800, 914] });

  arch(L, S, A);
  arch(L, S, B);

  const home = (id) => () => sit(L, OWLS, id);
  hole(L, S, 905, 345, 92, 112);
  hole(L, S, 878, 492, 86, 104, (x, y) => {
    envelope(L, x - 12, y - 30, 78, 46, -0.42, { back: false });
    envelope(L, x + 10, y - 25, 82, 48, 0.3, { wax: "#7a2f30" });
  });
  hole(L, S, 860, 652, 74, 94);
  // behind the rack: they are seen when a subject has few questions, and nothing of them hangs out below a longer one
  const low = { perch: false, mess: false };
  hole(L, S, 250, 742, 88, 104, home("barn"), low);
  hole(L, S, 446, 742, 84, 100, (x, y) => {
    envelope(L, x + 10, y - 28, 78, 46, 0.36, { back: false });
    envelope(L, x - 8, y - 24, 80, 46, -0.18, { wax: "#3f5647" });
  }, low);
  hole(L, S, 640, 742, 88, 104, home("white"), low);
  hole(L, S, -104, 560, 84, 108, (x, y) => owl(L, x, y + 2, 0.84, "eared", { eyes: "shut", low: 3 }));
  hole(L, S, 734, 330, 88, 106, home("tawny"));
  hole(L, S, 44, 420, 80, 110);

  ivy(L, [[2070, 860], [2030, 700], [2046, 520], [2010, 370], [1930, 262], [1830, 222]], { n: 150, size: 12, spread: 20 });

  // the floor behind the sill
  const back = S.course(...ENDS, 904);
  const floor = [...back, [ENDS[1], 1074], [ENDS[0], 1074]];
  wash(L, floor, "#5d4a40", { blots: 40, warm: 0.6, lit: 0.05, dark: 0.1, size: 0.12 });
  for (let k = -14; k <= 14; k++) pen(L, [[960 + k * 92, S.bend(960 + k * 92, 904)], [960 + k * 150, 1084]], 1.5, { passes: 1, a: 0.8 });
  shadow(L, [...back.map(([x, y]) => [x, y - 10]), ...back.slice().reverse().map(([x, y]) => [x, y + 30])], 0.7, 12);
  straw(L, -240, 2160, 954, 320, 40, { drop: 0.1, high: 44 });

  oakRing(L, S, ENDS);

  const done = finish(L, scale);
  LIT.wall(done);
  const c = done.c;
  halo(c, FLAME, 460, 0.42);
  halo(c, CANDLE, 340, 0.36);
  c.save();
  c.globalCompositeOperation = "source-atop";
  const g = c.createLinearGradient(0, 800, 0, 1084);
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

export function crossbeam(L, [x0, x1], y) {
  const { C } = L;
  timber(L, x0, y, x1, y + 54, "#7a5d49");
  C.fillStyle = "rgba(8,8,16,.4)";
  C.fillRect(x0, y + 36, x1 - x0, 20);
  C.fillStyle = "rgba(230,206,176,.16)";
  C.fillRect(x0, y + 1, x1 - x0, 8);
  for (let x = x0 + 390; x < x1; x += 640) {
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
  crossbeam(L, ENDS, 142);
  for (const id of ["eared", "sleeper", "snowy"]) sit(L, OWLS, id);
  shadow(L, [[ENDS[0], 196], [ENDS[1], 196], [ENDS[1], 210], [ENDS[0], 210]], 0.35, 6);
  straw(L, 960, 1160, 147, 26, 34, { drop: 0.5 });
  straw(L, 1700, 1830, 147, 18, 34, { drop: 0.5 });

  const flame = hang(L, ...FLAME, 2, 142);

  const done = finish(L, scale);
  LIT.near(done);
  burn(done.c, flame, 1.8);
  return done.out;
}

/** The broad sill in front, its top at `y`, on carved blocks. Returns how high a point on it is seen. */
export function ledge(L, [from, to], mid, y, drop = 34) {
  const { C, R } = L;
  // this side of the round wall curves the other way
  const N = (x, v) => v - drop * ((x - mid) / (mid + 40)) ** 2;
  const band = (x0, x1, y0, y1) => {
    const n = Math.max(2, Math.round((x1 - x0) / 26));
    const q = Array.from({ length: n + 1 }, (_, i) => x0 + ((x1 - x0) * i) / n);
    return [...q.map((x) => [x, N(x, y0)]), ...q.slice().reverse().map((x) => [x, N(x, y1)])];
  };
  const row = (y0, y1, wide, tone, o = {}) => {
    for (let x = from - R.r(0, 80); x < to; ) {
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
  // carved blocks under the ledge, cut by hand: no two are alike, and some have broken off
  for (let x = from + R.r(0, 60); x < to; x += R.r(96, 190)) {
    const b = N(x, y + 176);
    const w = R.r(46, 78);
    const h = R() < 0.18 ? R.r(4, 12) : R.r(22, 38);
    const low = h * R.r(1.5, 2.4);
    const p = [[x, b - 10], [x + w, b - 10 + R.r(-2, 2)], [x + w - R.r(0, 5), b + h], ...quad([x + w - 3, b + h], [x + w * R.r(0.4, 0.62), b + low + 6], [x + R.r(1, 6), b + h + R.r(-4, 4)], 8)];
    wash(L, p, mix("#7d7886", R.pick(STONES), R.r(0, 0.6)), { blots: 3 });
    if (h > 20) pen(L, [[x + 5, b + h * 0.45], [x + w * 0.5, b + h * 0.5 + 2], [x + w - 6, b + h * 0.42]], 1.2, { passes: 1, a: 0.6 });
    pen(L, loop(p), 2);
  }
  row(y + 110, y + 178, [150, 270], "#86808c");
  row(y + 86, y + 114, [180, 320], "#9a949d");
  row(y, y + 88, [190, 330], "#b4aba9", { lit: 0.08, dark: 0.08 });
  shadow(L, band(from, to, y + 90, y + 106), 0.4, 5);
  return N;
}

/** The writing slope: where its board and the letter lie. */
export const SLOPE = { l: 930, r: 1700, top: 530, foot: 1034, in: 26 };

/** The broad sill in front, and everything on it. */
export function paintFront(scale) {
  const L = sheet(scale, 947, BOX);
  const { R } = L;
  const N = ledge(L, ENDS, 960, 990);

  // the slope stands on the sill
  const { l, r, top, foot, in: inn } = SLOPE;
  shadow(L, [[l - 10, foot - 40], [r + 40, foot - 40], [r + 70, foot + 44], [l + 20, foot + 44]], 0.75, 18);
  const cheek = [[r - inn, top + 4], [r - inn + 34, top + 40], [r + 40, foot + 6], [r, foot + 22]];
  wash(L, cheek, "#5a4236", { blots: 6, warm: 0.7 });
  pen(L, loop(cheek), 2);
  const board = [[l + inn, top], [r - inn, top], [r, foot], [l, foot]];
  wash(L, board, "#7c5f4b", { blots: 9, warm: 1, lit: 0.1, dark: 0.16, size: 0.3, pale: false });
  const at = (u, v) => [l + inn * (1 - v) + (r - l - 2 * inn * (1 - v)) * u, top + (foot - top) * v];
  for (const u of [0.24, 0.5, 0.77]) pen(L, [at(u, 0), at(u + 0.002, 0.5), at(u, 1)], 1.8, { passes: 1 });
  for (let k = 0; k < 190; k++) {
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
  inkwell(L, 1806, 1022);
  // letters that came tonight, on the left
  bundle(L, 206, 1034);
  scroll(L, 380, 1022, 150, 15, -0.05, "#cdb58c", "#2f4568");
  envelope(L, 486, 1036, 120, 40, 0.05, { back: false });
  feather(L, 640, 1046, 96, -0.25);
  feather(L, 744, 1022, 64, 0.2, "#8a7360");
  straw(L, -240, 640, 1032, 140, 46, { drop: 0.25, high: 26, at: (x) => N(x, 0) });
  straw(L, 600, 2160, 1064, 84, 38, { drop: 0.3, high: 34, at: (x) => N(x, 0) });
  straw(L, -240, 2160, 1092, 72, 44, { drop: 0.9, high: 8, at: (x) => N(x, 0) });
  sit(L, OWLS, "little");

  for (const [x, long] of [[-170, 130], [-96, 70], [22, 160], [84, 92], [430, 66], [1392, 58], [1846, 104], [1920, 170], [2070, 120]]) ivy(L, [[x, N(x, 1090)], [x + 8, 1124], [x - 6, 1124 + long * 0.45], [x + 5, 1108 + long * 0.85]], { n: 30 + long / 3, size: 12, spread: 22 });

  const done = finish(L, scale);
  LIT.front(done);
  const c = done.c;
  burn(c, CANDLE, 0.9);
  c.save();
  c.globalCompositeOperation = "source-atop";
  const g = c.createLinearGradient(0, 1074, 0, 1234);
  g.addColorStop(0, "rgba(14,17,36,0)");
  g.addColorStop(1, "rgba(14,17,36,.8)");
  c.fillStyle = g;
  c.fillRect(...BOX);
  c.restore();
  return done.out;
}

/** A stub of a candle in a dish. (x, y) is the foot of its flame, which is not painted here. */
export function candle(L, x, y) {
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
}

/** Its flame, on a sheet of its own: life.js. `lean` is where the draught pushes it, `tall` how high it stands. */
export function flame(L, x, y, lean = 0, tall = 1) {
  const { C } = L;
  const top = [x + 1 + lean * 11, y - 44 * tall];
  const drop = (foot, wide, high, n) => [...quad([x - 0.5, y - foot], [x - wide + lean * 2, y - 14], [x + 1 + lean * 11 * high, y - 44 * tall * high], n), ...quad([x + 1 + lean * 11 * high, y - 44 * tall * high], [x + wide - 1 + lean * 2, y - 14], [x + 0.5, y - foot], n)];
  const body = drop(2, 13, 1, 9);
  C.fillStyle = "#ffd98a";
  trace(C, body);
  C.fill();
  C.fillStyle = "#fff6d8";
  trace(C, drop(4, 6.4, 0.68, 7));
  C.fill();
  pen(L, body, 1, { passes: 1, a: 0.5, wob: 0.2 });
  return top;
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
}

export const LAYERS = { sky: paintSky, wall: paintWall, near: paintNear, front: paintFront };
