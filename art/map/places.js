// The places a stop can be, each drawn once on its own. (0, 0) is the middle of its foot. About 150 wide and 140 high.

import { arc, group, hatch, mix, pen, quad, stones, TAU, wash } from "../castle/tools.js";
import { chimney, cone, tower, wall, win } from "../castle/buildings.js";
import { door, tree, tuft } from "./land.js";

const STONE = "#6b7189";
const PALE = "#a39c96";
const PLASTER = "#c3b092";
const SLATE = "#3a5273";
const OX = "#7d3f3b";
const WOOD = "#7a5a44";
const PLUM = "#55466c";

const line = (L, pts, w = 1.8, o = {}) => pen(L, pts, w, { passes: 1, wob: 0.4, ...o });
const shape = (L, pts, col, w = 1.8, o = {}) => {
  wash(L, pts, col, { blots: 4, lit: 0.2, dark: 0.4, ...o });
  pen(L, [...pts, pts[0]], w, { wob: 0.5 });
};
const ground = (L, w) => {
  line(L, [[-w / 2, 2], [-w / 4, 4], [w / 6, 2], [w / 2, 3]], 1.6);
  tuft(L, -w / 2 + 6, 3, 0.7);
  tuft(L, w / 2 - 4, 4, 0.7);
};
const flag = (L, x, y, h, col, dir = 1) => {
  line(L, [[x, y], [x + 1, y - h]], 1.8, { gap: 0 });
  shape(L, [[x + 1, y - h], [x + dir * 24, y - h + 5], [x + dir * 13, y - h + 8], [x + dir * 23, y - h + 14], [x + 1, y - h + 13]], col, 1.5, { blots: 1 });
};

/** Two leaning gate towers, a wall to either side, and the doors shut. */
function gate(L) {
  wall(L, -78, -40, 2, -36, STONE);
  wall(L, 40, 78, 2, -34, STONE);
  const arch = [[-28, 0], [-28, -62], ...arc(-28, 28, -62, 15).slice(1, -1), [28, -62], [28, 0]];
  wash(L, [[-30, 0], [-30, -92], [30, -90], [30, 0]], STONE, { blots: 5, lit: 0.2, dark: 0.4 });
  stones(L, -26, -88, 22, -80, 7, 0.6);
  shape(L, arch, WOOD, 2, { warm: 0.8 });
  for (const x of [-19, -9.5, 9.5, 19]) line(L, [[x, -1], [x, -70 + Math.abs(x) * 0.3]], 1.2, { a: 0.8 });
  line(L, [[0, 0], [0, -76]], 2.4, { gap: 0 });
  for (const y of [-18, -50]) line(L, [[-27, y], [27, y]], 2.2);
  for (const x of [-5, 5]) line(L, Array.from({ length: 9 }, (_, i) => [x + Math.cos((i / 8) * TAU) * 3, -34 + Math.sin((i / 8) * TAU) * 3]), 1.5);
  tower(L, { x: -40, y: 4, w: 27, top: -84, lean: -4, col: STONE, head: [37, 21], roof: [50, OX, -11], bands: 1, wins: [[0, -46, 6, 14], [0, -91, 7, 12]] });
  tower(L, { x: 40, y: 4, w: 27, top: -80, lean: 4, col: STONE, head: [37, 21], roof: [54, SLATE, 13], bands: 1, wins: [[0, -44, 6, 14], [0, -87, 7, 12]] });
  ground(L, 168);
}

/** A round summer house with a dome: the opening speeches. */
function rotunda(L) {
  for (const [w, y] of [[122, 0], [106, -8], [92, -16]]) shape(L, [[-w / 2, y], [-w / 2, y - 8], [w / 2, y - 8], [w / 2, y]], PALE, 1.7, { blots: 3, lit: 0.1, dark: 0.3 });
  wash(L, [[-36, -24], [-36, -72], [36, -72], [36, -24]], "#4a4756", { blots: 4, lit: 0.05, dark: 0.3 });
  for (const x of [-37, -20, 0, 20, 37]) {
    const c = [[x - 4.5, -24], [x - 3.6, -72], [x + 3.6, -72], [x + 4.5, -24]];
    shape(L, c, "#c9bda8", 1.6, { blots: 1, lit: 0.1, dark: 0.35 });
    line(L, [[x + 1.5, -28], [x + 1.4, -68]], 1, { a: 0.7 });
  }
  shape(L, [[-48, -72], [-48, -82], [48, -82], [48, -72]], PALE, 1.8, { blots: 2 });
  const dome = [...quad([-42, -82], [-40, -120], [2, -124], 9), ...quad([2, -124], [42, -120], [42, -82], 9)];
  shape(L, dome, SLATE, 2.1, { lit: 0.35, dark: 0.5 });
  hatch(L, dome, 0.6, 4.6, 0.7, 1);
  for (const x of [-22, 0, 22]) line(L, quad([x, -83], [x * 0.9, -108], [2, -123], 6), 1.1, { a: 0.7 });
  flag(L, 2, -123, 30, OX);
  ground(L, 150);
}

/** Two striped tents facing each other, with a rail between them. */
function tents(L) {
  const tent = (x, s, col, dir) => group(L, { px: 0, py: 0, s, dx: x, dy: 0 }, () => {
    const roof = [[-36, -44], ...quad([-36, -44], [-8, -62], [0, -96], 8), ...quad([0, -96], [8, -62], [36, -44], 8)];
    const body = [[-30, 0], [-34, -44], [34, -44], [30, 0]];
    shape(L, body, "#d3c0a0", 1.8, { blots: 2, lit: 0.05, dark: 0.3 });
    for (const k of [-2, 0, 2]) {
      const strip = [[k * 11 - 5, 0], [k * 12.4 - 5.5, -44], [k * 12.4 + 5.5, -44], [k * 11 + 5, 0]];
      wash(L, strip, col, { blots: 1, lit: 0.1, dark: 0.25 });
      line(L, strip.slice(0, 2), 1.2);
      line(L, strip.slice(2), 1.2);
    }
    wash(L, [[-7, 0], [0, -34], [8, 0]], "#1d1c28", { blots: 0, lit: 0, dark: 0 });
    line(L, [[-7, 0], [0, -34], [8, 0]], 1.8);
    shape(L, roof, col, 2, { lit: 0.25, dark: 0.45 });
    for (const k of [-0.5, 0.5]) line(L, quad([k * 40, -46], [k * 14, -66], [0, -94], 6), 1.2);
    for (let k = -3; k < 3; k++) line(L, quad([k * 12, -44], [k * 12 + 6, -34], [k * 12 + 12, -44], 5), 1.5);
    flag(L, 0, -94, 28, col === OX ? SLATE : OX, dir);
  });
  tent(-42, 0.98, OX, 1);
  tent(44, 0.9, SLATE, 1);
  line(L, [[-14, -14], [16, -15]], 2.2);
  line(L, [[-14, -7], [16, -7]], 1.8);
  for (const x of [-12, 1, 14]) line(L, [[x, 1], [x, -19]], 2);
  ground(L, 168);
}

/** Crooked timber, a tall chimney and a wheel: the workshop. */
function forge(L) {
  chimney(L, 48, 2, 18, 100, "#8f5f55", 5);
  line(L, quad([54, -112], [44, -122], [60, -128], 6), 1.8);
  line(L, quad([60, -128], [74, -133], [66, -140], 6), 1.6);
  line(L, quad([57, -112], [54, -120], [68, -124], 6), 1.4, { a: 0.8 });
  shape(L, [[-44, 0], [-47, -40], [40, -42], [38, 0]], PLASTER, 2, { warm: 0.8 });
  for (const x of [-24, -2, 20]) line(L, [[x, -1], [x - 1, -40]], 2);
  line(L, [[-44, -2], [-25, -39]], 1.7);
  line(L, [[38, -2], [21, -40]], 1.7);
  shape(L, [[-37, -40], [-43, -70], [22, -74], [23, -42]], mix(PLASTER, WOOD, 0.3), 1.9, { warm: 0.8 });
  line(L, [[-40, -55], [22, -58]], 1.8);
  const roof = [[-57, -64], [-34, -98], [-19, -124], [-12, -128], [6, -100], [36, -67], [24, -73], [-38, -68]];
  shape(L, roof, OX, 2.2, { warm: 0.7, dark: 0.45 });
  hatch(L, roof, 0.45, 4.2, 0.75);
  for (let k = 1; k < 5; k++) line(L, [[-54 + k * 8, -66 - k * 12], [31 - k * 8, -70 - k * 11]], 1.1, { gap: 0.2, a: 0.7 });
  win(L, -22, -48, 13, 17);
  win(L, 5, -49, 12, 16);
  win(L, 9, -12, 14, 20);
  door(L, -13, 0, 14, 27);
  const { C, I } = L;
  const [hx, hy] = [-66, -20];
  C.strokeStyle = WOOD;
  C.lineWidth = 6;
  C.beginPath();
  C.arc(hx, hy, 21, 0, TAU);
  C.stroke();
  I.strokeStyle = "#fff";
  for (const r of [24, 17.5]) {
    I.lineWidth = 1.7;
    I.beginPath();
    I.arc(hx, hy, r, 0, TAU);
    I.stroke();
  }
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU + 0.2;
    line(L, [[hx, hy], [hx + Math.cos(a) * 28, hy + Math.sin(a) * 28]], 1.7, { wob: 0.2 });
  }
  ground(L, 170);
}

/** On its perch, with the birds that just left. */
function owl(L) {
  line(L, [[24, -84], [62, -86]], 2.6, { gap: 0 });
  line(L, [[26, -70], [50, -85]], 1.8, { gap: 0 });
  const body = [[44, -87], [40, -102], [43, -116], [47, -113], [52, -113], [56, -116], [60, -101], [56, -87]];
  shape(L, body, "#8a7058", 1.7, { blots: 2 });
  for (const x of [47, 54]) {
    L.C.fillStyle = "#e6d6b4";
    L.C.beginPath();
    L.C.arc(x, -107, 2.9, 0, TAU);
    L.C.fill();
    line(L, Array.from({ length: 7 }, (_, i) => [x + Math.cos((i / 6) * TAU) * 2.7, -107 + Math.sin((i / 6) * TAU) * 2.7]), 1.3, { wob: 0, gap: 0 });
  }
  for (const y of [-99, -94]) line(L, quad([44, y], [50, y + 5], [57, y], 4), 1.1);
  for (const [x, y, s] of [[-44, -122, 1.1], [-62, -104, 0.8], [-38, -92, 0.7]]) {
    line(L, [...quad([x - 12 * s, y - 3 * s], [x - 5 * s, y - 9 * s], [x, y], 5), ...quad([x, y], [x + 5 * s, y - 9 * s], [x + 12 * s, y - 2 * s], 5)], 1.9, { gap: 0, wob: 0.2 });
  }
}

/** A tall thin tower full of letter holes, with an owl on its sill: where news comes from. */
function owlery(L) {
  tower(L, { x: 0, y: 2, w: 40, top: -64, lean: 5, sway: -3, col: PALE, head: [56, 32], roof: [50, PLUM, 11], bands: 2, wins: [[-8, -44, 7, 11], [9, -38, 7, 11], [-15, -72, 9, 14], [2, -72, 9, 14], [18, -72, 8, 14]] });
  door(L, 0, 2, 13, 22);
  group(L, { px: 0, py: 0, s: 1, dy: 14 }, () => owl(L));
  ground(L, 130);
}

/** The halfway house, with a clock too big for it. */
function clock(L) {
  chimney(L, 54, -58, 12, 34, "#8f5f55", 3);
  shape(L, [[2, 0], [2, -46], [68, -48], [67, 0]], PLASTER, 2, { warm: 0.7 });
  shape(L, [[-6, -44], [6, -80], [58, -80], [77, -45]], SLATE, 2.1, { dark: 0.5 });
  hatch(L, [[-6, -44], [6, -80], [58, -80], [77, -45]], 0.4, 4.4, 0.7);
  for (const x of [22, 44]) line(L, [[x, -1], [x, -46]], 1.8);
  win(L, 33, -16, 13, 18);
  win(L, 56, -16, 12, 18);
  const front = [[-54, 0], [-56, -72], [-47, -74], [-24, -122], [2, -74], [10, -72], [8, 0]];
  shape(L, front, PALE, 2.2, { blots: 6 });
  shape(L, [[-62, -68], [-24, -132], [16, -68], [8, -66], [-24, -119], [-54, -66]], OX, 1.9, { blots: 3 });
  stones(L, -50, -30, 0, -8, 9, 0.6);
  const { C, I } = L;
  for (const c of [C, I]) {
    c.fillStyle = c === C ? "#e6d6b4" : "#000";
    c.beginPath();
    c.arc(-23, -72, 21, 0, TAU);
    c.fill();
  }
  I.strokeStyle = "#fff";
  for (const [r, w] of [[21, 2.6], [17, 1.1]]) {
    I.lineWidth = w;
    I.beginPath();
    I.arc(-23, -72, r, 0, TAU);
    I.stroke();
  }
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * TAU;
    line(L, [[-23 + Math.cos(a) * 13, -72 + Math.sin(a) * 13], [-23 + Math.cos(a) * 17, -72 + Math.sin(a) * 17]], k % 3 ? 1.1 : 2.2, { wob: 0, gap: 0 });
  }
  line(L, [[-23, -72], [-23, -84]], 2.6, { wob: 0, gap: 0 });
  line(L, [[-23, -72], [-15, -67]], 2.6, { wob: 0, gap: 0 });
  door(L, -23, 0, 18, 32);
  ground(L, 156);
}

// ---- kept for years with more stops. Until then they stand by the road without a name. ----------

function mill(L) {
  const body = [[-26, 0], [-17, -78], [17, -78], [26, 0]];
  shape(L, body, PLASTER, 2, { blots: 6 });
  hatch(L, body, 0.62, 5, 0.6);
  cone(L, 0, -76, 44, 32, OX, 3);
  win(L, 0, -48, 9, 14);
  door(L, 0, 0, 15, 25);
  for (let k = 0; k < 4; k++) {
    const a = (k / 4) * TAU + 0.5;
    const at = (r, side) => [Math.cos(a) * r - Math.sin(a) * side, -80 + Math.sin(a) * r + Math.cos(a) * side];
    const sail = [at(14, 1), at(58, 1), at(58, 14), at(14, 14)];
    wash(L, sail, "#d9c7a6", { blots: 1, lit: 0.05, dark: 0.15 });
    pen(L, [...sail, sail[0]], 1.6, { passes: 1, wob: 0.3 });
    for (let r = 22; r < 56; r += 8) line(L, [at(r, 1), at(r, 14)], 1.1, { a: 0.8 });
    line(L, [at(0, 0), at(60, 0)], 2.4, { gap: 0, wob: 0.2 });
  }
  ground(L, 120);
}

function stonesRing(L) {
  for (const [x, y, w, h, t] of [[-22, -12, 13, 44, -2], [8, -14, 14, 50, 1], [36, -10, 13, 40, 4], [-50, -4, 16, 52, -5], [54, -2, 17, 48, 6], [-14, 2, 19, 34, 3], [24, 4, 16, 27, -2]]) {
    const p = [[x - w / 2, y], [x - w / 2 + t, y - h * 0.94], [x - w * 0.1 + t, y - h], [x + w / 2 + t, y - h * 0.9], [x + w / 2 + 1, y]];
    shape(L, p, PALE, 1.9, { blots: 4, dark: 0.5 });
    hatch(L, p, 0.55, 4.6, 0.7, 1);
    tuft(L, x + w / 2 + 2, y + 2, 0.6);
  }
  const lintel = [[-58, -56], [-57, -66], [-16, -64], [-15, -54]];
  shape(L, lintel, PALE, 1.9);
  ground(L, 140);
}

function oak(L) {
  tree(L, -26, -26, 25);
  tree(L, 27, -22, 26);
  tree(L, 0, -36, 33);
  shape(L, [[-10, 0], [-6, -20], [-7, -40], [-17, -54], [-9, -52], [-1, -44], [8, -56], [14, -56], [7, -40], [7, -20], [12, 0]], WOOD, 2);
  for (const x of [-2, 3]) line(L, [[x, -3], [x - 1, -38]], 1.2);
  line(L, [[34, -30], [34, -8]], 1.2);
  line(L, [[44, -30], [44, -8]], 1.2);
  line(L, [[32, -8], [46, -8]], 2.4);
  ground(L, 120);
}

/** In the order stops use them, between the gate and the castle. */
export const PLACES = { gate, rotunda, tents, forge, owlery, clock, mill, stones: stonesRing, oak };
