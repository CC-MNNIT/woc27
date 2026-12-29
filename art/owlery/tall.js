// The owlery on a phone: a shorter tower, one opening with the moon, and a wall that goes on for as long as the questions need.


import { burn } from "../climb/floor.js";
import { finish, light, sheet } from "../climb/tools.js";
import { bundle, candle, crossbeam, halo, hang, ledge, oakRing, sit } from "./room.js";
import { space } from "./space.js";
import { arch, courses, envelope, feather, hole, ivy, paintNight, straw } from "./wall.js";

const W = 780;
const ENDS = [-60, W + 60];
export const TOP = [-20, -30, 820, 1050];
export const S = space({ eye: [390, 860], drum: 640, turnBy: 0.34 });
export const A = { x: 462, foot: 632, w: 372, h: 410 };
export const FLAME = [716, 436];
const DARK = "#3f4569";
const LAMPS = [
  [...FLAME, 580, "#ff9f5c", 1.25],
  [...FLAME, 190, "#ffcf8c", 0.6],
  [A.x, 480, 460, "#8fb0ee", 0.44],
  [240, 90, 260, "#dcb898", 0.5],
  [128, 330, 220, "#c9bccb", 0.6],
  [120, 540, 260, "#c4a89c", 0.5],
];

/** The owls that move, as in room.js. The last one sits on the sill at the end. */
const inWall = (x, y) => S.bend(x, y) + 2;
export const OWLS = [
  { id: "eared", kind: "eared", x: 214, y: 144, s: 1.14, low: 0, on: "wall", sits: 3 },
  { id: "sleeper", kind: "tawny", x: 292, y: 143, s: 0.96, low: 0, on: "wall", sits: 5 },
  { id: "snowy", kind: "snowy", x: 632, y: 143, s: 1.1, low: 0, on: "wall", sits: 1 },
  { id: "little", kind: "little", x: 78, y: 42, s: 1.28, low: 0, on: "foot", sits: 4 },
];
export const HOPPER = { kind: "little", x: 128, y: inWall(128, 372), s: 0.92, low: 5, on: "wall" };
export const LURKERS = [[54, S.bend(50, 520) - 46, 0.95, 0.7]];
export const LIT = {
  wall: (done) => (light(done, DARK, LAMPS), sides(done.c, TOP)),
  foot: (done) => light(done, DARK, [[560, -76, 620, "#ff9f58", 1.05], [560, -76, 220, "#ffc078", 0.5], [100, -10, 260, "#c9a184", 0.4]]),
};

export const paintSkyTall = (scale) => paintNight(scale, { box: [240, 200, 420, 440], moon: [502, 412, 46], hills: 580 });

/** The wall turns away from the light at both sides, in the picture at the top and in the tile alike. */
function sides(c, box) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  const g = c.createLinearGradient(0, 0, W, 0);
  for (const [t, a] of [[0, 0.6], [0.16, 0.22], [0.4, 0], [0.7, 0], [0.9, 0.18], [1, 0.5]]) g.addColorStop(t, `rgba(11,11,24,${a})`);
  c.fillStyle = g;
  c.fillRect(...box);
  c.restore();
}

export function paintWallTall(scale) {
  const L = sheet(scale, 1101, TOP);
  courses(L, S, { x0: -30, x1: W + 30, y0: 60, y1: 1030 });
  arch(L, S, { ...A, ring: 50 });
  hole(L, S, 128, 372, 92, 112);
  hole(L, S, 176, 612, 100, 116, (x, y) => {
    envelope(L, x - 14, y - 30, 86, 50, -0.42, { back: false });
    envelope(L, x + 12, y - 26, 90, 54, 0.26, { wax: "#7a2f30" });
  });
  hole(L, S, 50, 520, 74, 96);
  ivy(L, [[812, 780], [792, 640], [806, 520], [778, 380], [752, 250]], { n: 90, size: 11, spread: 16 });
  oakRing(L, S, ENDS);
  crossbeam(L, ENDS, 142);
  for (const id of ["eared", "sleeper", "snowy"]) sit(L, OWLS, id);
  straw(L, 160, 340, 147, 26, 34, { drop: 0.5 });
  straw(L, 580, 690, 147, 14, 30, { drop: 0.5 });
  const flame = hang(L, ...FLAME, 1.8, 142);
  const done = finish(L, scale);
  LIT.wall(done);
  const { c } = done;
  halo(c, FLAME, 320, 0.2);
  burn(c, flame, 1.6);
  // it runs into the plain wall
  c.save();
  c.globalCompositeOperation = "destination-out";
  const g = c.createLinearGradient(0, 860, 0, 1010);
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, "#000");
  c.fillStyle = g;
  c.fillRect(-20, 860, 820, 200);
  c.restore();
  return done.out;
}

/** The wall behind the questions. It repeats downwards: the first course begins where the last one ends. */
export const TILE = [820, 700];
export function paintTile(scale) {
  const L = sheet(scale, 1117, [-20, 0, ...TILE]);
  courses(L, space({ eye: [390, 350], drum: 640, turnBy: 0 }), { x0: -30, x1: W + 30, y0: 0, y1: 700 });
  const done = finish(L, scale);
  light(done, "#494d72", []);
  sides(done.c, [-20, 0, ...TILE]);
  return done.out;
}

export const FOOT = [-20, -210, 820, 510];
export function paintFootTall(scale) {
  const L = sheet(scale, 1129, FOOT);
  const N = ledge(L, ENDS, W / 2, 0, 20);
  bundle(L, 214, 34);
  sit(L, OWLS, "little");
  candle(L, 560, -58);
  feather(L, 370, 58, 96, -0.2);
  envelope(L, 420, 26, 110, 38, 0.06, { back: false });
  straw(L, -20, 340, 52, 70, 44, { drop: 0.25, high: 22, at: (x) => N(x, 0) });
  straw(L, 330, 800, 80, 46, 38, { drop: 0.3, high: 30, at: (x) => N(x, 0) });
  for (const [x, long] of [[20, 170], [84, 90], [300, 64], [756, 150]]) ivy(L, [[x, N(x, 100)], [x + 8, 134], [x - 6, 134 + long * 0.5], [x + 5, 124 + long]], { n: 30 + long / 3, size: 12, spread: 20 });
  const done = finish(L, scale);
  LIT.foot(done);
  burn(done.c, [560, -76], 0.9);
  return done.out;
}

