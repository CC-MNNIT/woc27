// The problem statements before they are announced: a closed book on the desk, strapped shut, with one eye in the brass wheel on its
// cover. It sleeps until somebody presses it. The eye is two pictures more: the eyeball between its lids, and the iris that looks around.

import { layer, pen, puddle, quad, rgba, TAU, trace, wash } from "../castle/tools.js";
import { paintLayer } from "../castle/watercolour.js";
import { crop } from "./surfaces.js";

const LEATHER = "#6a2f33";
const DARK = "#3a1d24";
const BRASS = "#a67c42";
const PAPER = "#d9c69c";

const ring = (x, y, rx, ry = rx, n = 48, from = 0, to = TAU) =>
  Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(from + ((to - from) * i) / n) * rx, y + Math.sin(from + ((to - from) * i) / n) * ry]);
const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const shut = (pts) => [...pts, pts[0]];

/** The whole picture, and the book in it */
export const ASLEEP = { w: 800, h: 960, x: 70, y: 60, bw: 620, bh: 800 };
const EYE = { x: ASLEEP.x + 330, y: ASLEEP.y + 385, w: 118, h: 62 };
/** What the two pictures of the eye cut out of it */
export const EYE_BOX = { x: EYE.x - 140, y: EYE.y - 90, w: 280, h: 180 };

/** The upper and the lower lid, from the left corner of the eye to the right one */
const lids = (up, down) => [
  quad([EYE.x - EYE.w, EYE.y + 6], [EYE.x - 8, EYE.y - up * 2], [EYE.x + EYE.w, EYE.y - 4], 30),
  quad([EYE.x - EYE.w, EYE.y + 6], [EYE.x + 8, EYE.y + down * 2], [EYE.x + EYE.w, EYE.y - 4], 30),
];

function rivet(L, x, y, r = 6) {
  wash(L, ring(x, y, r, r, 14), BRASS, { blots: 1, lit: 0.7 });
  pen(L, ring(x, y, r, r, 14), 1.4, { passes: 1 });
}

function corner(L, x, y, sx, sy) {
  const p = [[0, 0], [118, 0], [96, 22], [70, 30], [52, 52], [30, 70], [22, 96], [0, 118]].map(([a, b]) => [x + a * sx, y + b * sy]);
  wash(L, p, BRASS, { blots: 6, warm: 0.6, lit: 0.5, dark: 0.45 });
  pen(L, shut(p), 2.4, { passes: 2 });
  pen(L, [[10, 84], [16, 62], [40, 40], [62, 16], [84, 10]].map(([a, b]) => [x + a * sx, y + b * sy]), 1.2, { passes: 1, a: 0.7 });
  for (const [a, b] of [[15, 15], [78, 13], [13, 78]]) rivet(L, x + a * sx, y + b * sy, 5);
}

export function paintAsleep(scale) {
  const L = layer(scale, 77, [ASLEEP.w, ASLEEP.h]);
  const { C, R } = L;
  const { x, y, bw: w, bh: h } = ASLEEP;
  // its shadow on the desk, away from the candle
  for (let i = 0; i < 3; i++) puddle(L, x + w / 2 + 34, y + h / 2 + 40, w * 0.52, h * 0.52, "#05040a", 0.5, 10);

  // the lower board and the pages, a little to the right and below
  const under = box(x + 26, y + 30, w + 8, h + 8);
  wash(L, under, DARK, { blots: 6 });
  pen(L, shut(under), 2.6, { passes: 2 });
  const pages = box(x + 14, y + 12, w + 10, h + 14);
  wash(L, pages, PAPER, { blots: 10, warm: 0.9, lit: 0.2, dark: 0.3 });
  pen(L, shut(pages), 2);
  for (let i = 1; i < 6; i++) pen(L, [[x + w - 2 + i * 4, y + 20 + i * 2], [x + w - 2 + i * 4, y + h + 20]], 0.9, { passes: 1, a: R.r(0.35, 0.8), gap: 0.08 });
  for (let i = 1; i < 6; i++) pen(L, [[x + 18, y + h - 2 + i * 4], [x + w + 18, y + h - 2 + i * 4]], 0.9, { passes: 1, a: R.r(0.35, 0.8), gap: 0.08 });

  // the cover
  const cover = [[x + 5, y], [x + w - 4, y + 2], [x + w, y + 8], [x + w + 1, y + h - 7], [x + w - 6, y + h], [x + 6, y + h + 1], [x, y + h - 6], [x - 1, y + 6]];
  wash(L, cover, LEATHER, { blots: 30, warm: 0.5, lit: 0.42, dark: 0.5, size: 0.3, pale: false });
  for (let i = 0; i < 26; i++) puddle(L, x + R.r(30, w - 30), y + R.r(30, h - 30), R.r(30, 90), R.r(30, 90), R.pick(["#7c3c3c", "#4a2029", "#74383a", "#3b1a26"]), R.r(0.12, 0.26), 12);
  pen(L, shut(cover), 3.6, { passes: 3, gap: 0.01 });
  // the hinge beside the spine
  for (const dx of [44, 54]) pen(L, [[x + dx, y + 4], [x + dx + 1, y + h - 4]], dx === 44 ? 2.6 : 1.1, { passes: 2, a: 0.9 });
  C.fillStyle = rgba("#120a12", 0.28);
  C.fillRect(x + 43, y + 3, 12, h - 6);
  // pressed lines
  for (const [d, t] of [[82, 2], [94, 1]]) pen(L, shut(box(x + d, y + d - 40, w - d * 1.45, h - d * 2 + 80)), t, { passes: 1, a: 0.75 });
  // scratches of its years
  for (let i = 0; i < 18; i++) {
    const [sx, sy] = [x + R.r(70, w - 60), y + R.r(40, h - 40)];
    pen(L, [[sx, sy], [sx + R.r(-26, 26), sy + R.r(8, 34)]], 0.9, { passes: 1, a: 0.5 });
  }

  // two straps, with their clasps
  for (const sy of [y + 112, y + h - 176]) {
    const strap = [[x - 3, sy], [x + w + 26, sy + 3], [x + w + 26, sy + 63], [x - 3, sy + 60]];
    puddle(L, x + w / 2, sy + 66, w * 0.52, 14, "#0c0710", 0.5, 6);
    wash(L, strap, "#45302a", { blots: 16, warm: 0.5, lit: 0.34, dark: 0.5, size: 0.9 });
    pen(L, shut(strap), 2.6, { passes: 2 });
    for (const dy of [9, 52]) for (let u = x + 8; u < x + w + 16; u += 17) pen(L, [[u, sy + dy], [u + 9, sy + dy]], 1.3, { passes: 1, a: 0.8, wob: 0.3 });
    const clasp = [[x + w - 92, sy - 9], [x + w + 22, sy - 7], [x + w + 22, sy + 70], [x + w - 92, sy + 69], [x + w - 108, sy + 30]];
    wash(L, clasp, BRASS, { blots: 8, warm: 0.6, lit: 0.6, dark: 0.45 });
    pen(L, shut(clasp), 2.5, { passes: 2 });
    const slot = ring(x + w - 36, sy + 31, 25, 17, 24);
    wash(L, slot, "#241a1f", { blots: 1, lit: 0.05 });
    pen(L, slot, 2);
    const tongue = [[x + w - 60, sy + 26], [x + w - 4, sy + 27], [x + w - 4, sy + 36], [x + w - 60, sy + 36]];
    wash(L, tongue, "#c69a58", { blots: 1, lit: 0.6 });
    pen(L, shut(tongue), 1.6);
    for (const [dx, dy] of [[-82, 5], [12, 7], [12, 56], [-82, 56]]) rivet(L, x + w + dx, sy + dy, 4.5);
  }
  corner(L, x - 3, y - 3, 1, 1);
  corner(L, x + w + 3, y - 3, -1, 1);
  corner(L, x - 3, y + h + 3, 1, -1);
  corner(L, x + w + 3, y + h + 3, -1, -1);

  // the wheel round its eye
  const teeth = 22;
  const wheel = [];
  for (let i = 0; i < teeth; i++) {
    const at = (k, r) => wheel.push([EYE.x + Math.cos(((i + k) / teeth) * TAU) * r, EYE.y + Math.sin(((i + k) / teeth) * TAU) * r]);
    at(0, 166); at(0.1, 189); at(0.42, 189); at(0.52, 166);
  }
  for (let i = 0; i < 2; i++) puddle(L, EYE.x + 12, EYE.y + 16, 205, 205, "#0d0710", 0.55, 8);
  wash(L, wheel, BRASS, { blots: 22, warm: 0.6, lit: 0.55, dark: 0.5, size: 0.35 });
  pen(L, shut(wheel), 2.8, { passes: 2, gap: 0.01 });
  pen(L, ring(EYE.x, EYE.y, 156), 1.4, { passes: 1 });
  for (let i = 0; i < 11; i++) rivet(L, EYE.x + Math.cos(((i + 0.5) / 11) * TAU) * 145, EYE.y + Math.sin(((i + 0.5) / 11) * TAU) * 145, 5);
  // the leather inside it, wrinkled around the lid
  const socket = ring(EYE.x, EYE.y, 131);
  wash(L, socket, "#5b2a30", { blots: 14, warm: 0.5, lit: 0.34, dark: 0.55, size: 0.4, pale: false });
  pen(L, socket, 2.6, { passes: 2 });
  const [, low] = lids(EYE.h, 27);
  const full = [...lids(EYE.h * 0.95, 0)[0], ...[...low].reverse()];
  wash(L, full, "#7c3c3c", { blots: 8, warm: 0.7, lit: 0.5, dark: 0.4, size: 0.5, pale: false });
  for (const [up, a] of [[EYE.h * 0.95, 0.9], [EYE.h * 1.22, 0.6], [EYE.h * 1.5, 0.35]]) pen(L, lids(up, 0)[0], 1.7, { passes: 1, a });
  for (const [down, a] of [[40, 0.6], [55, 0.35]]) pen(L, lids(0, down)[1].slice(4, -4), 1.4, { passes: 1, a });
  // where the lids meet: one dark line, and the lashes
  pen(L, low, 5, { passes: 3, gap: 0 });
  for (let i = 3; i < 29; i += 2) {
    const [lx, ly] = low[i];
    const out = (i - 15) / 15;
    pen(L, quad([lx, ly], [lx + out * 8, ly + 12], [lx + out * 20, ly + 19 + R.r(-2, 4)], 5), 2, { passes: 1, gap: 0 });
  }
  return paintLayer(L, scale, { edge: 1.3, loose: 0.55, ink: 1 });
}

/** The eye wide open, without its iris: it lies over the closed one */
export function paintEye(scale) {
  const L = layer(scale, 41, [ASLEEP.w, ASLEEP.h]);
  const { R } = L;
  const [up, low] = lids(EYE.h, EYE.h * 0.74);
  const skin = [...lids(EYE.h * 1.2, 0)[0], ...[...lids(0, EYE.h * 0.98)[1]].reverse()];
  wash(L, skin, "#7c3c3c", { blots: 8, warm: 0.7, lit: 0.5, dark: 0.4, size: 0.5, pale: false });
  const ball = [...up, ...[...low].reverse()];
  wash(L, ball, "#e7d3a0", { blots: 8, warm: 1, lit: 0.1, dark: 0.3, size: 0.4 });
  puddle(L, EYE.x, EYE.y - 46, 110, 24, "#6d4536", 0.5, 8);
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1;
    const [vx, vy] = [EYE.x + side * R.r(82, 100), EYE.y + R.r(-8, 10)];
    pen(L, [[vx, vy], [vx - side * R.r(14, 34), vy + R.r(-10, 10)]], 0.8, { passes: 1, a: 0.35 });
  }
  for (const line of [lids(EYE.h * 1.2, 0)[0], lids(0, EYE.h * 0.98)[1]]) pen(L, line, 1.6, { passes: 1, a: 0.8 });
  pen(L, up, 5, { passes: 3, gap: 0 });
  pen(L, low, 2.8, { passes: 2, gap: 0 });
  for (let i = 3; i < 29; i += 2) {
    const [lx, ly] = up[i];
    const out = (i - 15) / 15;
    pen(L, quad([lx, ly], [lx + out * 10, ly - 10], [lx + out * 24, ly - 15 + R.r(-4, 2)], 5), 2, { passes: 1, gap: 0 });
  }
  return crop(paintLayer(L, scale, { edge: 1, loose: 0.3, ink: 1 }), scale, EYE_BOX.x, EYE_BOX.y, EYE_BOX.w, EYE_BOX.h);
}

/** The iris, a candle's yellow, with a slit like a cat's */
export function paintIris(scale) {
  const size = 120;
  const L = layer(scale, 9, [size, size]);
  const { C, R } = L;
  const m = size / 2;
  const iris = ring(m, m, 43);
  wash(L, iris, "#e0a23f", { blots: 8, warm: 1, lit: 0.3, dark: 0.3, size: 0.5 });
  for (const [r, c, a] of [[30, "#ffce6b", 0.8], [18, "#fff0c4", 0.5]]) puddle(L, m, m, r, r, c, a, 7);
  for (let i = 0; i < 40; i++) {
    const t = (i / 40) * TAU + R.r(-0.05, 0.05);
    pen(L, [[m + Math.cos(t) * R.r(15, 24), m + Math.sin(t) * R.r(18, 26)], [m + Math.cos(t) * 41, m + Math.sin(t) * 41]], 1, { passes: 1, a: R.r(0.3, 0.8), wob: 0.3 });
  }
  pen(L, iris, 3.4, { passes: 2, gap: 0 });
  const slit = [...quad([m, m - 34], [m + 17, m], [m, m + 34], 14), ...quad([m, m + 34], [m - 17, m], [m, m - 34], 14)];
  C.fillStyle = "#0e0a12";
  trace(C, slit);
  C.fill();
  const sheet = paintLayer(L, scale, { edge: 0.8, loose: 0.2, ink: 1 });
  const light = sheet.getContext("2d");
  if (light) {
    light.fillStyle = "rgba(255,250,230,.9)";
    light.beginPath();
    light.ellipse((m - 13) * scale, (m - 15) * scale, 6 * scale, 8 * scale, 0.5, 0, TAU);
    light.fill();
  }
  return sheet;
}
