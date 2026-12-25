// The workshop: timber walls, a window on the lake, a long bench under one lantern, a brazier, and dark things close by.

import { densify, mix, pen, puddle, quad, rgba, TAU, trace } from "../../castle/tools.js";
import { at, bent, box, contact, LAMP, lamp, outline, piece, roomLayer, rope, shine, side, stick } from "./brush.js";
import { paintBody, paintTackle } from "./machine.js";

const WALL = "#a39184";
const TIMBER = "#90776a";
const FLOOR = "#9f8b80";
const IRON = "#6d7488";
const BACK = 7.5; // how far away the back wall is
const LEFT = -6;
const RIGHT = 3.05;

/** Where the brazier's smoke starts */
export const FIRE = [-1.62, 0.92, 4.75];

const flat = (z) => (pts) => pts.map(([x, y]) => at(x, y, z));
const onWall = flat(BACK);

// ---- far wall ---------------------------------------------------------------------------------

function walls(L) {
  const { R } = L;
  // boards, none the same width
  for (let x = LEFT; x < RIGHT; ) {
    const w = Math.min(R.r(0.24, 0.42), RIGHT - x);
    const p = onWall([[x, 0], [x, 5], [x + w, 5], [x + w, 0]]);
    side(L, p, mix(WALL, R.pick(["#8d7a78", "#b08d6c", "#7d7f86", "#96705c"]), R.r(0.1, 0.55)), { k: 0.45 + R.r(-0.07, 0.07), blots: 7, slope: 0.12, size: 1.6 });
    pen(L, [p[0], p[1]], R.r(1.2, 2.2), { wob: 0.8, gap: 0.05 });
    // the grain of the wood, and a nail or two
    for (let k = 0; k < 5; k++) {
      const gx = p[0][0] + R.r(4, p[3][0] - p[0][0] - 3);
      const gy = R.r(200, 760);
      pen(L, [[gx, gy], [gx + R.r(-2, 2), gy + R.r(30, 120)]], 0.8, { passes: 1, a: 0.4, wob: 1.2, gap: 0.12 });
    }
    x += w;
  }
  // side walls run away from us
  for (const [X, far] of [[LEFT, 0.3], [RIGHT, 0.42]]) {
    let z = BACK;
    while (z > 3) {
      const n = z - R.r(0.3, 0.5);
      const p = [at(X, 0, z), at(X, 5, z), at(X, 5, n), at(X, 0, n)];
      side(L, p, mix(WALL, "#7b7480", R.r(0.2, 0.6)), { k: far, blots: 5, slope: 0.2 });
      pen(L, [p[0], p[1]], 1.6, { wob: 0.8 });
      z = n;
    }
  }
  // the floor: long boards running to the same far point
  for (let x = LEFT - 1; x < RIGHT + 1.5; ) {
    const w = R.r(0.28, 0.4);
    const p = [at(x, 0, BACK), at(x + w, 0, BACK), at(x + w, 0, 2.9), at(x, 0, 2.9)];
    side(L, p, mix(FLOOR, R.pick(["#8a7a78", "#a8835f", "#7f7a80"]), R.r(0.1, 0.5)), { k: 0.44 + R.r(-0.06, 0.06), blots: 8, slope: 0.1, size: 1.2 });
    pen(L, [p[0], p[3]], 1.7, { wob: 0.9, gap: 0.04 });
    for (let k = 0; k < 2; k++) {
      const z = R.r(3.2, 7);
      pen(L, [at(x, 0, z), at(x + w, 0, z)], 1.4, { passes: 1, wob: 0.4 });
    }
    x += w;
  }
}

function timbers(L) {
  // sill, posts and a brace: what holds the wall up
  box(L, [LEFT, RIGHT], [0, 0.16], [BACK - 0.1, BACK], TIMBER, { k: 0.05, blots: 12 });
  box(L, [LEFT, RIGHT], [3.62, 3.9], [BACK - 0.16, BACK], TIMBER, { blots: 14 });
  for (const x of [-5.2, -1.4, 2.8]) box(L, [x, x + 0.24], [0.16, 3.62], [BACK - 0.14, BACK], TIMBER, { k: 0.12, blots: 9 });
  const brace = (a, b) => stick(L, at(...a), at(...b), 27, 27, TIMBER, { k: 0.4, blots: 6, line: 1.8 });
  brace([-5, 1.6, BACK - 0.05], [-3.85, 3.64, BACK - 0.05]);
  brace([-1.2, 2.7, BACK - 0.05], [-0.7, 3.64, BACK - 0.05]);
}

/** The window: the last of the sunset over the lake. */
function windowOnLake(L, frame) {
  const { C, I, R } = L;
  const [X0, X1, Y0, Y1] = [-3.17, -1.67, 1.02, 2.98];
  const arch = (d) => {
    const [ax, ay] = at(X0 - d, Y0 - d * 0.6, BACK);
    const [bx] = at(X1 + d, 0, BACK);
    const [, top] = at(0, Y1 + d, BACK);
    const s = top + (bx - ax) * 0.42;
    const m = (ax + bx) / 2;
    return [[ax, ay], [ax, s], ...quad([ax, s], [ax + 6, top + 14], [m - 2, top], 10).slice(1), ...quad([m - 2, top], [bx - 8, top + 12], [bx, s + 4], 10).slice(1), [bx, ay]];
  };
  if (frame) {
    piece(L, arch(0.17), TIMBER, { k: 0.5, blots: 9, line: 2.2, passes: 2 });
    box(L, [X0 - 0.26, X1 + 0.26], [Y0 - 0.2, Y0 - 0.08], [BACK - 0.26, BACK], TIMBER, { k: 0.2 });
    return;
  }
  const hole = arch(0);
  const [x0, y1] = hole[0];
  const [x1] = hole[hole.length - 1];
  const y0 = at(0, Y1, BACK)[1];
  const far = y0 + (y1 - y0) * 0.67; // the far shore
  I.fillStyle = "#000";
  trace(I, hole);
  I.fill();
  C.save();
  trace(C, hole);
  C.clip();
  const g = C.createLinearGradient(0, y0, 0, far);
  for (const [t, c] of [[0, "#2b3a60"], [0.3, "#46608a"], [0.52, "#94718a"], [0.68, "#d08a68"], [0.85, "#ecb074"], [1, "#f0bb80"]]) g.addColorStop(t, c);
  C.fillStyle = g;
  C.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let i = 0; i < 9; i++) puddle(L, R.r(x0, x1), R.r(y0, far - 105), R.r(30, 80), R.r(8, 20), R.pick(["#2a385e", "#6c5f80", "#3d5278"]), 0.4);
  const hills = (base, amp, col, n) => {
    const p = [[x0 - 5, far + 4]];
    for (let k = 0; k <= n; k++) p.push([x0 + ((x1 - x0) * k) / n, base - amp * (0.4 + 0.6 * Math.abs(Math.sin(k * 1.9 + n))) - R.r(0, 6)]);
    p.push([x1 + 5, far + 4]);
    C.fillStyle = col;
    trace(C, p);
    C.fill();
    pen(L, p.slice(1, -1), 1, { passes: 1, a: 0.6 });
  };
  I.save();
  trace(I, hole);
  I.clip();
  hills(far, 44, "#80809c", 9);
  hills(far, 18, "#4b5473", 13);
  // the lake holds the sky
  const w = C.createLinearGradient(0, far, 0, y1);
  for (const [t, c] of [[0, "#c08a78"], [0.22, "#7b6880"], [0.5, "#444e74"], [1, "#222c4c"]]) w.addColorStop(t, c);
  C.fillStyle = w;
  C.fillRect(x0, far, x1 - x0, y1 - far);
  for (let i = 0; i < 16; i++) {
    const yy = far + 4 + Math.pow(R(), 1.3) * (y1 - far - 8);
    const xx = R.r(x0, x1 - 20);
    C.strokeStyle = rgba(R() < 0.6 ? "#e3b48a" : "#1d2646", 0.65);
    C.lineWidth = R.r(1, 2.8);
    C.beginPath();
    C.moveTo(xx, yy);
    C.lineTo(xx + R.r(14, 60), yy + R.r(-1, 1));
    C.stroke();
  }
  I.restore();
  // the wall is thick: a shadowed reveal on the lamp's side
  C.fillStyle = "rgba(20,20,34,.55)";
  C.fillRect(x1 - 9, y0, 12, y1 - y0);
  C.restore();
  outline(L, hole, 2.2, { passes: 2 });
  // glazing bars, dark against the light
  const n = 3;
  for (let k = 1; k < n; k++) {
    const x = x0 + ((x1 - x0) * k) / n;
    stick(L, [x + 1, y0 + (k % 2 ? 12 : 9)], [x - 1, y1], 6, 7, "#4a3a36", { k: 0.3, blots: 0 });
  }
  for (const t of [0.3, 0.53, 0.77]) stick(L, [x0 + 1, y0 + (y1 - y0) * t + 2], [x1 - 1, y0 + (y1 - y0) * t - 1], 5, 5, "#4a3a36", { k: 0.3, blots: 0 });
}

// ---- paper on the wall ------------------------------------------------------------------------

/** A sheet pinned to the wall. `draw(c, w, h)` draws on it from its top left corner. */
function sheet(L, x, y, w, h, tilt, col, draw, line = "rgba(233,226,206,.85)") {
  const { C, I } = L;
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  const q = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  const shape = [q(0, 0), q(w * 0.5, 2), q(w, 0), q(w - 1, h * 0.5), q(w, h - 13), q(w - 16, h), q(w * 0.5, h - 2), q(1, h)];
  C.fillStyle = "rgba(12,13,24,.5)";
  trace(C, shape.map(([a, b]) => [a - 6, b + 7]));
  C.fill();
  side(L, shape, col, { k: 0.5, blots: 9, slope: 0.2, warm: 0.25, runs: 0.3 });
  C.save();
  trace(C, shape);
  C.clip();
  C.translate(x, y);
  C.rotate(tilt);
  C.strokeStyle = line;
  C.lineWidth = w > 100 ? 2.4 : 1.5;
  C.lineCap = "round";
  draw(C, w, h);
  C.restore();
  outline(L, shape, 1.5);
  const curl = [q(w, h - 13), q(w - 15, h - 14), q(w - 16, h)];
  side(L, curl, mix(col, "#e9dcc0", 0.4), { k: 0.5, blots: 0, runs: 0 });
  outline(L, curl, 1.3);
  I.fillStyle = C.fillStyle = "#fff";
  for (const [u, v] of [[7, 7], [w - 7, 7]]) {
    I.beginPath();
    I.arc(...q(u, v), 2.6, 0, TAU);
    I.fill();
  }
}

const curve = (c, pts) => {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  c.stroke();
};
const ring = (c, x, y, r) => {
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.stroke();
};
const scribble = (c, x, y, w, rows) => {
  c.save();
  c.lineWidth *= 0.6;
  for (let k = 0; k < rows; k++) curve(c, Array.from({ length: 14 }, (_, i) => [x + (w * (k % 3 === 2 ? 0.6 : 1) * i) / 13, y + k * 8 + Math.sin(i * 2.3 + k) * 1.6]));
  c.restore();
};

function wingPlan(c, w, h) {
  const [mx, my] = [w / 2, h * 0.36];
  for (const s of [-1, 1]) {
    const tips = [];
    const spar = quad([mx, my], [mx + s * w * 0.22, my - h * 0.26], [mx + s * w * 0.44, my - h * 0.05], 6);
    curve(c, spar);
    for (let k = 1; k <= 6; k++) {
      const tip = [mx + s * w * (0.05 + 0.067 * k), my + h * (0.4 - 0.045 * k)];
      tips.push(tip);
      curve(c, quad(spar[k], [(spar[k][0] + tip[0]) / 2 + s * 5, (spar[k][1] + tip[1]) / 2], tip, 5));
    }
    tips.slice(1).forEach((t, i) => curve(c, quad(tips[i], [(tips[i][0] + t[0]) / 2 - s * 2, (tips[i][1] + t[1]) / 2 - 7], t, 5)));
  }
  curve(c, [...quad([mx, my - 6], [mx + 9, my + h * 0.2], [mx, my + h * 0.46]), ...quad([mx, my + h * 0.46], [mx - 9, my + h * 0.2], [mx, my - 6])]);
  c.lineWidth = 1.5;
  curve(c, [[w * 0.06, h * 0.86], [w * 0.62, h * 0.86]]);
  for (const t of [0.06, 0.34, 0.62]) curve(c, [[w * t, h * 0.82], [w * t, h * 0.9]]);
  scribble(c, w * 0.7, h * 0.8, w * 0.2, 3);
}

function gearPlan(c, w, h) {
  const [x, y, r] = [w * 0.42, h * 0.36, w * 0.27];
  curve(c, Array.from({ length: 65 }, (_, i) => [x + Math.cos((i / 64) * TAU) * r * (i % 4 < 2 ? 1 : 1.17), y + Math.sin((i / 64) * TAU) * r * (i % 4 < 2 ? 1 : 1.17)]));
  ring(c, x, y, r * 0.3);
  for (let k = 0; k < 5; k++) curve(c, [[x + Math.cos(k * 1.257) * r * 0.3, y + Math.sin(k * 1.257) * r * 0.3], [x + Math.cos(k * 1.257) * r * 0.9, y + Math.sin(k * 1.257) * r * 0.9]]);
  ring(c, w * 0.78, h * 0.56, r * 0.42);
  scribble(c, w * 0.12, h * 0.76, w * 0.7, 4);
}

const bigPlan = (L) => sheet(L, 1196, 232, 262, 180, -0.025, "#4a6a9a", wingPlan, "rgba(233,220,192,.92)");

function papers(L) {
  sheet(L, 1553, 498, 52, 70, 0.05, "#d2bd98", gearPlan, "rgba(40,30,38,.75)");
}

// ---- the bench --------------------------------------------------------------------------------

function toolsOnWall(L) {
  const { C, I } = L;
  // a rail with tools hanging from it, in the light
  const y = 500;
  stick(L, [1612, y], [1768, y + 1], 11, 11, TIMBER, { k: 0.6, line: 1.6 });
  const steel = "#9aa0ac";
  const wood = "#a8754f";
  // handsaw
  side(L, [[1622, 514], [1640, 512], [1637, 606], [1626, 607]], steel, { k: 0.5, blots: 2 });
  pen(L, [[1640, 512], [1637, 606], [1626, 607], ...densify([[1626, 607], [1622, 514]], 5).map((p, i) => [p[0] - (i % 2 ? 2.6 : 0), p[1]])], 1.4, { passes: 1, wob: 0.2, gap: 0.01 });
  piece(L, [[1618, 520], [1617, 500], [1627, 492], [1641, 496], [1644, 518], [1632, 524]], wood, { k: 0.5 });
  for (const c of [C, I]) {
    c.fillStyle = c === C ? "#2a2026" : "#fff";
    c.beginPath();
    c.ellipse(1630, 508, 6, 5, 0, 0, TAU);
    c.fill();
  }
  // hammer
  stick(L, [1662, 508], [1664, 588], 6, 7.5, wood, { k: 0.55 });
  piece(L, [[1648, 510], [1650, 499], [1674, 498], [1684, 503], [1674, 511]], IRON, { k: 0.5 });
  // a big pair of dividers
  stick(L, [1702, 502], [1692, 590], 6, 2, steel, { k: 0.5 });
  stick(L, [1703, 502], [1716, 588], 6, 2, steel, { k: 0.5 });
  pen(L, quad([1697, 552], [1705, 559], [1711, 551], 6), 1.6, { passes: 1 });
  piece(L, Array.from({ length: 9 }, (_, i) => [1702 + Math.cos((i / 9) * TAU) * 7, 502 + Math.sin((i / 9) * TAU) * 7]), "#b58a4e", { k: 0.6 });
  // set square
  const sq = [[1730, 506], [1741, 506], [1741, 574], [1766, 574], [1766, 584], [1730, 584]];
  piece(L, sq, wood, { k: 0.45 });
}

function bench(L) {
  const { C, R } = L;
  const [X0, X1, Z0, Z1, Y] = [0.12, 2.86, 6.55, 7.3, 0.9];
  contact(L, 1560, 806, 260, 22, 0.8);
  // deep shadow under it
  side(L, [at(X0, 0.02, Z1), at(X1, 0.02, Z1), at(X1, Y, Z1), at(X0, Y, Z1)], "#4b3f40", { k: 0.05, blots: 6 });
  box(L, [X0 + 0.1, X1 - 0.1], [0.2, 0.27], [Z0 + 0.15, Z1], TIMBER, { k: -0.05 });
  // what is kept under a bench: rolls of canvas, a box
  for (const [x, y, r] of [[1500, 758, 17], [1531, 762, 14], [1514, 737, 13]]) {
    const o = Array.from({ length: 14 }, (_, i) => [x + Math.cos((i / 14) * TAU) * r, y + Math.sin((i / 14) * TAU) * r]);
    piece(L, o, "#b3a184", { k: 0.3 });
    pen(L, Array.from({ length: 20 }, (_, i) => [x + Math.cos(i * 0.6) * (r - 2 - i * 0.6), y + Math.sin(i * 0.6) * (r - 2 - i * 0.6)]), 1, { passes: 1, wob: 0.2 });
  }
  box(L, [1.75, 2.35], [0.27, 0.62], [Z0 + 0.2, Z1 - 0.1], "#8b6a50", { k: -0.02 });
  for (const x of [X0 + 0.08, X1 - 0.24]) box(L, [x, x + 0.15], [0, Y - 0.1], [Z0 + 0.03, Z0 + 0.2], TIMBER, { k: 0.02 });
  box(L, [X0, X1], [Y - 0.13, Y], [Z0, Z1], "#a67c5b", { blots: 12, k: 0.1, line: 2 });
  for (let k = 0; k < 9; k++) {
    const x = R.r(X0 + 0.1, X1 - 0.5);
    const z = R.r(Z0 + 0.05, Z1 - 0.1);
    pen(L, [at(x, Y, z), at(x + R.r(0.2, 0.5), Y, z)], 0.8, { passes: 1, a: 0.5 });
  }
  const top = (x, z) => at(x, Y, z);
  // a drawing hanging over the front edge
  const [px, py] = top(0.62, 6.75);
  const plan = [[px - 34, py - 6], [px + 74, py - 7], [px + 70, py + 8], [px + 72, py + 44], [px + 60, py + 50], [px - 38, py + 46], [px - 42, py + 8]];
  side(L, plan, "#3f76cc", { k: 0.44, blots: 3, warm: 0 });
  C.strokeStyle = "rgba(233,226,206,.7)";
  C.lineWidth = 1.4;
  ring(C, px + 2, py + 27, 12);
  curve(C, quad([px + 20, py + 38], [px + 40, py + 8], [px + 62, py + 32]));
  curve(C, [[px - 30, py + 14], [px + 62, py + 14]]);
  outline(L, plan, 1.5);
  pen(L, [[px - 42, py + 8], [px + 70, py + 8]], 1.2, { passes: 1 });
  // jars of brushes and nails, behind the drawing
  const jar = (x, z, w, h, col, sticks) => {
    const [jx, jy] = top(x, z);
    contact(L, jx - 6, jy + 1, w * 0.8, 4, 0.5);
    for (let k = 0; k < sticks; k++) stick(L, [jx + R.r(-w, w) * 0.25, jy - h * 0.7], [jx + R.r(-w, w) * 0.75, jy - h - R.r(14, 34)], 3, 4.5, "#a8754f", { k: 0.5, blots: 0, line: 1 });
    piece(L, [[jx - w / 2, jy], [jx - w / 2 - 1, jy - h * 0.75], [jx - w * 0.36, jy - h], [jx + w * 0.36, jy - h], [jx + w / 2 + 1, jy - h * 0.75], [jx + w / 2, jy]], col, { k: 0.45, slope: 0.7 });
  };
  jar(1.12, 7.1, 25, 34, "#6f7f7a", 4);
  jar(1.34, 7.15, 19, 24, "#8a5a4c", 0);
  // a smoothing plane and its shavings
  const [qx, qy] = top(1.32, 6.72);
  contact(L, qx + 20, qy + 2, 36, 5, 0.5);
  piece(L, [[qx - 12, qy], [qx - 12, qy - 14], [qx + 8, qy - 16], [qx + 14, qy - 27], [qx + 21, qy - 26], [qx + 20, qy - 16], [qx + 50, qy - 14], [qx + 52, qy]], "#a8754f", { k: 0.35, slope: 0.6 });
  // a small anvil
  const [vx, vy] = top(2.46, 6.85);
  contact(L, vx, vy + 1, 40, 5, 0.6);
  piece(L, [[vx - 24, vy], [vx - 22, vy - 8], [vx - 9, vy - 13], [vx - 8, vy - 21], [vx - 20, vy - 26], [vx - 42, vy - 35], [vx - 44, vy - 39], [vx + 27, vy - 41], [vx + 28, vy - 29], [vx + 12, vy - 21], [vx + 12, vy - 13], [vx + 25, vy - 8], [vx + 26, vy]], IRON, { k: 0.42, slope: 0.7, line: 1.8 });
  pen(L, [[vx - 20, vy - 38], [vx - 20, vy - 28]], 1.2, { passes: 1 });
}

/** The lantern itself. Painted after the light, so nothing dims it. */
function lantern(L) {
  const { C, I } = L;
  const [x, base] = at(LAMP[0], 0.9, LAMP[2] - 0.05);
  const [w, h] = [36, 72];
  contact(L, x, base + 1, 30, 5, 0.5);
  const glass = [[x - w * 0.36, base - 9], [x - w * 0.44, base - h * 0.45], [x - w * 0.3, base - h * 0.74], [x + w * 0.3, base - h * 0.74], [x + w * 0.44, base - h * 0.45], [x + w * 0.36, base - 9]];
  I.fillStyle = "#000";
  trace(I, glass);
  I.fill();
  C.save();
  trace(C, glass);
  C.clip();
  const g = C.createRadialGradient(x, base - h * 0.36, 2, x, base - h * 0.4, 34);
  g.addColorStop(0, "#fff3cf");
  g.addColorStop(0.35, "#ffd884");
  g.addColorStop(1, "#dd8b3c");
  C.fillStyle = g;
  C.fillRect(x - w, base - h, w * 2, h);
  C.restore();
  outline(L, glass, 1.6);
  for (const k of [-0.13, 0.15]) pen(L, [[x + w * k, base - 9], [x + w * k * 1.1, base - h * 0.74]], 1.3, { passes: 1, wob: 0.3 });
  piece(L, [[x - w * 0.5, base], [x - w * 0.45, base - 9], [x + w * 0.45, base - 9], [x + w * 0.5, base]], "#5b4a44", { k: 0.5, blots: 1 });
  piece(L, [[x - w * 0.46, base - h * 0.72], [x - w * 0.2, base - h * 0.92], [x + w * 0.2, base - h * 0.92], [x + w * 0.46, base - h * 0.72]], "#5b4a44", { k: 0.45, blots: 1 });
  pen(L, quad([x - w * 0.42, base - h * 0.74], [x, base - h * 1.62], [x + w * 0.42, base - h * 0.74]), 1.7, { passes: 1, wob: 0.3 });
}

const WALL_LIGHT = [[0, "#fff4dc"], [0.12, "#ffe0b4"], [0.27, "#e0b592"], [0.43, "#ac8d88"], [0.62, "#7a6e86"], [0.82, "#525476"], [1, "#363b5c"]];

export function paintBack(scale) {
  const L = roomLayer(scale, 41);
  const { C } = L;
  walls(L);
  timbers(L);
  windowOnLake(L, true);
  papers(L);
  toolsOnWall(L);
  bench(L);
  shine(L, WALL_LIGHT, 960, { tall: 0.8 });
  // the machine's own shadow, thrown towards us across the floor
  C.save();
  C.filter = `blur(${8 * scale}px)`;
  C.fillStyle = "rgba(15,14,26,.62)";
  for (const [x, y, rx, ry] of [[1250, 942, 262, 34], [1216, 962, 170, 30], [1376, 966, 84, 13], [1164, 912, 74, 11]]) {
    C.beginPath();
    C.ellipse(x, y, rx, ry, -0.03, 0, TAU);
    C.fill();
  }
  C.restore();
  // the roof is lost in the dark, and so is the far corner
  let g = C.createLinearGradient(0, -30, 0, 330);
  g.addColorStop(0, "rgba(13,15,29,.97)");
  g.addColorStop(0.4, "rgba(13,15,29,.72)");
  g.addColorStop(0.62, "rgba(13,15,29,.3)");
  g.addColorStop(1, "rgba(13,15,29,0)");
  C.fillStyle = g;
  C.fillRect(-60, -40, 2100, 400);
  g = C.createLinearGradient(0, 0, 820, 0);
  g.addColorStop(0, "rgba(16,18,33,.6)");
  g.addColorStop(1, "rgba(16,18,33,0)");
  C.fillStyle = g;
  C.fillRect(-60, -40, 900, 1200);
  // the lantern warms what is right beside it
  C.save();
  C.globalCompositeOperation = "soft-light";
  C.translate(...lamp);
  C.scale(1, 0.85);
  g = C.createRadialGradient(0, 0, 10, 0, 0, 430);
  g.addColorStop(0, "rgba(255,214,140,1)");
  g.addColorStop(0.35, "rgba(255,196,120,.6)");
  g.addColorStop(1, "rgba(255,190,110,0)");
  C.fillStyle = g;
  C.fillRect(-430, -430, 860, 860);
  C.restore();
  // a little red light from the coals
  const [fx, fy] = at(FIRE[0], 0.5, FIRE[2]);
  C.save();
  C.globalCompositeOperation = "soft-light";
  g = C.createRadialGradient(fx, fy, 30, fx, fy, 300);
  g.addColorStop(0, "rgba(255,150,80,.5)");
  g.addColorStop(1, "rgba(255,150,80,0)");
  C.fillStyle = g;
  C.fillRect(fx - 300, fy - 300, 600, 600);
  C.restore();
  bigPlan(L);
  windowOnLake(L, false);
  lantern(L);
  return L;
}

// ---- what stands in the room ------------------------------------------------------------------

function beams(L) {
  const { C } = L;
  // ties across the room, and one long beam running away from us
  for (const x of [-3.2]) box(L, [x, x + 0.24], [3.72, 3.98], [3.2, 7.4], TIMBER, { k: -0.12, blots: 8 });
  box(L, [-7, 5], [3.4, 3.74], [4.65, 4.98], TIMBER, { k: 0.02, blots: 26, line: 2.2, passes: 2 });
  const y = at(0, 3.74, 4.65)[1];
  for (let k = 0; k < 40; k++) {
    const x = L.R.r(40, 1860);
    const v = L.R.r(y + 8, y + 74);
    pen(L, quad([x, v], [x + 60, v + L.R.r(-4, 4)], [x + L.R.r(70, 190), v + L.R.r(-3, 3)], 8), 1, { passes: 1, a: 0.6, gap: 0.12 });
  }
  const g = C.createLinearGradient(0, y - 60, 0, y + 90);
  g.addColorStop(0, "rgba(10,12,24,.9)");
  g.addColorStop(1, "rgba(10,12,24,0)");
  C.save();
  C.globalCompositeOperation = "source-atop";
  C.fillStyle = g;
  C.fillRect(-60, -40, 2100, y + 140);
  C.restore();
}

function brazier(L) {
  const { C, I, R } = L;
  const [x, y] = at(FIRE[0], 0, FIRE[2]);
  const top = at(...FIRE)[1] + 30;
  const w = 74; // half the rim
  const low = top + 74;
  const iron = "#565a6b";
  contact(L, x + 4, y + 2, 112, 17, 0.8);
  // the back leg and the ring that ties the legs
  bent(L, quad([x + 4, low - 4], [x + 6, y - 40], [x + 14, y - 14], 8), 9, iron, { k: 0.2, line: 1.6 });
  // coals behind the straps, brightest low down
  const cup = [[x - w + 4, top], ...quad([x - w + 8, top + 10], [x - w * 0.8, low - 8], [x - 34, low], 8), ...quad([x + 34, low], [x + w * 0.8, low - 8], [x + w - 8, top + 10], 8), [x + w - 4, top]];
  const heap = quad([x - w + 10, top + 4], [x - 4, top - 46], [x + w - 10, top + 4], 16).map((p, i) => [p[0] + R.r(-2, 2), p[1] + (i % 2 ? 5 : -3)]);
  piece(L, heap, "#3a2a2c", { k: 0.4, blots: 0 });
  side(L, cup, "#7a3428", { k: 0.5, blots: 3 });
  const coal = (cx, cy, s, col) => {
    const p = Array.from({ length: 7 }, (_, i) => [cx + Math.cos(i * 0.9) * s * R.r(0.7, 1.2), cy + Math.sin(i * 0.9) * s * R.r(0.5, 0.9)]);
    C.fillStyle = col;
    trace(C, p);
    C.fill();
    outline(L, p, 1.1, { a: 0.8, wob: 0.3 });
  };
  for (let k = 0; k < 60; k++) {
    const u = R.r(-1, 1);
    const v = R();
    const cx = x + u * (w - 14) * (1 - v * 0.35);
    const cy = top + 66 * v - (1 - u * u) * 16 * (1 - v);
    coal(cx, cy, R.r(6, 11), R.pick(v > 0.25 ? ["#ec8f3e", "#d4602f", "#f7b25a", "#a5402c", "#5a2a28"] : ["#c9552e", "#4a3336", "#e98a3a", "#33262c", "#2a2028"]));
  }
  // straps
  for (let k = -3; k <= 3; k++) {
    const u = k / 3;
    bent(L, quad([x + u * w, top - 2], [x + u * w * 0.94, low - 22], [x + u * 34, low + 3], 8), 8 - Math.abs(u) * 2, iron, { k: 0.34, line: 1.5 });
  }
  bent(L, quad([x - w * 0.87, top + 36], [x, top + 48], [x + w * 0.87, top + 34], 12), 7, iron, { k: 0.34, line: 1.5 });
  piece(L, [[x - 40, low - 3], [x + 40, low - 3], [x + 30, low + 12], [x - 30, low + 12]], iron, { k: 0.3, line: 1.8 });
  // rim with the light of the fire along it
  bent(L, quad([x - w - 7, top], [x, top + 15], [x + w + 7, top - 1], 14), 12, iron, { k: 0.44, line: 2 });
  C.strokeStyle = "rgba(240,160,86,.6)";
  C.lineWidth = 2;
  C.beginPath();
  quad([x - w, top - 5], [x, top + 9], [x + w, top - 6], 12).forEach((p, i) => (i ? C.lineTo(...p) : C.moveTo(...p)));
  C.stroke();
  for (const [dx, dy, s] of [[-78, 0, -1], [76, 4, 1]]) bent(L, quad([x + s * 30, low + 4], [x + s * 26, y - 52], [x + dx, y + dy], 10), (u) => 12 - u * 3, iron, { k: 0.3, line: 1.8 });
  bent(L, quad([x - 45, y - 40], [x + 6, y - 28], [x + 46, y - 38], 8), 5, iron, { k: 0.25, line: 1.4 });
  I.fillStyle = "#000";
}

function floorThings(L) {
  // a trestle with a plank being cut, a coil of rope, a box of rolled drawings
  const { R } = L;
  const [cx, cy] = at(1.72, 0, 5.2);
  contact(L, cx, cy + 4, 92, 14, 0.7);
  box(L, [1.4, 2.02], [0, 0.42], [5.0, 5.45], "#8b6a50", { k: 0.04, blots: 8, line: 1.9 });
  const front = [at(1.4, 0.42, 5.0), at(2.02, 0.42, 5.0), at(2.02, 0, 5.0), at(1.4, 0, 5.0)];
  const [lx, ty] = front[0];
  const inner = [at(1.44, 0.42, 5.03), at(1.98, 0.42, 5.03), at(1.98, 0.42, 5.42), at(1.44, 0.42, 5.42)];
  piece(L, inner, "#3a2c2c", { k: 0.2, blots: 0, line: 1.3 });
  for (const [dx, h, lean, col] of [[34, 96, -0.24, "#d2bd98"], [58, 126, 0.05, "#5b80b4"], [84, 74, -0.1, "#c4ae8c"], [104, 104, 0.26, "#d2bd98"]]) {
    const b = [lx + dx, ty + 16];
    const t = [b[0] + (h + 20) * lean, b[1] - h - 20];
    stick(L, b, t, 17, 18, col, { k: 0.42, blots: 3, slope: 0.7, line: 1.5 });
    const end = Array.from({ length: 10 }, (_, i) => [t[0] + Math.cos((i / 10) * TAU) * 9, t[1] + Math.sin((i / 10) * TAU) * 4]);
    piece(L, end, col, { k: 0.55, blots: 0, line: 1.3 });
    pen(L, Array.from({ length: 7 }, (_, i) => [t[0] + Math.cos(i * 0.9) * 4.5, t[1] + Math.sin(i * 0.9) * 1.8]), 1.1, { passes: 1, wob: 0.2 });
  }
  piece(L, front, "#8b6a50", { k: 0.3, blots: 8, line: 1.9 });
  for (const t of [0.36, 0.68]) pen(L, [[lx, ty + (front[3][1] - ty) * t], [front[1][0], ty + (front[2][1] - ty) * t]], 1.6, { passes: 1 });
  for (const x of [lx + 9, front[1][0] - 9]) for (const t of [0.12, 0.26, 0.48, 0.6, 0.8, 0.92]) pen(L, [[x, ty + (front[3][1] - ty) * t], [x + 1, ty + (front[3][1] - ty) * t + 2]], 2.2, { passes: 1, wob: 0, gap: 0 });
  // rope, coiled
  const [rx, ry] = at(0.98, 0, 4.35);
  contact(L, rx, ry + 3, 74, 14, 0.7);
  for (let k = 0; k < 5; k++) {
    const r = 58 - (k % 2) * 6 - k * 3;
    rope(L, Array.from({ length: 27 }, (_, i) => [rx + Math.cos(i * 0.25 + k) * r, ry - k * 6.5 + Math.sin(i * 0.25 + k) * r * 0.27]), 8);
  }
  rope(L, quad([rx + 50, ry + 4], [rx + 96, ry + 26], [rx + 132, ry + 8]), 8);
  // offcuts and shavings
  for (let k = 0; k < 9; k++) {
    const [sx, sy] = [1500 + R.gauss() * 62, 872 + R.gauss() * 20];
    const w = R.r(5, 9);
    bent(L, Array.from({ length: 11 }, (_, i) => [sx + i * 1.1 + Math.cos(i * 0.62) * w * (1 - i * 0.05), sy + Math.sin(i * 0.62) * w * 0.55 * (1 - i * 0.05)]), 3.6, "#dcbd8e", { k: 0.55, blots: 0, line: 0.9 });
  }
}

const ROOM_LIGHT = [[0, "#fff0d2"], [0.2, "#f0cda2"], [0.42, "#bd9a88"], [0.7, "#7c7084"], [1, "#4a4a66"]];

export function paintMid(scale) {
  const L = roomLayer(scale, 52);
  beams(L);
  floorThings(L);
  paintTackle(L);
  paintBody(L);
  shine(L, ROOM_LIGHT, 900);
  brazier(L);
  return L;
}

// ---- close to us ------------------------------------------------------------------------------

export function paintFront(scale) {
  const L = roomLayer(scale, 63);
  const { R } = L;
  const ink = "#1d1b26";
  const near = { k: 0.3, blots: 4, slope: 0.3, line: 2, strength: 0.35, runs: 0.3 };
  // posts at both sides
  piece(L, [[-60, -40], [44, -40], [38, 420], [47, 1120], [-60, 1120]], ink, { ...near, blots: 10 });
  piece(L, [[1902, -40], [1897, 420], [1905, 1120], [1990, 1120], [1990, -40]], ink, { ...near, blots: 10 });
  // the corner of another bench, with a clamp and a wheel leaning on it
  const [wx, wy, wr] = [1846, 992, 104];
  const circle = (r, n = 40) => Array.from({ length: n }, (_, i) => [wx + Math.cos((i / n) * TAU) * r, wy + Math.sin((i / n) * TAU) * r]);
  bent(L, [...circle(wr), circle(wr)[0], circle(wr)[1]], 19, ink, near);
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU + 0.2;
    stick(L, [wx + Math.cos(a) * 18, wy + Math.sin(a) * 18], [wx + Math.cos(a) * (wr - 8), wy + Math.sin(a) * (wr - 8)], 11, 8, ink, near);
  }
  piece(L, circle(23, 16), ink, near);
  const top = [[-60, 1032], [300, 1024], [640, 1034], [860, 1046], [1080, 1054], [1330, 1058], [1600, 1054], [1990, 1040], [1990, 1130], [-60, 1130]];
  piece(L, top, ink, { ...near, blots: 24, passes: 2 });
  pen(L, [[-60, 1058], [500, 1056], [1000, 1078], [1500, 1080], [1990, 1064]], 1.5, { passes: 1 });
  // jars left standing on it
  for (const [x, h, w] of [[1010, 58, 40], [1060, 40, 32]]) {
    for (let k = 0; k < (h > 50 ? 4 : 0); k++) stick(L, [x + R.r(-8, 8), 1010], [x + R.r(-26, 26), 1046 - h - R.r(24, 56)], 5, 7, ink, near);
    piece(L, [[x - w / 2, 1050], [x - w / 2 - 2, 1050 - h * 0.8], [x - w * 0.36, 1050 - h], [x + w * 0.36, 1050 - h], [x + w / 2 + 2, 1050 - h * 0.8], [x + w / 2, 1050]], ink, near);
  }
  return L;
}
