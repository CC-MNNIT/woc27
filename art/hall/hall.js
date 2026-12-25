// The great hall: a tall crooked room with moonlight on one side, a hearth on the other, and three bare banner poles.
// One painter, two pictures: `wide` for laptops and `tall` for phones.

import { arc, bounds, group, hatch, layer, mix, pen, puddle, quad, rgba, rng, TAU, trace, canvas, wash } from "../castle/tools.js";
import { owl } from "../post/post.js";

const WALL = "#474a5f";
const SIDE = "#3a3e56";
const RECESS = "#262b42";
const FLAG = "#4a4655";
const WOOD = "#4e3b38";
const DARKWOOD = "#33292f";
const OX = "#6b3433";

// Corners run: near top, far top, far bottom, near bottom. `poles` must match .hall-banner in styles/leaderboard.css.
export const views = {
  wide: {
    size: [1920, 1200],
    left: [[-30, -150], [384, 160], [430, 878], [-30, 1106]],
    right: [[1950, -170], [1530, 126], [1478, 896], [1950, 1122]],
    beam: [262, 246],
    near: [78, 58, 62],
    niche: { x: 962, w: 700, top: 206, foot: 800, lean: 34 },
    steps: { y: 940, h: 31, tread: 17, x0: 540, x1: 1392, inset: 34 },
    poles: [
      { x: 960, y: 306, half: 190 },
      { x: 590, y: 352, half: 168 },
      { x: 1330, y: 380, half: 168 },
    ],
    stools: [[960, 802, 1.05], [748, 806, 0.86], [1164, 808, 0.76]],
    door: [496, 880, 92, 206],
    ladder: [[352, 1004], [424, 236]],
    basket: [1452, 1010, 1.05],
    lantern: [1566, 226, 112],
    benches: [40, 1136],
    moon: { u0: 0.34, u1: 0.62, v0: 0.3, v1: 0.75, small: [0.74, 0.87, 0.37, 0.5], at: [0.44, 0.4, 30], floor: [540, 1000, 1], slant: [600, 420] },
  },
  tall: {
    size: [1000, 1800],
    left: [[-60, 20], [186, 352], [206, 1404], [-60, 1600]],
    right: [[1060, 0], [832, 326], [812, 1412], [1060, 1624]],
    beam: [456, 442],
    near: [262, 246, 54],
    niche: { x: 512, w: 548, top: 400, foot: 1338, lean: 28 },
    steps: { y: 1486, h: 32, tread: 19, x0: 212, x1: 806, inset: 28 },
    poles: [
      { x: 500, y: 524, half: 262 },
      { x: 262, y: 1058, half: 226, wall: -1 },
      { x: 742, y: 1088, half: 226, wall: 1 },
    ],
    stools: [[510, 1338, 1.0], [372, 1342, 0.82], [648, 1344, 0.72]],
    ladder: [[112, 1576], [226, 438]],
    basket: [800, 1612, 0.96],
    lantern: [868, 420, 130],
    moon: { u0: 0.26, u1: 0.62, v0: 0.33, v1: 0.55, small: [0.3, 0.58, 0.245, 0.29], at: [0.4, 0.385, 22], floor: [250, 1560, 0.8], slant: [420, 760] },
  },
};

/** Places the unit square on a wall seen at an angle: u runs into the room, v runs down. */
function onWall([p0, p1, p2, p3]) {
  const [dx1, dy1] = [p1[0] - p2[0], p1[1] - p2[1]];
  const [dx2, dy2] = [p3[0] - p2[0], p3[1] - p2[1]];
  const [sx, sy] = [p0[0] - p1[0] + p2[0] - p3[0], p0[1] - p1[1] + p2[1] - p3[1]];
  const d = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / d;
  const h = (dx1 * sy - sx * dy1) / d;
  const [a, b] = [p1[0] - p0[0] + g * p1[0], p3[0] - p0[0] + h * p3[0]];
  const [c, e] = [p1[1] - p0[1] + g * p1[1], p3[1] - p0[1] + h * p3[1]];
  return (u, v) => {
    const w = g * u + h * v + 1;
    return [(a * u + b * v + p0[0]) / w, (c * u + e * v + p0[1]) / w];
  };
}

/** Uneven blocks. Each takes its own tint, and only some of the joints are inked. */
function masonry(L, at, rows, cols, o = {}) {
  const { C, R } = L;
  const { ink = 0.5, a = 0.6, tint = 0.2, clip } = o;
  if (clip) {
    for (const c of [C, L.I]) {
      c.save();
      trace(c, clip);
      c.clip();
    }
  }
  const line = Array.from({ length: rows + 1 }, (_, r) => (r + (r && r < rows ? R.r(-0.18, 0.18) : 0)) / rows);
  for (let r = 0; r < rows; r++) {
    let u = -R.r(0, 1 / cols);
    while (u < 1) {
      const e = u + R.r(0.55, 1.5) / cols;
      const [u0, u1] = [Math.max(0, u), Math.min(1, e)];
      const j = () => R.r(-0.05, 0.05) / rows;
      const q = [at(u0, line[r] + j()), at(u1, line[r] + j()), at(u1, line[r + 1] + j()), at(u0, line[r + 1] + j())];
      C.fillStyle = rgba(R.pick(["#0f1324", "#171c33", "#8d7a72", "#6d7690", "#a98873", "#3d4a58"]), R.r(0.03, tint));
      trace(C, q);
      C.fill();
      if (R() < ink) pen(L, [q[3], q[2]], 1, { passes: 1, a, gap: 0.14, wob: 0.7 });
      if (R() < ink * 0.8) pen(L, [q[1], q[2]], 1, { passes: 1, a, gap: 0.1, wob: 0.5 });
      u = e;
    }
  }
  if (clip) {
    C.restore();
    L.I.restore();
  }
}

/** A hewn beam from a to b: never quite straight, with a few long splits in the grain. */
function timber(L, a, b, w, col = WOOD, o = {}) {
  const { R } = L;
  const { w2 = w, bow = 0, blots = 6 } = o;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [nx, ny] = [-(b[1] - a[1]) / len, (b[0] - a[0]) / len];
  const n = Math.max(3, Math.round(len / 60));
  const side = (s) =>
    Array.from({ length: n + 1 }, (_, k) => {
      const t = k / n;
      const off = (s * (w + (w2 - w) * t)) / 2 + Math.sin(t * Math.PI) * bow + (k && k < n ? R.r(-1, 1) * Math.min(3, w * 0.06) : 0);
      return [a[0] + (b[0] - a[0]) * t + nx * off, a[1] + (b[1] - a[1]) * t + ny * off];
    });
  const up = side(-1);
  const low = side(1);
  const p = [...up, ...low.slice().reverse()];
  wash(L, p, col, { blots, warm: 0.6, lit: 0.3, dark: 0.45, size: 0.9 });
  // light catches the upper face of a level beam
  if (Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1])) {
    L.C.fillStyle = "rgba(9,10,20,.34)";
    trace(L.C, [...up.map(([x, y], k) => [x + (low[k][0] - x) * 0.58, y + (low[k][1] - y) * 0.58]), ...low.slice().reverse()]);
    L.C.fill();
  }
  for (let k = 0; k < Math.max(1, w / 9); k++) {
    const t0 = R.r(0.02, 0.6);
    const t1 = Math.min(0.98, t0 + R.r(0.12, 0.4));
    const f = R.r(0.18, 0.85);
    const pick = (t) => {
      const i = Math.min(n - 1, Math.floor(t * n));
      const q = t * n - i;
      const at = (e) => [e[i][0] + (e[i + 1][0] - e[i][0]) * q, e[i][1] + (e[i + 1][1] - e[i][1]) * q];
      const [m, z] = [at(up), at(low)];
      return [m[0] + (z[0] - m[0]) * f, m[1] + (z[1] - m[1]) * f];
    };
    pen(L, [pick(t0), pick((t0 + t1) / 2), pick(t1)], 0.9, { passes: 1, a: 0.5, gap: 0.15 });
  }
  pen(L, up, 1.7);
  pen(L, low, 2.2);
  return { up, low };
}

/** A pointed arch that leans. Returns its outline from the left foot, over the top, to the right foot. */
function archway(x, w, top, foot, lean = 0) {
  const b = w / 2;
  const spring = top + w * 0.5;
  return [
    [x - b, foot],
    ...quad([x - b, spring], [x - b * 0.92 + lean * 0.3, top + w * 0.1], [x + lean, top], 14),
    ...quad([x + lean, top], [x + b * 0.9 + lean * 0.3, top + w * 0.08], [x + b, spring + 6], 14).slice(1),
    [x + b, foot],
  ];
}

function shellOf(L, V) {
  const { R } = L;
  const [w, h] = V.size;
  const [lt, lft, lfb, lb] = V.left;
  const [rt, rft, rfb, rb] = V.right;

  // the roof: boards running away from us, nearly lost in the dark
  const roof = [lt, lft, rft, rt, [w + 30, -40], [-30, -40]];
  wash(L, roof, "#232538", { blots: 16, size: 0.5, warm: 0.4, lit: 0.12, dark: 0.3 });
  for (let k = 1; k < 26; k++) {
    const t = k / 26 + R.r(-0.008, 0.008);
    const far = [lft[0] + (rft[0] - lft[0]) * t, lft[1] + (rft[1] - lft[1]) * t];
    const near = [lt[0] - w * 0.5 + (rt[0] - lt[0] + w) * t, lt[1] - 60];
    pen(L, [far, [(far[0] + near[0]) / 2, (far[1] + near[1]) / 2], near], 1.1, { passes: 1, a: 0.6, gap: 0.12 });
  }

  // the far wall
  const back = [lft, rft, rfb, lfb];
  wash(L, back, WALL, { blots: 14, size: 0.3, lit: 0.2, dark: 0.34 });
  masonry(L, onWall(back), Math.round((lfb[1] - lft[1]) / 36), Math.round((rft[0] - lft[0]) / 64), { ink: 0.62, tint: 0.26, a: 0.75 });

  // the side walls
  const left = onWall(V.left);
  const right = onWall(V.right);
  wash(L, V.left, SIDE, { blots: 9, size: 0.5, lit: 0.05, dark: 0.3 });
  masonry(L, left, Math.round((lfb[1] - lft[1]) / 42), w > h ? 9 : 5, { ink: 0.6, tint: 0.24, a: 0.7 });
  wash(L, V.right, mix(SIDE, "#5b4a4c", 0.45), { blots: 9, size: 0.5, lit: 0.22, dark: 0.3, warm: 0.6 });
  masonry(L, right, Math.round((lfb[1] - lft[1]) / 42), w > h ? 9 : 5, { ink: 0.6, tint: 0.24, a: 0.7 });

  // the floor
  const floor = [lfb, rfb, rb, [w + 30, h + 30], [-30, h + 30], lb];
  wash(L, floor, FLAG, { blots: 16, size: 0.26, lit: 0.12, dark: 0.3, warm: 0.45 });
  const deep = onWall([lfb, rfb, [rb[0] + (rb[0] - rfb[0]) * 0.7, h + 40], [lb[0] - (lfb[0] - lb[0]) * 0.7, h + 40]]);
  masonry(L, deep, 9, w > h ? 17 : 10, { ink: 0.95, tint: 0.3, a: 0.85 });

  // where the walls meet
  pen(L, [lft, lfb], 2.2);
  pen(L, [rft, rfb], 2.4);
  pen(L, [lft, rft], 1.6);
  pen(L, [lb, lfb, rfb, rb], 2.2);
  for (const [a, b] of [[lfb, lb], [rfb, rb], [lfb, rfb]]) {
    for (let k = 0; k < 40; k++) {
      const t = k / 40;
      puddle(L, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 5, 40, 16, "#0c0f1c", 0.24, 4);
    }
  }
  return { left, right };
}

/** A blocked-up archway behind the dais, with one long crack and a patch of old plaster. */
function niche(L, V) {
  const { C, R } = L;
  const { x, w, top, foot, lean } = V.niche;
  const inner = archway(x, w, top, foot, lean);
  const outer = archway(x, w + 74, top - 40, foot, lean + 3);
  const ring = [...outer, ...inner.slice().reverse()];
  wash(L, ring, mix(WALL, "#8c8076", 0.18), { blots: 14, size: 1.4, lit: 0.2, dark: 0.4 });
  for (let k = 1; k < outer.length - 1; k += 2) pen(L, [inner[k], outer[k]], 1.3, { passes: 1, a: 0.75, wob: 0.5 });
  for (const e of [0, outer.length - 2]) {
    for (let k = 1; k < 9; k++) {
      const t = k / 9 + R.r(-0.02, 0.02);
      const y = foot + (outer[1][1] - foot) * t;
      const xx = e ? [inner[inner.length - 1][0], outer[outer.length - 1][0]] : [outer[0][0], inner[0][0]];
      pen(L, [[xx[0], y], [xx[1], y + R.r(-3, 3)]], 1.2, { passes: 1, a: 0.7 });
    }
  }
  wash(L, inner, RECESS, { blots: 14, size: 0.34, lit: 0.1, dark: 0.32 });
  const [x0, y0, x1, y1] = bounds(inner);
  const box = onWall([[x0, y0], [x1, y0], [x1, y1], [x0, y1]]);
  masonry(L, box, Math.round((y1 - y0) / 34), Math.round((x1 - x0) / 58), { ink: 0.42, a: 0.5, tint: 0.13, clip: inner });
  C.save();
  trace(C, inner);
  C.clip();
  let g = C.createLinearGradient(x0, 0, x0 + w * 0.3, 0);
  g.addColorStop(0, "rgba(8,10,20,.7)");
  g.addColorStop(1, "rgba(8,10,20,0)");
  C.fillStyle = g;
  C.fillRect(x0, y0, w, y1 - y0);
  g = C.createLinearGradient(0, y0, 0, y0 + w * 0.6);
  g.addColorStop(0, "rgba(8,10,20,.72)");
  g.addColorStop(1, "rgba(8,10,20,0)");
  C.fillStyle = g;
  C.fillRect(x0, y0, w, y1 - y0);
  C.restore();
  const crack = [[x + w * 0.3, y0 + (y1 - y0) * 0.3]];
  for (let k = 0; k < 12; k++) crack.push([crack[k][0] + R.r(-12, 15), crack[k][1] + (y1 - y0) * R.r(0.02, 0.055)]);
  pen(L, crack, 1.6, { gap: 0.02 });
  pen(L, [crack[5], [crack[5][0] - 18, crack[5][1] + 20], [crack[5][0] - 24, crack[5][1] + 44]], 1.1, { passes: 1 });
  pen(L, inner, 2.4);
  pen(L, outer, 1.8);
}

function dais(L, V) {
  const { C, R } = L;
  const { y, h, tread, x0, x1, inset } = V.steps;
  puddle(L, (x0 + x1) / 2, y + 8, (x1 - x0) * 0.56, 34, "#0c0f1c", 0.55, 9);
  let low = y;
  for (let k = 0; k < 3; k++) {
    const [a, b] = [x0 + inset * k, x1 - inset * k];
    const sag = R.r(3, 7);
    const topEdge = [...quad([a + 2, low - h + R.r(-2, 2)], [(a + b) / 2, low - h + sag], [b - 2, low - h + R.r(-2, 2)], 16)];
    const treadShape = [...topEdge, [b - inset * 0.55, low - h - tread], [a + inset * 0.55, low - h - tread]];
    wash(L, treadShape, mix(FLAG, "#a59488", 0.3), { blots: 10, size: 2.4, lit: 0.24, dark: 0.3 });
    const face = [[a, low], ...topEdge, [b, low]];
    wash(L, face, mix(FLAG, "#12162a", 0.26), { blots: 12, size: 1.8, lit: 0.2, dark: 0.4 });
    let x = a;
    while ((x += R.r(46, 120)) < b - 20) pen(L, [[x, low], [x + R.r(-2, 2), low - h + 4]], 1.2, { passes: 1, a: 0.8 });
    pen(L, topEdge, 2.1);
    pen(L, topEdge.map(([p, q]) => [p, q + 5]), 0.9, { passes: 1, a: 0.5, gap: 0.2 });
    pen(L, [[a, low], topEdge[0]], 1.7, { passes: 1 });
    pen(L, [topEdge[16], [b, low]], 1.9);
    pen(L, [[a, low], [b, low]], 1.8);
    C.fillStyle = "rgba(8,10,20,.4)";
    C.fillRect(a + inset * 0.6, low - h - tread - 3, b - a - inset * 1.2, 4);
    low -= h + tread;
  }
}

/** A low door in the far wall, hung badly. */
function door(L, [x, y, w, h]) {
  const { C } = L;
  const frame = archway(x, w + 26, y - h - 16, y, -7);
  wash(L, frame, mix(WALL, "#8c8076", 0.24), { blots: 5 });
  pen(L, frame, 1.8);
  const leaf = archway(x, w, y - h, y, -6);
  wash(L, leaf, WOOD, { blots: 7, warm: 0.7, lit: 0.25, dark: 0.5 });
  for (let k = 1; k < 5; k++) pen(L, [[x - w / 2 + (w * k) / 5, y - h * 0.94 + Math.abs(k - 2.5) * 12], [x - w / 2 + (w * k) / 5 + 2, y]], 1.2, { passes: 1, a: 0.8 });
  for (const t of [0.24, 0.66]) {
    C.fillStyle = "#1b1b26";
    C.fillRect(x - w / 2 + 2, y - h * t - 3, w * 0.66, 6);
    pen(L, [[x - w / 2 + 2, y - h * t], [x + w * 0.16, y - h * t + 2]], 3, { passes: 1, wob: 0.4 });
  }
  pen(L, Array.from({ length: 10 }, (_, k) => [x + w * 0.3 + Math.cos((k / 9) * TAU) * 6, y - h * 0.42 + Math.sin((k / 9) * TAU) * 7]), 1.8, { passes: 1, wob: 0.1, gap: 0 });
  pen(L, [...leaf, leaf[0]], 2.1);
}

/** Three-legged, and each a different height. */
function stool(L, x, y, s) {
  const top = y - 104 * s;
  puddle(L, x + 10, y, 62 * s, 9, "#0a0d19", 0.6, 6);
  for (const [a, b, d] of [[-10, -4, -6], [-32, -46, 0], [30, 44, 2]]) {
    timber(L, [x + a * s, top + 12 * s], [x + b * s, y + d], 8 * s, WOOD, { blots: 1 });
  }
  pen(L, [[x - 38 * s, y - 34 * s], [x + 36 * s, y - 38 * s]], 2, { passes: 1 });
  const seat = [...arc(x - 46 * s, x + 46 * s, top, 7 * s), [x + 45 * s, top + 13 * s], ...arc(x - 45 * s, x + 45 * s, top + 13 * s, -6 * s).reverse()];
  wash(L, seat, mix(WOOD, "#8a6d58", 0.4), { blots: 4, warm: 0.8, lit: 0.5 });
  pen(L, [...seat, seat[0]], 1.8);
}

/** A tall window of clear glass with the night behind it, on the left wall. */
function moonWindow(L, at, [u0, u1, v0, v1], round, moon) {
  const { C, I } = L;
  const shape = [];
  if (round) for (let k = 0; k < 22; k++) shape.push(at((u0 + u1) / 2 + (Math.cos((k / 22) * TAU) * (u1 - u0)) / 2, (v0 + v1) / 2 + (Math.sin((k / 22) * TAU) * (v1 - v0)) / 2));
  else {
    const m = (u0 + u1) / 2 + (u1 - u0) * 0.06;
    const rise = (v1 - v0) * 0.24;
    shape.push(at(u0, v1), at(u0, v0 + rise));
    for (const [p, c, q] of [[[u0, v0 + rise], [u0, v0 + rise * 0.3], [m, v0]], [[m, v0], [u1, v0 + rise * 0.3], [u1, v0 + rise]]]) shape.push(...quad(p, c, q, 8).map(([u, v]) => at(u, v)));
    shape.push(at(u1, v1));
  }
  const [x0, y0, x1, y1] = bounds(shape);
  const c = [(x0 + x1) / 2, (y0 + y1) / 2];
  const grow = (k, dx = 0) => shape.map(([x, y]) => [c[0] + (x - c[0]) * k + dx, c[1] + (y - c[1]) * (1 + (k - 1) * 0.5)]);
  const frame = grow(1.24);
  wash(L, frame, mix(SIDE, "#8c8076", 0.28), { blots: 6 });
  pen(L, [...frame, frame[0]], 1.7);
  // the thickness of the wall shows on the far side
  wash(L, grow(1.06, 4), "#5a6884", { blots: 3, lit: 0.1, dark: 0.1 });
  C.save();
  trace(C, shape);
  C.clip();
  const g = C.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, "#22345c");
  g.addColorStop(0.55, "#3f5b85");
  g.addColorStop(1, "#8a86a0");
  C.fillStyle = g;
  C.fillRect(x0, y0, x1 - x0, y1 - y0);
  for (let k = 0; k < 8; k++) puddle(L, L.R.r(x0, x1), L.R.r(y0, y1), (x1 - x0) * 0.7, (x1 - x0) * 0.3, L.R.pick(["#1c2a4c", "#6d83a6", "#54688f"]), 0.3);
  if (moon) {
    const [mx, my] = at(moon[0], moon[1]);
    puddle(L, mx, my, moon[2] * 2.1, moon[2] * 2.1, "#8fa3bf", 0.34);
    C.fillStyle = "#efe6d2";
    C.beginPath();
    C.ellipse(mx, my, moon[2] * 0.82, moon[2], 0, 0, TAU);
    C.fill();
  }
  C.restore();
  I.fillStyle = "#000";
  trace(I, shape);
  I.fill();
  I.save();
  trace(I, shape);
  I.clip();
  const across = 3;
  const down = round ? 3 : Math.max(5, Math.round((y1 - y0) / 46));
  for (let k = 1; k < across; k++) pen(L, [at(u0 + ((u1 - u0) * k) / across, v0), at(u0 + ((u1 - u0) * k) / across, v1)], 2.4, { passes: 1, gap: 0, wob: 0.5 });
  for (let k = 1; k < down; k++) pen(L, [at(u0, v0 + ((v1 - v0) * k) / down), at(u1, v0 + ((v1 - v0) * k) / down)], 1.9, { passes: 1, gap: 0, wob: 0.5 });
  I.restore();
  pen(L, [...shape, shape[0]], 2.4);
  return shape;
}

/** The hearth on the right wall. Returns the shape of its fire. */
function hearth(L, at, tall) {
  const { C, I, R } = L;
  const [u0, u1] = tall ? [0.16, 0.8] : [0.3, 0.74];
  const [top, foot] = tall ? [0.77, 0.985] : [0.62, 0.985];
  // the hood narrows as it climbs, and leans into the room
  const push = tall ? -22 : -40;
  const out = (p, k = 1) => [p[0] + push * k, p[1] + 6 * k];
  const hood = [out(at(u0 - 0.05, top)), out(at(u0 + 0.06, top - 0.2), 0.8), out(at(u0 + 0.2, 0.02), 0.3), out(at(u1 - 0.02, 0.02), 0.3), out(at(u1 - 0.07, top - 0.2), 0.8), out(at(u1 + 0.03, top))];
  wash(L, hood, mix(WALL, "#7b6660", 0.35), { blots: 16, size: 0.7, warm: 0.7, lit: 0.34, dark: 0.45 });
  masonry(L, onWall([hood[2], hood[3], hood[5], hood[0]]), 17, 3, { ink: 0.4, tint: 0.22, clip: hood });
  pen(L, hood, 2.1);
  const face = [out(at(u0 - 0.04, top)), out(at(u1 + 0.02, top)), out(at(u1 + 0.02, foot)), out(at(u0 - 0.04, foot))];
  wash(L, face, mix(WALL, "#7b6660", 0.45), { blots: 10, size: 0.8, warm: 0.7 });
  masonry(L, onWall(face), 6, 4, { ink: 0.6, tint: 0.22 });
  pen(L, [...face, face[0]], 2);
  const q = onWall(face);
  const mouth = [q(0.17, 1), q(0.16, 0.45), ...quad([0.16, 0.45], [0.2, 0.17], [0.52, 0.15], 7).map((p) => q(...p)), ...quad([0.52, 0.15], [0.84, 0.17], [0.84, 0.48], 7).map((p) => q(...p)), q(0.84, 1)];
  C.fillStyle = "#1a1013";
  trace(C, mouth);
  C.fill();
  I.fillStyle = "#000";
  trace(I, mouth);
  I.fill();
  C.save();
  trace(C, mouth);
  C.clip();
  const [mx, my] = q(0.5, 0.95);
  const size = Math.hypot(q(0.17, 1)[0] - q(0.84, 1)[0], q(0.17, 1)[1] - q(0.84, 1)[1]);
  for (let k = 0; k < 9; k++) puddle(L, mx + R.r(-0.2, 0.2) * size, my - size * R.r(0, 0.5), size * R.r(0.5, 0.9), size * R.r(0.4, 0.8), R.pick(["#7a3520", "#5a2420", "#94502a"]), 0.22);
  C.restore();
  pen(L, mouth, 2.2);
  // the mantel: one long crooked plank of stone
  const m0 = out(at(u0 - 0.09, top + 0.012), 1.25);
  const m1 = out(at(u1 + 0.05, top + 0.01), 1.25);
  timber(L, m0, m1, tall ? 20 : 24, mix(WALL, "#9a8578", 0.4), { w2: tall ? 15 : 16, blots: 5 });
  // each flame is a crooked leaf: fat at the foot, then it licks to one side
  const flames = [];
  for (const [u, w, lean, t] of [[0.33, 0.07, -0.05, 0.27], [0.43, 0.09, 0.06, 0.44], [0.54, 0.1, -0.07, 0.6], [0.63, 0.08, 0.07, 0.4], [0.71, 0.06, 0.02, 0.2]]) {
    const y = 0.96;
    const tip = [u + lean, y - t];
    const up = [...quad([u - w * 0.5, y], [u - w * 1.7, y - t * 0.28], [u - w * 0.4 + lean * 0.1, y - t * 0.56], 7), ...quad([u - w * 0.4 + lean * 0.1, y - t * 0.56], [u + lean * 0.2, y - t * 0.8], tip, 6).slice(1)];
    const down = [...quad(tip, [u + w * 1.1 + lean * 0.5, y - t * 0.66], [u + w * 0.75, y - t * 0.42], 7).slice(1), ...quad([u + w * 0.75, y - t * 0.42], [u + w * 1.6, y - t * 0.2], [u + w * 0.5, y], 6).slice(1)];
    flames.push([...up, ...down].map((p) => q(...p)));
  }
  for (const f of flames) pen(L, f.map(([x, y]) => [x + R.r(-1, 1), y]), 1, { passes: 1, a: 0.6 });
  const logs = [[[0.2, 0.955], [0.7, 0.965]], [[0.34, 0.985], [0.8, 0.925]]].map(([a, b]) => {
    const { up, low } = timber(L, q(...a), q(...b), size * 0.11, "#2f1f1f", { blots: 2 });
    return [...up, ...low.slice().reverse()];
  });
  return { flames, logs, at: [mx, my - size * 0.22], size };
}

/** The frame of the roof: a tie beam from wall to wall with a crooked post and struts above it. */
function truss(L, V, [yl, yr], w, dark) {
  const y = (yl + yr) / 2;
  const at = (side, yy) => {
    const [n, f] = [V[side][0], V[side][1]];
    const b = V[side][2];
    const t = Math.min(1, Math.max(0, (yy - n[1]) / (f[1] - n[1])));
    return yy > f[1] ? f[0] + ((b[0] - f[0]) * (yy - f[1])) / (b[1] - f[1]) : n[0] + (f[0] - n[0]) * t;
  };
  const [x0, x1] = [at("left", y) - 10, at("right", y) + 10];
  const col = mix(WOOD, "#14162a", dark);
  const mid = (x0 + x1) / 2 + (x1 - x0) * 0.02;
  const rise = (x1 - x0) * 0.36;
  timber(L, [mid - 8, y], [mid + 8, y - rise], w * 0.7, col, { blots: 4 });
  timber(L, [mid - (x1 - x0) * 0.2, y], [mid - 2, y - rise * 0.62], w * 0.5, col, { bow: -9 });
  timber(L, [mid + (x1 - x0) * 0.22, y], [mid + 4, y - rise * 0.56], w * 0.5, col, { bow: 10 });
  timber(L, [x0 + 30, y + 4], [mid - 10, y - rise], w * 0.62, col, { bow: 6 });
  timber(L, [x1 - 30, y - 2], [mid + 12, y - rise], w * 0.62, col, { bow: -6 });
  // braces that spring from the walls
  timber(L, [x0 + 8, y + w * 3.2], [x0 + w * 2.9, y + w * 0.4], w * 0.56, col, { bow: 12 });
  timber(L, [x1 - 8, y + w * 3], [x1 - w * 2.8, y + w * 0.4], w * 0.56, col, { bow: -12 });
  timber(L, [x0, yl], [x1, yr], w, col, { bow: 9, blots: 14 });
  return [x0, x1];
}

/** A bare pole on two ropes, waiting for its banner. */
function pole(L, { x, y, half, wall }, beam) {
  const { C, I } = L;
  for (const s of [-1, 1]) {
    if (wall === s) continue;
    // hung from the beam, or stayed back to the wall it sticks out of
    const a = wall ? [x + s * half * 0.55, y] : [x + s * (half - 8), y];
    const b = wall ? [x - s * (half + 26), y - 176] : [x + s * (half - 12) + 3, beam + 6];
    C.strokeStyle = "#8b7663";
    C.lineWidth = 4;
    C.beginPath();
    C.moveTo(...a);
    C.lineTo(...b);
    C.stroke();
    pen(L, [a, b], 1.2, { passes: 1, wob: 0.4 });
    for (let yy = Math.min(a[1], b[1]) + 3; yy < Math.max(a[1], b[1]); yy += 6) pen(L, [[b[0] - 3 + ((a[0] - b[0]) * (yy - b[1])) / (a[1] - b[1]), yy + 3], [b[0] + 3 + ((a[0] - b[0]) * (yy - b[1])) / (a[1] - b[1]), yy]], 0.9, { passes: 1, wob: 0.1, gap: 0 });
  }
  timber(L, [x - half - (wall === -1 ? 60 : 0), y + 2], [x + half + (wall === 1 ? 60 : 0), y - 2], 13, mix(WOOD, "#a07f62", 0.45), { bow: 3, blots: 5 });
  for (const s of [-1, 1]) {
    if (wall === s) continue;
    C.fillStyle = "#8a6a4e";
    C.beginPath();
    C.ellipse(x + s * (half + 7), y - s * 2, 9, 10, 0, 0, TAU);
    C.fill();
    I.fillStyle = "#000";
    I.beginPath();
    I.ellipse(x + s * (half + 7), y - s * 2, 9, 10, 0, 0, TAU);
    I.fill();
    pen(L, Array.from({ length: 14 }, (_, k) => [x + s * (half + 7) + Math.cos((k / 13) * TAU) * 9, y - s * 2 + Math.sin((k / 13) * TAU) * 10]), 1.6, { passes: 1, wob: 0.3, gap: 0 });
    pen(L, [[x + s * (half - 14), y - 9], [x + s * (half - 14), y + 8]], 1.8, { passes: 1, wob: 0.2 });
    pen(L, [[x + s * (half - 6), y - 9], [x + s * (half - 6), y + 8]], 1.8, { passes: 1, wob: 0.2 });
  }
}

function ladder(L, [a, b]) {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const gap = len * 0.046;
  const n = Math.round(len / 46);
  for (let k = 1; k < n; k++) {
    const t = k / n;
    const g = gap * (1.25 - t * 0.5);
    const [x, y] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    if (k === n - 4) timber(L, [x - g, y - 8], [x + g * 0.9, y + 14], 6, WOOD, { blots: 1 });
    else timber(L, [x - g - 4, y + L.R.r(-3, 3)], [x + g + 4, y + L.R.r(-3, 3)], 6.5, mix(WOOD, "#8a6d58", 0.3), { blots: 1 });
  }
  for (const s of [-1, 1]) timber(L, [a[0] + s * gap * 1.25, a[1] + (s > 0 ? 10 : 0)], [b[0] + s * gap * 0.75, b[1]], 10, mix(WOOD, "#8a6d58", 0.22), { blots: 3, bow: 3 });
}

/** The banners themselves, rolled up in a tub until there is somebody to hang them for. */
function basket(L, x, y, s) {
  const { R } = L;
  puddle(L, x + 8, y - 2, 92 * s, 18, "#0a0d19", 0.7, 8);
  for (const [dx, lean, h, col] of [[-26, -34, 250, "#3a5273"], [24, 40, 226, "#56406a"], [2, 6, 292, OX]]) {
    const foot = [x + dx * s, y - 60 * s];
    const tip = [x + (dx + lean) * s, y - h * s];
    timber(L, [foot[0], foot[1]], [tip[0] + lean * 0.08, tip[1] - 26 * s], 7 * s, mix(WOOD, "#a07f62", 0.4), { blots: 1 });
    const p = [[foot[0] - 15 * s, foot[1]], [tip[0] - 13 * s, tip[1]], [tip[0] + 13 * s, tip[1] - 2], [foot[0] + 15 * s, foot[1]]];
    wash(L, p, col, { blots: 6, lit: 0.4, dark: 0.6 });
    hatch(L, p, 0.6, 6, 0.4);
    pen(L, [...p, p[0]], 1.8);
    for (const t of [0.42, 0.74]) pen(L, arc(p[0][0] + (p[1][0] - p[0][0]) * t, p[3][0] + (p[2][0] - p[3][0]) * t, foot[1] + (tip[1] - foot[1]) * t, -4), 2.2, { passes: 1 });
    pen(L, [[p[1][0] + 6 * s, p[1][1] + 4], [p[0][0] + 10 * s, p[0][1]]], 0.9, { passes: 1, a: 0.6 });
  }
  const tub = [[x - 56 * s, y - 104 * s], ...arc(x - 56 * s, x + 56 * s, y - 104 * s, -7 * s).slice(1), [x + 46 * s, y], ...arc(x - 46 * s, x + 46 * s, y, -7 * s).reverse()];
  wash(L, tub, WOOD, { blots: 9, warm: 0.7, lit: 0.36 });
  for (let k = 1; k < 7; k++) pen(L, [[x + (-56 + k * 16) * s + R.r(-2, 2), y - 99 * s], [x + (-46 + k * 13.2) * s, y + 5]], 1.1, { passes: 1, a: 0.8 });
  for (const t of [0.24, 0.74]) {
    const w = 56 - 10 * t;
    for (const d of [0, 9]) pen(L, arc(x - w * s, x + w * s, y - 104 * s * (1 - t) + d * s, -7 * s), 1.7, { passes: 1 });
  }
  pen(L, [...tub, tub[0]], 2.1);
}

function lantern(L, [x, y, drop]) {
  const { C, I } = L;
  pen(L, [[x, y], [x + 1, y + drop]], 1.8, { passes: 1, wob: 0.3, gap: 0 });
  const [cx, cy] = [x + 1, y + drop + 30];
  C.fillStyle = "#1a1a26";
  C.fillRect(cx - 14, cy - 22, 28, 46);
  I.fillStyle = "#000";
  I.fillRect(cx - 14, cy - 22, 28, 46);
  pen(L, [[cx - 15, cy + 24], [cx - 12, cy - 18], [cx, cy - 32], [cx + 12, cy - 18], [cx + 15, cy + 24], [cx - 15, cy + 24]], 2, { wob: 0.3, gap: 0 });
  pen(L, [[cx, cy - 16], [cx, cy + 22]], 1.3, { passes: 1, wob: 0.2, gap: 0 });
  pen(L, [[cx - 16, cy + 27], [cx + 16, cy + 27]], 2.6, { passes: 1, wob: 0.2, gap: 0 });
  return [cx, cy + 3];
}

/** Two benches stacked out of the way, almost in silhouette. */
function benches(L, bx, by) {
  const s = 1.15;
  const col = mix(DARKWOOD, "#171826", 0.3);
  for (const [dx, dy, flip] of [[0, 0, 1], [26, -84, -1]]) {
    const [x0, x1, y] = [bx - 190 * s + dx, bx + 190 * s + dx, by + dy * s];
    for (const lx of [x0 + 40 * s, x1 - 40 * s]) timber(L, [lx, y - 68 * s * (flip > 0 ? 1 : 0)], [lx + 8 * s, y + (flip > 0 ? 0 : -66 * s)], 15 * s, col, { blots: 2 });
    timber(L, [x0, y - (flip > 0 ? 72 : 8) * s], [x1, y - (flip > 0 ? 66 : 2) * s], 17 * s, mix(col, "#6d5648", 0.24), { blots: 5 });
  }
}

export function paintHall(scale, name) {
  const V = views[name];
  const L = layer(scale, 1010, V.size);
  const tall = name === "tall";
  const sides = shellOf(L, V);
  const { u0, u1, v0, v1, small, at } = V.moon;
  const panes = [moonWindow(L, sides.left, [u0, u1, v0, v1], false, at), moonWindow(L, sides.left, small, true)];
  const fire = hearth(L, sides.right, tall);
  niche(L, V);
  if (V.door) door(L, V.door);
  dais(L, V);
  for (const s of V.stools) stool(L, ...s);
  truss(L, V, V.beam, tall ? 40 : 42, 0.2);
  ladder(L, V.ladder);
  V.poles.forEach((p) => pole(L, p, V.beam[0] + 6));
  // the owl from the post keeps warm on the mantel
  if (!tall) group(L, { px: 170, py: 412, s: 0.27, dx: 1694 - 170, dy: 594 - 412 }, () => owl(L, false));
  const lamp = lantern(L, V.lantern);
  truss(L, V, V.near, V.near[2], 0.55);
  basket(L, ...V.basket);
  if (V.benches) benches(L, ...V.benches);
  return { L, panes, fire, lamp };
}

/** Fire and lamp in `lit`, their warmth in `glow`, and the moon's slanting light in `moon`. */
export function paintHallLights(scale, name, { panes, fire, lamp }) {
  const V = views[name];
  const [w, h] = V.size;
  const R = rng(3);
  const lit = canvas(w * scale, h * scale);
  const c = lit.getContext("2d");
  c.scale(scale, scale);
  for (const f of fire.flames) {
    const [, y0, , y1] = bounds(f);
    const g = c.createLinearGradient(0, y1, 0, y0);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(1, "#404040");
    c.fillStyle = g;
    trace(c, f);
    c.fill();
  }
  // smaller, paler hearts inside the flames, and the logs dark in front of them
  for (const f of fire.flames) {
    const [x0, , x1, y1] = bounds(f);
    c.fillStyle = "rgba(255,255,255,.75)";
    trace(c, f.map(([x, y]) => [(x0 + x1) / 2 + (x - (x0 + x1) / 2) * 0.5, y1 - (y1 - y) * 0.52]));
    c.fill();
  }
  c.globalCompositeOperation = "destination-out";
  for (const f of fire.logs) {
    trace(c, f);
    c.fill();
  }
  c.globalCompositeOperation = "source-over";
  c.fillStyle = "#e8e8e8";
  c.beginPath();
  c.ellipse(lamp[0], lamp[1] + 2, 6, 12, 0, 0, TAU);
  c.fill();

  const half = () => {
    const q = canvas(w / 2, h / 2);
    const g = q.getContext("2d");
    g.fillStyle = "#000";
    g.fillRect(0, 0, w, h);
    g.scale(0.5, 0.5);
    g.globalCompositeOperation = "lighter";
    return [q, g];
  };
  const [glow, g] = half();
  const pool = (x, y, r, a, squash = 1) => {
    g.save();
    g.translate(x, y);
    g.scale(1, squash);
    const q = g.createRadialGradient(0, 0, 0, 0, 0, r);
    q.addColorStop(0, `rgba(255,255,255,${a})`);
    q.addColorStop(0.35, `rgba(255,255,255,${a * 0.42})`);
    q.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = q;
    g.fillRect(-r, -r, r * 2, r * 2);
    g.restore();
  };
  const s = fire.size;
  pool(fire.at[0], fire.at[1], s * 1.1, 0.5);
  pool(fire.at[0] - s * 0.8, fire.at[1] + s * 0.35, s * 3.6, 0.34, 0.8);
  pool(fire.at[0] - s * 0.9, fire.at[1] + s * 0.95, s * 2.6, 0.36, 0.34);
  pool(lamp[0], lamp[1], 60, 0.4);
  pool(lamp[0], lamp[1] + 10, 210, 0.2);

  const [moon, m] = half();
  const [dx, dy] = V.moon.slant;
  m.filter = "blur(9px)";
  for (const p of panes) {
    const [x0, y0, x1, y1] = bounds(p);
    const beam = m.createLinearGradient(x1, y0, x1 + dx, y1 + dy);
    beam.addColorStop(0, "rgba(255,255,255,.42)");
    beam.addColorStop(1, "rgba(255,255,255,.1)");
    m.fillStyle = beam;
    trace(m, [[x0, y0 + 20], [x1, y0 + 10], [x1 + dx * 0.95, y1 + dy * 0.62], [x1 + dx * 0.8, y1 + dy * 0.95], [x0 + dx * 0.5, y1 + dy * 0.95], [x0, y1]]);
    m.fill();
  }
  // the window again, lying on the floor
  m.filter = "blur(2.5px)";
  const [fx, fy, fs] = V.moon.floor;
  for (let r = 0; r < 4; r++) {
    for (let k = 0; k < 3; k++) {
      const p = (u, v) => [fx + (u * 62 + v * 74) * fs, fy + v * 34 * fs + u * 3];
      m.fillStyle = `rgba(255,255,255,${R.r(0.7, 0.95)})`;
      trace(m, [p(k, r), p(k + 0.88, r), p(k + 0.88, r + 0.86), p(k, r + 0.86)]);
      m.fill();
    }
  }
  return { lit, glow, moon };
}
