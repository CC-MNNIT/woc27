// The picture frames: five for the team and one large one for the speaker. No two are the same shape.
// Each is drawn on its own corner of the page, with a hole where the photo goes and its shadow on the wall.

import { canvas, hatch, layer, mix, pen, puddle, quad, rgba, TAU, trace, wash } from "../castle/tools.js";
import { paintLayer } from "../castle/watercolour.js";

export const ring = (x, y, rx, ry = rx, n = 48, from = 0, to = TAU) =>
  Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(from + ((to - from) * i) / n) * rx, y + Math.sin(from + ((to - from) * i) / n) * ry]);

const SHADOW = "#07060d";
const loop = (p) => [...p, p[0]];

/** Cut the hole the photo shows through. */
function open(L, shape) {
  const { C, I } = L;
  C.save();
  C.globalCompositeOperation = "destination-out";
  C.fillStyle = "#000";
  trace(C, shape);
  C.fill();
  C.restore();
  I.fillStyle = "#000";
  trace(I, shape);
  I.fill();
  pen(L, loop(shape), 1.9, { wob: 0.6 });
}

/** Everything hangs a little off the wall: its shadow falls down and to the right, on the wall and on the photo. */
export function lift(picture, scale, far = 13, soft = 9) {
  const out = canvas(picture.width, picture.height);
  const c = out.getContext("2d");
  for (const [k, a] of [[0.45, 0.6], [1, 0.5]]) {
    c.shadowColor = rgba(SHADOW, a);
    c.shadowBlur = soft * k * 2 * scale;
    c.shadowOffsetX = far * k * scale;
    c.shadowOffsetY = far * k * 1.15 * scale;
    c.drawImage(picture, 0, 0);
  }
  c.shadowColor = "transparent";
  return out;
}

/** Cord from a bent nail down to the two shoulders of the frame. */
function cord(L, nx, ny, a, b) {
  for (const [end, bow] of [[a, 5], [b, -5]]) {
    const line = quad([nx, ny], [(nx + end[0]) / 2 + bow, (ny + end[1]) / 2 + 4], end, 16);
    L.C.strokeStyle = "#5a4c44";
    L.C.lineWidth = 3.4;
    L.C.beginPath();
    line.forEach((p, i) => (i ? L.C.lineTo(...p) : L.C.moveTo(...p)));
    L.C.stroke();
    pen(L, line, 1.5, { wob: 0.5 });
  }
  const nail = ring(nx, ny - 2, 6, 6, 12);
  wash(L, nail, "#6b6470", { blots: 1, lit: 0.7 });
  pen(L, loop(nail), 1.6, { passes: 1, wob: 0.3 });
}

const inset = (q, d) => {
  const [a, b, c, e] = q;
  return [[a[0] + d, a[1] + d], [b[0] - d, b[1] + d], [c[0] - d, c[1] - d], [e[0] + d, e[1] - d]];
};

/** One moulding, mitred at the corners. `hollow` moulding catches the light on the other side. */
function moulding(L, outer, inner, col, { hollow = false, blots = 5 } = {}) {
  const tone = hollow ? [-0.5, -0.3, 0.22, 0.12] : [0.24, -0.16, -0.42, 0.1]; // top, right, bottom, left
  for (let k = 0; k < 4; k++) {
    const n = (k + 1) % 4;
    const part = [outer[k], outer[n], inner[n], inner[k]];
    const t = tone[k];
    const base = t > 0 ? mix(col, "#d9bd97", t) : mix(col, "#14121f", -t);
    wash(L, part, base, { blots, lit: k % 2 ? 0.5 : 0.24, dark: 0.36, warm: 0.6, size: 1.3, pale: false });
    if (t < 0) hatch(L, part, k === 2 ? 0.05 : 0.3, 5, 0.42, k === 2 ? 0.5 : 0.9);
    pen(L, [outer[k], inner[k]], 1.3, { passes: 1, over: 3, wob: 0.4 });
  }
  pen(L, loop(outer), 2.1, { over: 5, wob: 0.8 });
  pen(L, loop(inner), 1.5, { over: 3, wob: 0.6 });
}

const at = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

function stud(L, x, y, r, col) {
  const s = ring(x, y, r, r, 14);
  wash(L, s, col, { blots: 1, lit: 0.8, dark: 0.6 });
  pen(L, loop(s), 1.2, { passes: 1, wob: 0.3 });
}

// ---- the team's five. Local page 440 x 560; the nail is at the top --------------------------

/** Dull old gilt with a block at each corner and a row of beads. */
function gilt(L) {
  const q = [[52, 92], [388, 84], [394, 508], [46, 514]];
  cord(L, 224, 20, [120, 92], [318, 88]);
  const a = inset(q, 36);
  const b = inset(q, 52);
  const c = inset(q, 62);
  moulding(L, q, a, "#7d6545");
  moulding(L, a, b, "#5a4636", { hollow: true, blots: 2 });
  moulding(L, b, c, "#8a7350", { blots: 2 });
  const mid = inset(q, 44);
  for (let k = 0; k < 4; k++) {
    const n = (k + 1) % 4;
    const count = k % 2 ? 19 : 13;
    for (let i = 1; i < count; i++) stud(L, ...at(mid[k], mid[n], i / count), 4.6, "#8d7650");
  }
  for (const [x, y] of inset(q, 19)) {
    const s = 26;
    const block = [[x - s, y - s], [x + s, y - s + 2], [x + s - 1, y + s], [x - s + 1, y + s - 1]];
    wash(L, block, "#86704c", { blots: 4, warm: 0.6 });
    pen(L, loop(block), 1.9, { over: 4 });
    pen(L, ring(x, y, 17, 17, 24), 1.4, { passes: 1 });
    for (let p = 0; p < 6; p++) pen(L, quad([x, y], [x + Math.cos(p * 1.047) * 9 - 3, y + Math.sin(p * 1.047) * 9], [x + Math.cos(p * 1.047 + 0.25) * 15, y + Math.sin(p * 1.047 + 0.25) * 15], 5), 1.1, { passes: 1, wob: 0.2 });
    stud(L, x, y, 4.5, "#a48d63");
  }
  open(L, c);
}

/** An oval in dark plum, hung from a faded bow. */
function oval(L) {
  const [x, y] = [220, 312];
  const big = ring(x, y, 170, 214, 72).map(([u, v]) => [u + (v - y) * -0.02, v]);
  const e = (d) => ring(x, y, 170 - d, 214 - d, 72).map(([u, v]) => [u + (v - y) * -0.02, v]);
  wash(L, big, "#55415f", { blots: 16, lit: 0.6, dark: 0.7, size: 0.4 });
  hatch(L, big, 0.74, 5, 0.5);
  pen(L, loop(big), 2.4);
  // a twisted rope between two plain rims
  const outer = e(12);
  const inner = e(32);
  wash(L, outer, "#7b6549", { blots: 14, warm: 0.7, lit: 0.55, dark: 0.55, size: 0.3 });
  pen(L, loop(outer), 1.5, { wob: 0.6 });
  for (let k = 0; k < 72; k++) {
    const n = (k + 2) % 72;
    pen(L, quad(outer[k], at(outer[n], inner[k], 0.35), inner[n], 4), 1.15, { passes: 1, wob: 0.2, gap: 0.05 });
  }
  wash(L, inner, "#3c2f49", { blots: 6, lit: 0.1, dark: 0.1 });
  pen(L, loop(inner), 1.7, { wob: 0.6 });
  const lip = e(46);
  wash(L, lip, "#816a4b", { blots: 6, warm: 0.7 });
  open(L, e(53));
  pen(L, loop(lip), 1.2, { passes: 1, wob: 0.5 });
  // the bow hides the nail
  const cloth = "#6b3433";
  for (const s of [-1, 1]) {
    const tail = [[x + s * 4, 58], [x + s * 30, 104], [x + s * 24, 116], [x + s * 42, 122], [x + s * 40, 102], [x + s * 16, 56]];
    wash(L, tail, mix(cloth, "#1a1420", 0.25), { blots: 2, warm: 0.6 });
    pen(L, loop(tail), 1.6, { passes: 1, wob: 0.6 });
    const wing = [...quad([x, 54], [x + s * 26, 8], [x + s * 62, 30], 10), ...quad([x + s * 62, 30], [x + s * 70, 66], [x + s * 48, 76], 8), ...quad([x + s * 48, 76], [x + s * 22, 76], [x, 58], 8)];
    wash(L, wing, cloth, { blots: 4, warm: 0.7, lit: 0.5 });
    hatch(L, wing, 0.55, 5, 0.45);
    pen(L, wing, 1.9);
    pen(L, quad([x + s * 8, 52], [x + s * 26, 36], [x + s * 46, 42], 8), 1, { passes: 1 });
    pen(L, quad([x + s * 8, 58], [x + s * 26, 62], [x + s * 44, 60], 8), 1, { passes: 1 });
  }
  const knot = ring(x, 56, 13, 12, 14);
  wash(L, knot, "#7a403c", { blots: 1 });
  pen(L, loop(knot), 1.7);
}

/** Four rough boards nailed across each other, like something from the workshop. */
function boards(L) {
  cord(L, 214, 24, [128, 104], [306, 98]);
  const plank = (p, col) => {
    wash(L, p, col, { blots: 9, warm: 0.7, lit: 0.36, dark: 0.45, size: 1.1, pale: false });
    const long = Math.hypot(p[1][0] - p[0][0], p[1][1] - p[0][1]) > Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]);
    const [a, b, c, d] = long ? p : [p[1], p[2], p[3], p[0]];
    for (let k = 1; k < 7; k++) {
      const s = L.R.r(0, 0.3);
      const e = L.R.r(0.6, 1);
      const t = k / 7 + L.R.r(-0.04, 0.04);
      const from = at(at(a, d, t), at(b, c, t), s);
      const to = at(at(a, d, t), at(b, c, t), e);
      pen(L, quad(from, [(from[0] + to[0]) / 2 + L.R.r(-4, 4), (from[1] + to[1]) / 2 + L.R.r(-4, 4)], to, 14), 0.95, { passes: 1, a: 0.6, gap: 0.12 });
    }
    pen(L, loop(p), 2.2, { over: 6 });
  };
  plank([[66, 76], [120, 80], [112, 540], [60, 536]], "#5c463b");
  plank([[326, 72], [378, 70], [386, 530], [332, 536]], "#4e3b37");
  plank([[28, 104], [412, 92], [414, 146], [30, 160]], "#6a5040");
  plank([[24, 456], [408, 464], [406, 516], [22, 506]], "#543f38");
  for (const [x, y] of [[90, 130], [352, 118], [88, 482], [360, 490]]) {
    stud(L, x - 9, y - 6, 4, "#77707a");
    stud(L, x + 10, y + 8, 4, "#77707a");
  }
  open(L, [[117, 156], [329, 147], [334, 463], [113, 458]]);
}

/** A round-headed frame in mossy green, with a keystone and a sill. */
function arch(L) {
  const head = (d) => [[60 + d, 486 - d * 0.4], [58 + d, 250], ...ring(220, 250, 162 - d, 158 - d, 30, Math.PI, TAU), [382 - d, 250], [380 - d, 486 - d * 0.4]];
  const col = "#4a5c55";
  const a = head(0);
  wash(L, a, col, { blots: 18, lit: 0.5, dark: 0.6, size: 0.35 });
  hatch(L, a, 0.8, 5, 0.5);
  pen(L, a, 2.4);
  const b = head(20);
  wash(L, b, "#2f3f42", { blots: 8, lit: 0.1, dark: 0.2, size: 0.3 });
  pen(L, b, 1.6);
  const c = head(30);
  wash(L, c, "#61706a", { blots: 10, lit: 0.5, dark: 0.55, size: 0.3 });
  pen(L, c, 1.5);
  // small leaves cut into the outer rim
  for (let k = 0; k < 15; k++) {
    if (k === 7) continue;
    const t = Math.PI + ((k + 0.5) / 15) * Math.PI;
    const p = [220 + Math.cos(t) * 152, 250 + Math.sin(t) * 148];
    const n = [220 + Math.cos(t + 0.16) * 152, 250 + Math.sin(t + 0.16) * 148];
    pen(L, quad(p, [p[0] * 0.5 + n[0] * 0.5 + Math.cos(t) * 8, (p[1] + n[1]) / 2 + Math.sin(t) * 8], n, 6), 1.2, { passes: 1, wob: 0.2 });
    pen(L, quad(p, [p[0] * 0.5 + n[0] * 0.5 - Math.cos(t) * 8, (p[1] + n[1]) / 2 - Math.sin(t) * 8], n, 6), 1.2, { passes: 1, wob: 0.2 });
  }
  for (const [x, y] of [[69, 0], [371, 0]]) for (let k = 0; k < 9; k++) pen(L, [[x - 6, 268 + k * 23 + y], [x + 6, 276 + k * 23]], 1.1, { passes: 1, wob: 0.3 });
  open(L, [...head(44).slice(1, -1), [336, 462], [104, 462]]);
  const sill = [[36, 462], [404, 458], [408, 484], [394, 512], [46, 516], [32, 488]];
  wash(L, sill, "#53645c", { blots: 9, lit: 0.45, dark: 0.55 });
  hatch(L, sill, 0.6, 5, 0.5, 0.5);
  pen(L, loop(sill), 2.2, { over: 5 });
  pen(L, [[34, 486], [406, 482]], 1.3, { passes: 1 });
  const key = [[196, 82], [244, 80], [238, 140], [204, 141]];
  wash(L, key, "#6c7a72", { blots: 3 });
  pen(L, loop(key), 1.9, { over: 4 });
  stud(L, 220, 108, 9, "#8a7350");
  cord(L, 221, 22, [204, 84], [238, 83]);
}

/** Oxblood paint, worn through at the corners, leaning on one side. */
function red(L) {
  const q = [[64, 100], [392, 112], [380, 520], [48, 502]];
  cord(L, 236, 26, [132, 104], [330, 110]);
  const a = inset(q, 14);
  const b = inset(q, 40);
  const c = inset(q, 48);
  const d = inset(q, 58);
  moulding(L, q, a, "#4a2a30", { blots: 2 });
  moulding(L, a, b, "#743a37");
  moulding(L, b, c, "#3a232b", { hollow: true, blots: 2 });
  moulding(L, c, d, "#8a7350", { blots: 2 });
  for (const [x, y] of [[92, 128], [362, 470], [70, 478], [366, 136]]) puddle(L, x, y, 15, 12, "#a88c72", 0.55, 6);
  // a carved wave along the wide board
  const m = inset(q, 27);
  for (let k = 0; k < 4; k++) {
    const n = (k + 1) % 4;
    const steps = k % 2 ? 12 : 9;
    for (let i = 1; i < steps - 1; i++) {
      const p = at(m[k], m[n], (i + 0.1) / steps);
      const e = at(m[k], m[n], (i + 0.9) / steps);
      const o = k % 2 ? [8, 0] : [0, 8];
      pen(L, quad(p, [(p[0] + e[0]) / 2 + o[0] * (i % 2 ? 1 : -1), (p[1] + e[1]) / 2 + o[1] * (i % 2 ? 1 : -1)], e, 7), 1.3, { passes: 1, wob: 0.2 });
    }
  }
  open(L, d);
}

const TEAM = [gilt, oval, boards, arch, red];
export const FRAME = { w: 440, h: 560 };

export const paintFrame = (k) => (scale) => {
  const L = layer(Math.max(1.5, scale), 101 + k * 7);
  TEAM[k](L);
  return lift(paintLayer(L, scale, { edge: 1.25, loose: 0.6 }, { view: [0, 0, FRAME.w, FRAME.h], grain: 0.7 }), scale);
};

// what lies behind each opening: left, top, width, height, and how round its corners are
const OPENING = [
  [108, 142, 230, 316, 0],
  [96, 144, 250, 336, 125],
  [108, 142, 232, 326, 0],
  [98, 132, 244, 336, [120, 120, 0, 0]],
  [102, 154, 238, 314, 0],
];

/** The same frame before the light reaches it: only a cold gleam on its edges, and nothing to see in the opening. */
export const paintDark = (k) => (scale) => {
  const frame = paintFrame(k)(scale);
  const out = canvas(frame.width, frame.height);
  const c = out.getContext("2d");
  c.fillStyle = "#0c0b14";
  c.scale(scale, scale);
  const [x, y, w, h, round] = OPENING[k];
  c.beginPath();
  c.roundRect(x, y, w, h, round);
  c.fill();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(frame, 0, 0);
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = "rgba(13,12,24,.8)";
  c.fillRect(0, 0, out.width, out.height);
  return out;
};

// ---- the speaker's ---------------------------------------------------------------------------

export const GREAT = { w: 900, h: 1080 };

/** A curling leaf, the way a carver cuts one: a spine, a full side and a scalloped side. */
function leaf(L, x, y, turn, size, col, flip = 1) {
  const p = (u, v) => [x + (Math.cos(turn) * u - Math.sin(turn) * v * flip) * size, y + (Math.sin(turn) * u + Math.cos(turn) * v * flip) * size];
  const spine = quad(p(0, 0), p(0.6, -0.34), p(1, 0.12), 14);
  const back = quad(p(0, 0), p(0.5, -0.86), p(1, 0.12), 14);
  const lobes = [];
  for (let k = 0; k < 4; k++) {
    const a = 1 - k * 0.25;
    lobes.push(...quad(p(a, 0.12 - k * 0.02), p(a - 0.05, 0.42 - k * 0.03), p(a - 0.25, k === 3 ? 0 : 0.1 - k * 0.02), 6));
  }
  const shape = [...back, ...lobes];
  wash(L, shape, col, { blots: 5, warm: 0.6, lit: 0.6, dark: 0.5, pale: false });
  hatch(L, shape, 0.62, 5, 0.45);
  pen(L, back, 2);
  pen(L, lobes, 1.7);
  pen(L, spine, 1.2, { passes: 1 });
}

export function paintGreat(scale) {
  const L = layer(Math.max(1.4, scale), 311);
  const { C } = L;
  const q = [[120, 196], [776, 178], [790, 1000], [106, 1012]];
  const gold = "#7f6847";
  // iron chain from a hook
  const hook = [448, 34];
  for (const end of [[232, 196], [664, 186]]) {
    const n = 15;
    for (let k = 0; k <= n; k++) {
      const [x, y] = at(hook, end, k / n);
      const turn = Math.atan2(end[1] - hook[1], end[0] - hook[0]);
      const link = ring(0, 0, 11, k % 2 ? 3 : 6.5, 16).map(([u, v]) => [x + u * Math.cos(turn) - v * Math.sin(turn), y + u * Math.sin(turn) + v * Math.cos(turn)]);
      C.strokeStyle = "#575360";
      C.lineWidth = 4;
      trace(C, link);
      C.stroke();
      pen(L, loop(link), 1.4, { passes: 1, wob: 0.3 });
    }
  }
  stud(L, ...hook, 12, "#6d6672");
  const a = inset(q, 26);
  const b = inset(q, 84);
  const c = inset(q, 98);
  const d = inset(q, 116);
  const e = inset(q, 128);
  moulding(L, q, a, "#4a3a3a", { blots: 5 });
  moulding(L, a, b, "#5d463b", { blots: 14 });
  moulding(L, b, c, "#33272f", { hollow: true, blots: 3 });
  moulding(L, c, d, gold, { blots: 6 });
  moulding(L, d, e, "#5c4a3a", { hollow: true, blots: 2 });
  // the edge is notched like a rope
  const rim = inset(q, 13);
  for (let k = 0; k < 4; k++) {
    const n = (k + 1) % 4;
    for (let i = 1; i < 46; i++) {
      const [x, y] = at(rim[k], rim[n], i / 46);
      pen(L, [[x - 7, y - 8], [x + 7, y + 8]], 1.2, { passes: 1, wob: 0.4, a: 0.8 });
    }
  }
  // a vine runs along each side board
  const vine = inset(q, 56);
  for (let k = 0; k < 4; k++) {
    const n = (k + 1) % 4;
    const long = k % 2 ? 9 : 7;
    const line = [];
    const dir = [vine[n][0] - vine[k][0], vine[n][1] - vine[k][1]];
    const len = Math.hypot(...dir);
    const nx = -dir[1] / len;
    const ny = dir[0] / len;
    for (let i = 0; i <= 60; i++) {
      const [x, y] = at(vine[k], vine[n], 0.12 + (0.76 * i) / 60);
      const s = Math.sin((i / 60) * long * Math.PI) * 13;
      line.push([x + nx * s, y + ny * s]);
    }
    for (let i = 0; i < long; i++) {
      const [x, y] = line[Math.round(((i + 0.5) / long) * 60)];
      const side = i % 2 ? 1 : -1;
      leaf(L, x, y, Math.atan2(dir[1], dir[0]) + side * 0.5, 34, mix(gold, "#4d5c4a", 0.3), side);
    }
    pen(L, line, 2.4, { wob: 0.4 });
  }
  // corners: three leaves and a boss
  const corner = [Math.PI * 0.25, Math.PI * 0.75, Math.PI * 1.25, Math.PI * 1.75];
  inset(q, 50).forEach(([x, y], k) => {
    const [bx, by] = [x - Math.cos(corner[k]) * 34, y - Math.sin(corner[k]) * 34];
    leaf(L, bx, by, corner[k] - 0.72, 128, gold, 1);
    leaf(L, bx, by, corner[k] + 0.72, 128, gold, -1);
    leaf(L, bx, by, corner[k] - 0.06, 96, mix(gold, "#a78d60", 0.4), 1);
    stud(L, bx, by, 17, "#96804f");
    pen(L, ring(bx, by, 9, 9, 14), 1.1, { passes: 1 });
  });
  // the crest: a crescent moon held up by leaves
  const [mx, my] = [448, 176];
  for (const s of [-1, 1]) {
    leaf(L, mx + s * 14, my + 30, s > 0 ? -0.12 : Math.PI + 0.12, 150, gold, s);
    leaf(L, mx + s * 12, my + 16, s > 0 ? -0.62 : Math.PI + 0.62, 112, mix(gold, "#a78d60", 0.3), s);
  }
  const plate = ring(mx, my + 2, 54, 52, 40);
  wash(L, plate, "#4a3a3a", { blots: 7, lit: 0.5 });
  pen(L, loop(plate), 2.2);
  pen(L, ring(mx, my + 2, 45, 43, 36), 1.2, { passes: 1 });
  const moon = [...ring(mx - 2, my + 2, 34, 34, 26, 0.9, TAU - 0.9), ...ring(mx + 14, my + 2, 27, 27, 22, TAU - 1.35, 1.35).map((p) => p)];
  wash(L, moon, "#a9946a", { blots: 3, warm: 0.7, lit: 0.5, dark: 0.4 });
  pen(L, loop(moon), 1.8);
  open(L, e);
  return lift(paintLayer(L, scale, { edge: 1.25, loose: 0.65 }, { view: [0, 0, GREAT.w, GREAT.h], grain: 0.7 }), scale, 24, 14);
}
