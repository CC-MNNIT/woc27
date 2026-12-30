// Four crooked houses around the sponsors' shop, and the darker row behind them with the cobbled lane. A house is 480 x 820 with
// its doorstep at y 800. Each picture also comes as an ink sketch, exactly under the finished one: see tools.js here. The shop itself
// is in shop.js.

import { arc, canvas, hatch, layer, mix, pen, puddle, quad, rgba, rng, stones, TAU, trace, wash } from "../castle/tools.js";
import { chimney } from "../castle/buildings.js";
import { finished, sketch, warmed } from "./tools.js";

const loop = (p) => [...p, p[0]];
const at = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const ring = (x, y, rx, ry = rx, n = 40, from = 0, to = TAU) =>
  Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(from + ((to - from) * i) / n) * rx, y + Math.sin(from + ((to - from) * i) / n) * ry]);

const WOOD = "#3b2c30";
export const HOUSE = { w: 480, h: 820 };
export const PAPER = "#4a546c"; // the houses as a sketch, by moonlight

/** A beam from a to b, `w` thick. */
export function beam(L, a, b, w, col = WOOD) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = ((a[1] - b[1]) / d) * (w / 2);
  const ny = ((b[0] - a[0]) / d) * (w / 2);
  const p = [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
  wash(L, p, col, { blots: 2, warm: 0.7, lit: 0.45, dark: 0.35, pale: false });
  pen(L, [p[0], p[1]], 1.6, { over: 4, wob: 0.7 });
  pen(L, [p[2], p[3]], 1.6, { over: 4, wob: 0.7 });
  pen(L, [at(a, b, 0.1), at(a, b, 0.85)], 0.8, { passes: 1, a: 0.5, gap: 0.2 });
}

/** A lit window, `p` its four corners from the top left. The light goes in afterwards: see `light`. */
export function pane(L, p, across = 2, down = 3) {
  wash(L, p, "#1a1826", { blots: 0 });
  const bars = [];
  for (let k = 1; k < across; k++) bars.push([at(p[0], p[1], k / across), at(p[3], p[2], k / across)]);
  for (let k = 1; k < down; k++) bars.push([at(p[0], p[3], k / down), at(p[1], p[2], k / down)]);
  for (const b of bars) pen(L, b, 1.3, { passes: 1, wob: 0.4 });
  const [a, b, c, d] = p;
  beam(L, [d[0] - 7, d[1] + 4], [c[0] + 7, c[1] + 4], 8, "#4d3c3b");
  for (const [m, n] of [[a, b], [b, c], [d, a]]) pen(L, [m, n], 2.4, { over: 4, wob: 0.5 });
  L.lit.push({ p, bars });
}

export function door(L, x, y, w, h, col) {
  const p = [[x - w / 2, y], [x - w / 2, y - h + w * 0.4], ...ring(x, y - h + w * 0.42, w / 2, w * 0.42, 12, Math.PI, TAU), [x + w / 2, y]];
  wash(L, p, col, { blots: 6, warm: 0.6, lit: 0.4, dark: 0.5 });
  for (let k = 1; k < 4; k++) pen(L, [[x - w / 2 + (w * k) / 4, y - 2], [x - w / 2 + (w * k) / 4, y - h + 10]], 1.1, { passes: 1, a: 0.8 });
  for (const v of [0.24, 0.66]) pen(L, [[x - w / 2 + 3, y - h * v], [x + w * 0.1, y - h * v]], 2.6, { passes: 1, wob: 0.4 });
  pen(L, p, 2.4);
  const knob = ring(x + w * 0.32, y - h * 0.42, 3.6, 3.6, 10);
  wash(L, knob, "#8a7350", { blots: 0 });
  pen(L, loop(knob), 1.2, { passes: 1, wob: 0.2 });
  const step = [[x - w * 0.8, y + 10], [x - w * 0.72, y - 2], [x + w * 0.72, y - 1], [x + w * 0.8, y + 11]];
  wash(L, step, "#5b5a6a", { blots: 3 });
  pen(L, loop(step), 1.7);
}

const SNOW = "#b4c0da"; // in lamplight it turns warm by itself

/** Snow that lies on a line, such as a ridge or a slope: thin at its ends, and it hangs over a little. `down` is the way it hangs. */
export function snow(L, line, thick = 9, down = [0, 1]) {
  const n = line.length - 1;
  const lower = line.map(([x, y], i) => {
    const t = thick * (0.35 + 0.65 * Math.sin((i / n) * Math.PI)) * L.R.r(0.5, 1.35);
    return [x + down[0] * t, y + down[1] * t];
  });
  const p = [...line.map(([x, y]) => [x - down[0] * 3, y - 4]), ...lower.reverse()];
  wash(L, p, SNOW, { blots: 3, warm: 0.1, lit: 0.12, dark: 0.22 });
  pen(L, loop(p), 1.2, { passes: 1, a: 0.6, wob: 0.6 });
}

/** Slates between two slopes. `left` and `right` run from the eaves to the ridge. */
export function roof(L, left, right, col, rows = 11) {
  const shape = [...left, ...right.slice().reverse()];
  wash(L, shape, col, { lit: 0.36, dark: 0.55, blots: 16, size: 0.7 });
  const on = (line, t) => {
    const k = Math.min(line.length - 1.001, t * (line.length - 1));
    return at(line[Math.floor(k)], line[Math.floor(k) + 1], k % 1);
  };
  for (let r = 1; r < rows; r++) {
    const a = on(left, r / rows);
    const b = on(right, r / rows);
    const w = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (w < 12) continue;
    const n = Math.max(1, Math.round(w / 26));
    for (let k = 0; k < n; k++) {
      if (L.R() < 0.14) continue;
      const p = at(a, b, (k + (r % 2) * 0.5) / (n + 0.5));
      const q = at(a, b, (k + 1 + (r % 2) * 0.5) / (n + 0.5));
      pen(L, quad(p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + 7], q, 5), 1.05, { passes: 1, a: 0.7, wob: 0.4 });
    }
  }
  hatch(L, shape, 0.66, 5, 0.45, 0.8);
  pen(L, left, 2.4, { over: 6 });
  pen(L, right, 2.6, { over: 6 });
  pen(L, [left[0], right[0]], 2.2, { over: 5 });
  // snow under the ridge, sliding down, and a rest of it above the eaves
  const n = 18;
  const edge = Array.from({ length: n + 1 }, (_, i) => at(on(left, 0.8 - L.R.r(0, 0.16)), on(right, 0.8 - L.R.r(0, 0.16)), i / n));
  const top = [on(left, 0.999), on(right, 0.999)];
  const cap = [on(left, 0.86), top[0], top[1], on(right, 0.86), ...edge.slice(1, -1).reverse()];
  wash(L, cap, SNOW, { blots: 6, warm: 0.1, lit: 0.14, dark: 0.3 });
  pen(L, [on(right, 0.86), ...edge.slice(1, -1).reverse(), on(left, 0.86)], 1.2, { passes: 1, a: 0.6, wob: 0.8 });
  const eaves = Array.from({ length: 25 }, (_, i) => at(on(left, 0.05), on(right, 0.05), i / 24));
  for (const [a, b] of [[0, 9], [11, 17], [18, 24]]) snow(L, eaves.slice(a, b + 1), 9);
}

/** Plaster and beams. `p` runs from the top left, clockwise. */
export function framed(L, p, col, posts, brace = true) {
  wash(L, p, col, { blots: 14, warm: 0.5, lit: 0.34, dark: 0.45, size: 0.6 });
  hatch(L, p, 0.82, 6, 0.35);
  const [a, b, c, d] = p;
  for (let k = 0; k <= posts; k++) beam(L, at(a, b, k / posts), at(d, c, k / posts), k % posts ? 11 : 15);
  if (brace) {
    beam(L, at(at(a, b, 0.02), at(d, c, 0.02), 0.9), at(a, b, 1 / posts), 9);
    beam(L, at(at(a, b, 0.98), at(d, c, 0.98), 0.9), at(a, b, 1 - 1 / posts), 9);
  }
  beam(L, [a[0] - 6, a[1]], [b[0] + 6, b[1]], 14);
  beam(L, [d[0] - 10, d[1]], [c[0] + 10, c[1]], 16);
}

export const between = (p, u0, v0, u1, v1) => {
  const q = (u, v) => at(at(p[0], p[1], u), at(p[3], p[2], u), v);
  return [q(u0, v0), q(u1, v0), q(u1, v1), q(u0, v1)];
};

export function stoneFloor(L, p, col) {
  wash(L, p, col, { blots: 14, lit: 0.34, dark: 0.45, size: 0.6 });
  stones(L, p[0][0] + 12, p[0][1] + 12, p[1][0] - 24, p[2][1] - 14, 46, 0.6);
  hatch(L, p, 0.8, 6, 0.4);
  pen(L, [p[0], p[3]], 2.2, { over: 5 });
  pen(L, [p[1], p[2]], 2.6, { over: 5 });
}

// ---- the four -----------------------------------------------------------------------------------

/** A tall gable that leans over the lane. */
function gabled(L) {
  chimney(L, 352, 220, 34, 120, "#5b4147", 6);
  const floor = [[78, 398], [404, 394], [398, 800], [84, 800]];
  stoneFloor(L, floor, "#4a4c64");
  pane(L, [[108, 688], [246, 686], [246, 766], [108, 768]], 5, 2);
  door(L, 324, 800, 78, 128, "#5a3634");
  for (const x of [128, 268]) pane(L, [[x, 474], [x + 84, 473], [x + 84, 588], [x, 589]], 3, 3);
  const up = [[64, 256], [412, 246], [418, 396], [60, 402]];
  const peak = quad([56, 262], [150, 170], [226, 40], 14);
  const gable = [...peak, ...quad([226, 40], [322, 150], [424, 250], 14)];
  wash(L, gable, "#6f6563", { blots: 12, warm: 0.5, lit: 0.36, dark: 0.45 });
  beam(L, [232, 80], [234, 250], 12);
  beam(L, [150, 180], [318, 172], 12);
  beam(L, [152, 182], [110, 252], 9);
  beam(L, [318, 174], [368, 246], 9);
  pane(L, [[204, 196], [262, 194], [262, 238], [204, 240]], 2, 2);
  framed(L, up, "#6f6563", 4);
  pane(L, between(up, 0.29, 0.2, 0.47, 0.78));
  pane(L, between(up, 0.54, 0.2, 0.72, 0.78));
  // two slopes of roof seen edge on, thick and sagging
  const slope = (line, side) => {
    const under = line.map(([x, y]) => [x - side * 4, y + 26]);
    const p = [...line, ...under.reverse()];
    wash(L, p, "#6b3433", { blots: 8, warm: 0.7, lit: 0.5, dark: 0.55, size: 1.4 });
    for (let k = 1; k < line.length - 1; k++) pen(L, [line[k], [line[k][0] - side * 3, line[k][1] + 23]], 1.1, { passes: 1, a: 0.7 });
    pen(L, loop(p), 2.3);
    snow(L, line.slice(2, -1), 10, [-side * 0.25, 1]);
  };
  slope(quad([32, 270], [146, 164], [224, 16], 15), -1);
  slope(quad([224, 16], [330, 142], [448, 258], 15), 1);
  pen(L, [[224, 18], [222, -2]], 2.6, { passes: 1, wob: 0.3 });
}

/** Long and low, with a dormer and a roof like a tired saddle. */
function saddle(L) {
  chimney(L, 118, 170, 36, 116, "#5b4147", -7);
  const floor = [[52, 392], [432, 398], [428, 800], [56, 800]];
  framed(L, floor, "#5f5a66", 5, false);
  door(L, 130, 800, 80, 130, "#33454a");
  pane(L, [[206, 684], [392, 686], [392, 768], [206, 766]], 6, 2);
  for (const x of [84, 206, 328]) pane(L, [[x, 470], [x + 70, 470], [x + 70, 584], [x, 584]], 2, 3);
  const up = [[44, 290], [440, 298], [442, 396], [42, 390]];
  framed(L, up, "#6a625f", 5);
  for (const u of [0.24, 0.44, 0.64]) pane(L, between(up, u, 0.18, u + 0.13, 0.76), 2, 2);
  const left = quad([14, 306], [58, 230], [92, 122], 12);
  const right = quad([468, 314], [420, 236], [396, 118], 12);
  roof(L, left, right, "#29404f", 9);
  const ridge = quad([88, 122], [240, 156], [400, 116], 16);
  L.C.strokeStyle = "#3d5563";
  L.C.lineWidth = 11;
  L.C.beginPath();
  ridge.forEach((q, i) => (i ? L.C.lineTo(...q) : L.C.moveTo(...q)));
  L.C.stroke();
  pen(L, ridge.map(([x, y]) => [x, y - 6]), 2.4, { over: 5 });
  snow(L, ridge.map(([x, y]) => [x, y - 5]), 10);
  pen(L, ridge.map(([x, y]) => [x, y + 6]), 1.5, { passes: 1 });
  // the dormer
  const face = [[206, 214], [282, 212], [284, 282], [204, 284]];
  wash(L, face, "#6a625f", { blots: 4 });
  pen(L, loop(face), 1.8);
  pane(L, [[222, 224], [267, 223], [267, 272], [222, 273]], 2, 2);
  const cap = [[190, 220], [244, 156], [298, 217], [282, 222], [244, 182], [206, 224]];
  wash(L, cap, "#40325a", { blots: 4, lit: 0.5 });
  hatch(L, cap, 0.6, 5, 0.5);
  pen(L, loop(cap), 2.1);
  snow(L, [...quad([198, 212], [220, 184], [244, 157], 6), ...quad([244, 157], [268, 184], [290, 210], 6).slice(1)], 9);
}

/** Narrow, with a turret on its shoulder. */
function turret(L) {
  const floor = [[66, 394], [380, 392], [376, 800], [70, 800]];
  stoneFloor(L, floor, "#51495c");
  door(L, 226, 800, 84, 134, "#40325a");
  pane(L, [[92, 692], [162, 691], [162, 766], [92, 767]], 3, 2);
  pane(L, [[288, 691], [354, 690], [354, 766], [288, 766]], 3, 2);
  for (const x of [104, 212]) pane(L, [[x, 478], [x + 74, 477], [x + 74, 596], [x, 597]], 2, 3);
  const up = [[56, 236], [352, 232], [386, 392], [58, 396]];
  framed(L, up, "#6c5f62", 4);
  pane(L, between(up, 0.28, 0.24, 0.45, 0.8), 2, 3);
  pane(L, between(up, 0.53, 0.24, 0.7, 0.8), 2, 3);
  roof(L, quad([28, 252], [92, 178], [146, 62], 12), quad([372, 248], [310, 168], [262, 58], 12), "#40325a", 10);
  pen(L, [[142, 62], [266, 57]], 2.6, { over: 8 });
  snow(L, Array.from({ length: 9 }, (_, i) => at([142, 60], [266, 55], i / 8)), 9);
  // the turret
  const [x, w] = [386, 104];
  const shaft = [[x - w / 2, 210], [x + w / 2, 208], [x + w / 2 - 3, 410], [x + 26, 456], [x, 474], [x - 26, 456], [x - w / 2 + 4, 410]];
  wash(L, shaft, "#5a566e", { blots: 12, lit: 0.45, dark: 0.6 });
  hatch(L, shaft, 0.66, 5, 0.5);
  stones(L, x - 40, 222, x + 10, 400, 16, 0.6);
  pen(L, loop(shaft), 2.3);
  pen(L, arc(x - w / 2 + 3, x + w / 2 - 3, 408, -4), 1.5, { passes: 1 });
  pane(L, [[x - 22, 262], [x + 18, 261], [x + 18, 340], [x - 22, 341]], 2, 4);
  const hat = [...quad([x - 74, 220], [x - 26, 120], [x + 20, 8], 16), ...quad([x + 20, 8], [x + 34, 118], [x + 72, 214], 16)];
  wash(L, hat, "#6b3433", { blots: 9, warm: 0.7, lit: 0.5, dark: 0.65 });
  hatch(L, hat, 0.56, 5, 0.55, 1.1);
  for (let k = 1; k < 13; k++) pen(L, arc(x - 74 + k * 7, x + 72 - k * 4.4, 218 - k * 16, -5), 0.95, { passes: 1, a: 0.6, gap: 0.3 });
  pen(L, hat, 2.4);
  pen(L, arc(x - 74, x + 72, 218, -7), 2.2);
  snow(L, hat.slice(1, 14), 13, [0.8, 0.6]);
  snow(L, arc(x - 66, x + 62, 210, -7), 9);
}

/** A bell-shaped roof with a round window, mossy with age. */
function bell(L) {
  chimney(L, 128, 236, 32, 128, "#5b4147", 5);
  const floor = [[70, 396], [416, 392], [410, 800], [74, 800]];
  framed(L, floor, "#66585a", 4, false);
  door(L, 352, 800, 78, 130, "#6b3433");
  pane(L, [[98, 686], [290, 685], [290, 767], [98, 768]], 6, 2);
  for (const x of [98, 204, 310]) pane(L, [[x, 470], [x + 72, 470], [x + 72, 586], [x, 586]], 2, 3);
  const up = [[60, 292], [424, 286], [428, 392], [58, 398]];
  framed(L, up, "#75695f", 4);
  pane(L, between(up, 0.29, 0.18, 0.47, 0.78), 3, 2);
  pane(L, between(up, 0.54, 0.18, 0.72, 0.78), 3, 2);
  const left = [...quad([20, 312], [84, 292], [104, 200], 10), ...quad([104, 200], [130, 84], [236, 34], 10).slice(1)];
  const right = [...quad([464, 306], [402, 286], [384, 196], 10), ...quad([384, 196], [356, 80], [240, 34], 10).slice(1)];
  roof(L, left, right, "#3d5049", 13);
  const eye = ring(242, 168, 44, 43, 30);
  wash(L, eye, "#5a4a44", { blots: 4, warm: 0.6 });
  pen(L, loop(eye), 2.1);
  const glass = ring(242, 168, 31, 30, 26);
  wash(L, glass, "#1a1826", { blots: 0 });
  pen(L, loop(glass), 1.8);
  const bars = [[[211, 168], [273, 167]], [[242, 138], [243, 198]]];
  for (const b of bars) pen(L, b, 1.6, { passes: 1, wob: 0.4 });
  L.lit.push({ p: glass, bars });
  pen(L, [[238, 36], [240, 8]], 2.8, { passes: 1, wob: 0.3 });
}

// ---- light in the windows -------------------------------------------------------------------------

/** Lays the light into every window of a finished picture: gold low down, amber near the top, bars left dark. */
export function light(picture, scale, lit, k = 1, dx = 0, dy = 0, around = true) {
  const c = picture.getContext("2d");
  c.save();
  c.scale(scale, scale);
  c.translate(dx, dy);
  for (const { p } of around ? lit : []) {
    const xs = p.map((q) => q[0]);
    const ys = p.map((q) => q[1]);
    const [x, y] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    const r = Math.max(Math.max(...xs) - x, Math.max(...ys) - y) + 46;
    c.globalCompositeOperation = "source-atop";
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(240,168,84,${0.42 * k})`);
    g.addColorStop(1, "rgba(240,168,84,0)");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  for (const { p, bars } of lit) {
    const ys = p.map((q) => q[1]);
    const g = c.createLinearGradient(0, Math.max(...ys), 0, Math.min(...ys));
    g.addColorStop(0, "#ffd889");
    g.addColorStop(0.5, "#f4b355");
    g.addColorStop(1, "#c97d3a");
    c.globalAlpha = 0.72 + 0.28 * k;
    c.fillStyle = g;
    trace(c, p);
    c.fill();
    c.globalAlpha = 1;
    c.strokeStyle = "rgba(38,26,34,.9)";
    c.lineWidth = 1.8;
    for (const [a, b] of bars) {
      c.beginPath();
      c.moveTo(...a);
      c.lineTo(...b);
      c.stroke();
    }
    c.lineWidth = 2.2;
    trace(c, p);
    c.stroke();
  }
  c.restore();
  return picture;
}

const HOUSES = { 1: gabled, 2: saddle, 3: turret, 4: bell };
const LAMP = [-22, 262]; // the street lamp by its left wall: x, and height above the doorstep

/** One house, `k` from 1: the sketch, the whole house, and the light of its windows. */
export const paintHouse = (k, part) => (scale) => {
  const { w, h } = HOUSE;
  const L = layer(Math.max(1.4, scale), 490 + k * 11);
  L.lit = [];
  HOUSES[k](L);
  // a dark, damp line where the wall meets the ground
  for (let x = 60; x < w - 60; x += 9) puddle(L, x, h - 19, 14, 5, "#0b0c18", 0.5, 4);
  const look = [scale, { edge: 1.2, loose: 0.6 }, { view: [0, 0, w, h], grain: 0.7 }];
  if (part === "ink") return sketch(L, PAPER, ...look);
  if (part === "windows") {
    return onlyLight(finished(L, ...look), scale, L.lit);
  }
  return warmed(finished(L, ...look), scale, [LAMP[0], h - 20 - LAMP[1]], 520, 0.5);
};

/** The light of the windows without the house. */
export function onlyLight(picture, scale, lit) {
  const out = canvas(picture.width, picture.height);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  for (const { p } of lit) {
    const xs = p.map((q) => q[0]);
    const ys = p.map((q) => q[1]);
    const [x, y] = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
    const r = Math.max(Math.max(...xs) - x, Math.max(...ys) - y) + 46;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(240,168,84,.42)");
    g.addColorStop(1, "rgba(240,168,84,0)");
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // not beyond the walls
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "destination-in";
  c.drawImage(picture, 0, 0);
  c.globalCompositeOperation = "source-over";
  return light(out, scale, lit, 1, 0, 0, false);
}

// ---- the lane: a dim row of houses further back, and cobbles. It repeats to both sides ---------------

export const LANE = { w: 1560, top: 40, h: 820, step: 520 };

/** One of the three stretches the lane is made of, `k` from 0. It comes with soft ends, so that the light of one lamp runs
    into the next. */
export const paintLane = (k, part) => (scale) => {
  const L = layer(Math.max(1, scale), 611);
  L.lit = [];
  const { C } = L;
  const once = (dx) => {
    const R = rng(612);
    L.R = rng(613);
    const lit = [];
    let x = 0;
    const widths = [205, 165, 235, 185, 145, 225, 175, 225];
    widths.forEach((w, k) => {
      const h = R.r(210, 330);
      const base = 716;
      const top = base - h;
      const peak = top - R.r(110, 190);
      const mid = x + w * R.r(0.4, 0.6);
      const col = mix("#2c3553", R.pick(["#3a3350", "#25304a", "#39405c"]), R());
      const px = (u) => u + dx;
      if (R() < 0.6) {
        const cx = x + w * R.r(0.65, 0.8);
        const stack = [[px(cx), top], [px(cx + 2), peak + 26], [px(cx + 24), peak + 25], [px(cx + 24), top]];
        wash(L, stack, col, { blots: 2, lit: 0.2, dark: 0.3 });
        pen(L, stack, 1.4, { passes: 1, a: 0.6 });
      }
      const wall = [[px(x + 4), top], [px(x + w - 4), top], [px(x + w), base], [px(x), base]];
      wash(L, wall, col, { blots: 8, lit: 0.2, dark: 0.4 });
      pen(L, [wall[0], wall[3]], 1.4, { passes: 1, a: 0.6 });
      pen(L, [wall[1], wall[2]], 1.7, { passes: 1, a: 0.6 });
      const cap = [...quad([px(x - 14), top + 12], [px(x + w * 0.24), top - 36], [px(mid), peak], 12), ...quad([px(mid), peak], [px(x + w * 0.74), top - 40], [px(x + w + 14), top + 10], 12)];
      wash(L, cap, mix(col, R.pick(["#1c2440", "#3b2b3c", "#22364a"]), 0.6), { blots: 7, lit: 0.24, dark: 0.45 });
      hatch(L, cap, 0.6, 6, 0.4, 1);
      pen(L, loop(cap), 1.7, { a: 0.75 });
      L.C.globalAlpha = 0.62; // far away, in the mist
      snow(L, cap.slice(3, -3), 9);
      L.C.globalAlpha = 1;
      // most people have gone to bed
      for (let r = 0; r < 3; r++) for (let q = 0; q < 2; q++) {
        const wx = x + w * (0.27 + q * 0.38) + R.r(-5, 5);
        const wy = top + 26 + r * 66;
        if (wy > base - 60) continue;
        const p = [[px(wx), wy], [px(wx + 26), wy - 1], [px(wx + 26), wy + 36], [px(wx), wy + 36]];
        wash(L, p, "#141828", { blots: 0 });
        pen(L, loop(p), 1.3, { passes: 1, a: 0.7 });
        const mull = [[[px(wx + 13), wy], [px(wx + 13), wy + 36]], [[px(wx), wy + 18], [px(wx + 26), wy + 18]]];
        if ((k * 5 + r * 3 + q) % 7 === 0) lit.push({ p, bars: mull });
        else for (const b of mull) pen(L, b, 1, { passes: 1, a: 0.6 });
      }
      x += w;
    });
    // the lane
    const ground = [[dx - 4, 706], [dx + LANE.w + 4, 706], [dx + LANE.w + 4, 870], [dx - 4, 870]];
    wash(L, ground, "#2d3047", { blots: 0, lit: 0.0, dark: 0.0 });
    for (let k = 0; k < 70; k++) puddle(L, dx + L.R.r(60, LANE.w - 60), L.R.r(716, 860), L.R.r(30, 90), L.R.r(6, 16), L.R.pick(["#4a4456", "#1b1e33", "#5a4a4a", "#23294a"]), 0.4);
    let y = 712;
    for (let r = 0; r < 8; r++) {
      const size = 17 + r * 4.4;
      const n = Math.round(LANE.w / (size * 1.8));
      for (let k = 0; k < n; k++) {
        const cx = dx + ((k + (r % 2) * 0.5 + L.R.r(-0.08, 0.08)) * LANE.w) / n;
        const s = [...ring(cx, y + size * 0.4, size * 0.84, size * 0.42, 12, Math.PI, TAU)];
        if (L.R() < 0.5) {
          C.fillStyle = rgba(L.R.pick(["#6a6478", "#171a2c", "#5d5055"]), L.R.r(0.12, 0.34));
          trace(C, ring(cx, y + size * 0.42, size * 0.8, size * 0.4, 12));
          C.fill();
        }
        pen(L, s, 1.3, { passes: 1, a: L.R.r(0.45, 0.9), wob: 0.7 });
      }
      y += size * 0.6;
    }
    return lit;
  };
  once(-LANE.w);
  once(LANE.w);
  const lit = once(0);
  const look = [scale, { edge: 1, loose: 0.7, ink: 0.8 }, { view: [0, LANE.top, LANE.w + SOFT, LANE.h], grain: 0.7 }];
  const out = part === "ink" ? sketch(L, "#343e5a", ...look) : finished(L, ...look);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  c.translate(0, -LANE.top);
  if (part !== "ink") {
    // mist between the two rows
    c.globalCompositeOperation = "source-atop";
    const g = c.createLinearGradient(0, 260, 0, 716);
    g.addColorStop(0, "rgba(38,50,84,.3)");
    g.addColorStop(1, "rgba(70,84,118,.42)");
    c.fillStyle = g;
    c.fillRect(0, 0, LANE.w + SOFT, 704);
    c.setTransform(1, 0, 0, 1, 0, 0);
    light(out, scale, lit, 0.4, 0, -LANE.top);
    c.scale(scale, scale);
    c.translate(0, -LANE.top);
  }
  // the cobbles are lost in the dark at the front
  c.globalCompositeOperation = "destination-out";
  const dark = c.createLinearGradient(0, 806, 0, 858);
  dark.addColorStop(0, "rgba(0,0,0,0)");
  dark.addColorStop(1, "#000");
  c.fillStyle = dark;
  c.fillRect(0, 806, LANE.w + SOFT, 60);
  return stretch(joined(out, scale), scale, k);
};

const SOFT = 130;

/** The paint runs differently at both ends of the lane: the extra piece on the right goes softly over the left end. */
function joined(picture, scale) {
  const w = Math.round(SOFT * scale);
  const over = canvas(w, picture.height);
  const c = over.getContext("2d");
  c.drawImage(picture, -(picture.width - w), 0);
  c.globalCompositeOperation = "destination-in";
  const g = c.createLinearGradient(0, 0, w, 0);
  g.addColorStop(0, "#000");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(0, 0, w, over.height);
  const out = canvas(picture.width - w, picture.height);
  out.getContext("2d").drawImage(picture, 0, 0);
  out.getContext("2d").drawImage(over, 0, 0);
  return out;
}

/** One of the three stretches, with the ends of its neighbours faded out. */
function stretch(picture, scale, k) {
  const w = LANE.step + SOFT * 2;
  const out = canvas(w * scale, LANE.h * scale);
  const c = out.getContext("2d");
  const x = (k * LANE.step - SOFT) * scale;
  for (const turn of [-1, 0, 1]) c.drawImage(picture, Math.round(turn * picture.width - x), 0);
  c.globalCompositeOperation = "destination-in";
  const g = c.createLinearGradient(0, 0, out.width, 0);
  const soft = SOFT / w;
  for (const [t, a] of [[0, 0], [soft * 0.5, 0.4], [soft, 1], [1 - soft, 1], [1 - soft * 0.5, 0.4], [1, 0]]) g.addColorStop(t, `rgba(0,0,0,${a})`);
  c.fillStyle = g;
  c.fillRect(0, 0, out.width, out.height);
  return out;
}
