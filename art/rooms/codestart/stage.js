// What stands in the hall: the roof beams, the stage with its worn cloth, and the two empty stands facing each other.

import { densify, mix, pen, puddle, rgba, trace } from "../../castle/tools.js";
import { inside, NIGHT, outline, paint, pool, run, shade } from "./brush.js";
import { EAVE, spill, WALL, windows } from "./hall.js";
import { at, face, layer, line, size, VIEW } from "./space.js";

const TIMBER = "#54392e";
const OX = "#74292b";
const PALE = "#a9b4bd";
/** The stage: from u0 to u1 along the hall, v0 (our side) to v1, and its height. */
export const STAGE = { u0: 2.95, u1: 10, v0: 4.1, v1: 5.9, h: 0.84 };
const S = STAGE;

// ---- timber -----------------------------------------------------------------------------------

/** A squared beam between two places. `tall` and `deep` are its sides, `sag` how far its middle has sunk. */
function beam(L, a, b, tall, { deep = 0, sag = 0, col = TIMBER, light = 0.3, dark = 0.5 } = {}) {
  const n = 14;
  const along = (lift, back = 0) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      const p = a.map((q, k) => q + (b[k] - q) * t);
      return at(p[0] + back, p[1], p[2] + lift - sag * Math.sin(t * Math.PI));
    });
  const px = size((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) / 120;
  if (deep) {
    const under = [...along(0), ...along(0, deep).reverse()];
    paint(L, under, mix(col, NIGHT, 0.55), { blots: 3, warm: 0.7 });
    outline(L, under, 1.3 * px, { passes: 1 });
  }
  const side = [...along(0), ...along(tall).reverse()];
  const mid = side[Math.floor(n / 2)];
  paint(L, side, col, { blots: 8, warm: 0.75, size: 1.6, light: [[mid[0], mid[1] + 14 * px], [mid[0], mid[1] - tall * 130 * px], "#8b7a72", light], dark });
  for (const h of [0.3, 0.62]) pen(L, along(tall * h), 0.9 * px, { passes: 1, a: 0.55, gap: 0.28, wob: 1.4 });
  pen(L, along(0), 2.3 * px, { over: 4 });
  pen(L, along(tall), 2 * px);
}

/** One frame of the roof: a post on the wall, a beam over the hall, a crooked brace between them, and a rafter. */
function truss(L, u, { sag, lean }) {
  beam(L, [u + 0.05, WALL, EAVE - 0.1], [u + lean, 2, 9.3], 0.3, { deep: 0.2, sag: 0.15, light: 0.12 });
  beam(L, [u, WALL + 0.1, EAVE - 0.12], [u + lean * 0.6, -4, EAVE + 0.16], 0.34, { deep: 0.26, sag, light: 0.3 });
  const px = size(u, WALL) / 130;
  const post = face([[u - 0.13, WALL - 0.2, 2.95], [u + 0.13, WALL - 0.2, 2.9], [u + 0.16, WALL - 0.2, EAVE], [u - 0.16, WALL - 0.2, EAVE]]);
  paint(L, post, TIMBER, { blots: 5, warm: 0.7, light: [post[0], post[7], "#8b7a72", 0.25], dark: 0.4 });
  outline(L, post, 2 * px);
  const block = face([[u - 0.17, WALL - 0.24, 2.95], [u + 0.17, WALL - 0.24, 2.92], [u + 0.1, WALL - 0.1, 2.66], [u - 0.1, WALL - 0.1, 2.68]], 3);
  paint(L, block, "#5a5b69", { blots: 2 });
  outline(L, block, 1.6 * px);
  // the brace is one bent branch, squared by eye
  const bow = (w) => Array.from({ length: 11 }, (_, i) => {
    const t = i / 10;
    return at(u, WALL - 0.2 - 1.5 * t ** 1.5 + w * (1 - t) * 0.6, 3.15 + 1.5 * t ** 0.62 + w * t * 0.5 - (1 - t) * w * 0.2);
  });
  const curve = [...bow(-0.13), ...bow(0.13).reverse()];
  paint(L, curve, mix(TIMBER, "#6d5548", 0.3), { blots: 4, warm: 0.8 });
  shade(L, curve, { gap: 6, a: 0.4, ang: 0.4 });
  outline(L, curve, 2 * px);
}

// ---- the stage --------------------------------------------------------------------------------

function platform(L) {
  const { C, R } = L;
  const { u0, u1, v0, v1, h } = S;
  // its shadow on the floor, longest on our side because the light comes from behind it
  for (const [d, a] of [[0.16, 0.5], [0.5, 0.34], [0.95, 0.22]]) {
    C.fillStyle = rgba(NIGHT, a);
    trace(C, face([[u0 - 0.1 - d * 0.4, v0 - d, 0], [u1 + 0.2, v0 - d, 0], [u1 + 0.2, v1, 0], [u0 - 0.1 - d * 0.4, v1, 0]]));
    C.fill();
  }

  // our side of it: upright boards under a heavy edge, in shadow
  const front = face([[u0 + 0.06, v0 + 0.08, 0], [u1, v0 + 0.08, 0], [u1, v0 + 0.08, h], [u0 + 0.06, v0 + 0.08, h]], 14);
  paint(L, front, "#3b2a2b", { blots: 26, warm: 0.65, size: 0.6, light: [at(u1, v0, 0.4), at(u0, v0, 0.4), "#6c5b59", 0.24], dark: 0.3 });
  for (let u = u0 + 0.2; u < u1; u += R.r(0.2, 0.34)) {
    const w = Math.min(2.2, size(u, v0) / 105);
    if (R() < 0.45) {
      C.fillStyle = rgba(R.pick(["#6a5147", "#12131e", "#443c4c"]), R.r(0.15, 0.4));
      trace(C, face([[u, v0 + 0.08, 0.02], [u + 0.26, v0 + 0.08, 0.02], [u + 0.26, v0 + 0.08, h - 0.1], [u, v0 + 0.08, h - 0.1]], 2));
      C.fill();
    }
    pen(L, line([u, v0 + 0.08, 0.02], [u + R.r(-0.03, 0.03), v0 + 0.08, h - 0.1], 4), w, { passes: 1, a: 0.85, gap: 0.04 });
    if (R() < 0.5) pen(L, line([u + 0.1, v0 + 0.08, R.r(0.1, 0.3)], [u + 0.12, v0 + 0.08, R.r(0.4, 0.7)], 3), w * 0.5, { passes: 1, a: 0.5 });
  }
  for (let u = u0 + 0.12; u < u1; u += 1.68) {
    const post = face([[u - 0.09, v0 + 0.02, 0], [u + 0.09, v0 + 0.02, 0], [u + 0.08, v0 + 0.02, h], [u - 0.08, v0 + 0.02, h]], 3);
    paint(L, post, "#4d3e3c", { blots: 3, warm: 0.7, light: [post[0], post[3], NIGHT, 0.3], dark: 0.1 });
    outline(L, post, Math.min(2.6, size(u, v0) / 90));
  }
  const dark = face([[u0 + 0.02, v0, -0.03], [u1, v0, -0.03], [u1, v0, h], [u0 + 0.02, v0, h]], 14);
  run(L, dark, at(6, v0, h), at(6, v0, 0), [[0, NIGHT, 0.78], [0.3, NIGHT, 0.34], [1, NIGHT, 0.7]]);

  // the near end of it
  const end = face([[u0 + 0.02, v0 + 0.04, 0], [u0 + 0.02, v1, 0], [u0 + 0.02, v1, h], [u0 + 0.02, v0 + 0.04, h]]);
  paint(L, end, "#523c37", { blots: 10, warm: 0.6, light: [at(u0, v1, 0.5), at(u0, v0, 0.5), "#7d7478", 0.35], dark: 0.35 });
  for (let v = v0 + 0.16; v < v1; v += R.r(0.17, 0.3)) pen(L, line([u0 + 0.02, v, 0.02], [u0 + 0.02, v, h - 0.1], 4), 2, { passes: 1, a: 0.85 });
  outline(L, end, 2.4);

  // the boards on top, laid across, polished by feet
  const deck = face([[u0 - 0.06, v0 - 0.06, h], [u1, v0 - 0.06, h], [u1, v1 + 0.06, h], [u0 - 0.06, v1 + 0.06, h]], 14);
  paint(L, deck, "#665049", { blots: 26, warm: 0.6, size: 0.7, light: [at(6, v1, h), at(6, v0, h), "#a5a9ae", 0.42], dark: 0.3 });
  inside(L, deck, () => {
    for (let u = u0 - 0.06; u < u1; ) {
      const w = R.r(0.17, 0.27);
      if (R() < 0.55) {
        C.fillStyle = rgba(R.pick(["#8f8d92", "#2d2a38", "#7a5d50"]), R.r(0.12, 0.36));
        trace(C, face([[u, v0 - 0.06, h], [u + w, v0 - 0.06, h], [u + w, v1 + 0.06, h], [u, v1 + 0.06, h]], 2));
        C.fill();
      }
      pen(L, line([u, v0 - 0.06, h], [u + R.r(-0.02, 0.02), v1 + 0.06, h], 6), Math.min(2, size(u, 5) / 115), { passes: 1, a: 0.85, gap: 0.03 });
      u += w;
    }
  });
}

/** The heavy edge of the stage, drawn after the light has fallen across it. */
function rim(L) {
  const { u0, u1, v0, v1, h } = S;
  const long = face([[u0 - 0.08, v0 - 0.07, h - 0.13], [u1, v0 - 0.07, h - 0.13], [u1, v0 - 0.07, h], [u0 - 0.08, v0 - 0.07, h]], 14);
  paint(L, long, "#594844", { blots: 12, warm: 0.8, light: [at(6, v0, h), at(6, v0, h - 0.14), "#92877f", 0.35], dark: 0.5 });
  outline(L, long, 2.3);
  const short = face([[u0 - 0.08, v0 - 0.07, h - 0.13], [u0 - 0.08, v1 + 0.07, h - 0.13], [u0 - 0.08, v1 + 0.07, h], [u0 - 0.08, v0 - 0.07, h]]);
  paint(L, short, "#6b5b57", { blots: 4, warm: 0.7, light: [at(u0, v1, h), at(u0, v0, h), "#a5a9ae", 0.3], dark: 0.3 });
  outline(L, short, 2.6);
}

const CLOTH = [4.5, 5.32];
function cloth(L) {
  const { C, R } = L;
  const { u0, u1, h } = S;
  const [c0, c1] = CLOTH;
  const wave = (u, k) => 0.035 * Math.sin(u * 2.3 + k) + 0.025 * Math.sin(u * 5.1 + k * 2);
  const side = (v, k, lift = 0.012) => Array.from({ length: 41 }, (_, i) => {
    const u = u0 - 0.09 + ((u1 - 0.12 - u0) * i) / 40;
    return at(u, v + wave(u, k), h + lift);
  });
  const near = side(c0, 0);
  const far = side(c1, 2);
  C.fillStyle = rgba(NIGHT, 0.4);
  trace(C, [...side(c0 - 0.05, 0, 0), ...far.slice().reverse()]);
  C.fill();
  const flat = [...near, ...far.slice().reverse()];
  paint(L, flat, OX, { blots: 24, warm: 0.3, size: 0.7, light: [at(6, c1, h), at(6, c0, h), "#9a5650", 0.35], dark: 0.4 });
  inside(L, flat, () => {
    // worn pale down the middle, where people have stood and stepped
    for (let i = 0; i < 26; i++) {
      const u = R.r(u0, u1);
      const [x, y] = at(u, R.r(4.72, 5.1), h);
      puddle(L, x, y, size(u, 5) * R.r(0.15, 0.4), size(u, 5) * R.r(0.03, 0.07), R.pick(["#9a6a60", "#8a5d57", "#4a2329"]), 0.3, 5);
    }
    // creases, pushed up by the same feet
    for (let i = 0; i < 15; i++) {
      const u = u0 + 0.5 + (i / 15) * (u1 - u0 - 0.8) + R.r(-0.1, 0.1);
      const v = R.r(c0, c1 - 0.5);
      const crease = Array.from({ length: 7 }, (_, k) => at(u + 0.05 * Math.sin(k * 1.1 + i), v + (k / 6) * R.r(0.35, 0.5), h + 0.012));
      pen(L, crease, Math.min(1.8, size(u, 5) / 120), { passes: 1, a: 0.6 });
      C.strokeStyle = rgba("#2a1319", 0.35);
      C.lineWidth = size(u, 5) / 40;
      C.beginPath();
      crease.forEach((p, k) => (k ? C.lineTo(p[0] + 4, p[1] + 2) : C.moveTo(p[0] + 4, p[1] + 2)));
      C.stroke();
    }
  });
  for (const v of [0.07, 0.11]) {
    pen(L, side(c0 + v, 0), 1.2, { passes: 1, a: 0.6, gap: 0.08 });
    pen(L, side(c1 - v, 2), 1, { passes: 1, a: 0.5, gap: 0.1 });
  }
  pen(L, near, 2.2);
  pen(L, far, 1.8);
}

/** The cloth hanging over the near end, frayed at the bottom. */
function drop(L) {
  const { C, R } = L;
  const { u0, h } = S;
  const [c0, c1] = CLOTH;
  const n = 26;
  const v = (t) => c0 + (c1 - c0) * t;
  const out = (t) => u0 - 0.1 - 0.02 * (1 + Math.sin(t * 17));
  const hem = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return at(out(t) - 0.03, v(t) + 0.02 * Math.sin(t * 9), 0.19 + 0.03 * Math.sin(t * 5 + 1) + R.r(-0.008, 0.008));
  });
  const lip = Array.from({ length: n + 1 }, (_, i) => at(u0 - 0.09, v(i / n) + (i ? (i < n ? 0 : 0.02) : -0.02), h + 0.01));
  const pts = [...lip, ...hem.slice().reverse()];
  paint(L, pts, "#6d2a2b", { blots: 9, warm: 0.3, light: [at(u0, c1, 0.6), at(u0, c0, 0.6), "#96584f", 0.45], dark: 0.4 });
  inside(L, pts, () => {
    for (let i = 1; i < n; i += 1) {
      const fold = Math.cos((i / n) * 17);
      const p = [lip[i], [(lip[i][0] * 0.4 + hem[i][0] * 0.6), (lip[i][1] * 0.4 + hem[i][1] * 0.6)], hem[i]];
      C.strokeStyle = fold > 0 ? rgba("#1f0d14", 0.36 * fold) : rgba("#a8685c", -0.26 * fold);
      C.lineWidth = 9;
      C.beginPath();
      p.forEach((q, k) => (k ? C.lineTo(...q) : C.moveTo(...q)));
      C.stroke();
      if (fold > 0.72) pen(L, p, 1.5, { passes: 1, a: 0.75, gap: 0.05 });
    }
    run(L, pts, at(u0, 5, h), at(u0, 5, 0.2), [[0, "#b98476", 0.3], [0.16, NIGHT, 0], [1, NIGHT, 0.45]]);
  });
  pen(L, hem.map(([x, y]) => [x - 2, y - 13]), 1.2, { passes: 1, a: 0.6 });
  pen(L, [lip[0], hem[0]], 2.3);
  pen(L, [lip[n], hem[n]], 2.3);
  pen(L, hem, 2);
  pen(L, lip, 1.5, { passes: 1, a: 0.8 });
  for (let i = 0; i <= n * 2; i++) {
    const [x, y] = hem[Math.min(n, Math.floor(i / 2))];
    pen(L, [[x + R.r(-2, 5), y - 2], [x + R.r(-2, 4), y + R.r(3, 9)]], 1, { passes: 1, a: 0.8, gap: 0 });
  }
}

// ---- the stands -------------------------------------------------------------------------------

/**
 * An empty stand on the stage at (u, v). `to` is 1 when the other stand is further along the hall and -1 when it is nearer:
 * the high edge of its top faces the other one, and whoever uses it stands on the outside.
 */
export function stand(L, { u, v, to, tall, lean, w }) {
  const { C } = L;
  const h = S.h;
  const px = size(u, v) / 150;
  const P = (a, b, y) => at(u + to * a + lean * y * 0.5, v + b + lean * y, h + y);
  // its shadow falls towards us
  for (const [k, al] of [[1, 0.42], [1.7, 0.26]]) {
    C.fillStyle = rgba(NIGHT, al);
    trace(C, densify([P(-0.36, 0.1, 0), P(0.4, 0.1, 0), P(0.42, -0.42 * k, 0), P(0.02, -0.62 * k, 0), P(-0.4, -0.4 * k, 0)], 12));
    C.fill();
  }
  // a block with three faces we can see: ours, its near end, and its top. Each level is [half length, half width, height].
  const block = (lo, hi, cols, { boards = 0, light = 0.4, open = false } = {}) => {
    const s = -to; // which side of `a` is nearer to us
    const f = [P(-lo[0], -lo[1], lo[2]), P(lo[0], -lo[1], lo[2]), P(hi[0], -hi[1], hi[2]), P(-hi[0], -hi[1], hi[2])];
    const e = [P(s * lo[0], -lo[1], lo[2]), P(s * lo[0], lo[1], lo[2]), P(s * hi[0], hi[1], hi[2]), P(s * hi[0], -hi[1], hi[2])];
    const t = [P(-hi[0], -hi[1], hi[2]), P(hi[0], -hi[1], hi[2]), P(hi[0], hi[1], hi[2]), P(-hi[0], hi[1], hi[2])];
    const close = (q) => densify([...q, q[0]], 14).slice(0, -1);
    if (!open) {
      paint(L, close(t), cols[2], { blots: 3, warm: 0.5 });
      outline(L, t, 1.8 * px);
    }
    paint(L, close(f), cols[0], { blots: 7, warm: 0.75, light: [f[3], f[1], "#7b6358", light * 0.5], dark: 0.4 });
    paint(L, close(e), cols[1], { blots: 6, warm: 0.7, light: [e[2], e[0], "#aeb4b8", light], dark: 0.3 });
    for (let k = 1; k < boards; k++) {
      const m = k / boards;
      const cut = (q, z) => [q[0] + (z[0] - q[0]) * m, q[1] + (z[1] - q[1]) * m];
      pen(L, [cut(f[0], f[1]), cut(f[3], f[2])], 1.4 * px, { passes: 1, a: 0.8 });
      pen(L, [cut(e[0], e[1]), cut(e[3], e[2])], 1.4 * px, { passes: 1, a: 0.8 });
    }
    shade(L, f, { gap: 6 * px, a: 0.42, ang: 0.9 });
    outline(L, f, 2.5 * px, { over: 3 });
    outline(L, e, 2.5 * px, { over: 3 });
    return { f, e };
  };
  const cols = ["#38262a", "#70543f", "#9a999b"];
  block([0.34, 0.38, 0], [0.32, 0.36, 0.1], cols);
  block([0.26, 0.31, 0.1], [0.23, 0.28, 0.17], cols);
  const body = block([0.17, w - 0.04, 0.17], [0.2, w, tall - 0.24], cols, { boards: 3, light: 0.5 });
  // a cross-piece holds the boards together
  const band = (y, d) => block([0.2, w + 0.01, y], [0.205, w + 0.015, y + d], ["#4a3835", "#6b5751"], { open: true });
  band(0.3, 0.07);
  band(tall - 0.42, 0.06);
  // the shadow of the top on the body under it
  run(L, body.f, body.f[3], body.f[0], [[0, NIGHT, 0.7], [0.2, NIGHT, 0.2], [1, NIGHT, 0]]);
  run(L, body.e, body.e[3], body.e[0], [[0, NIGHT, 0.6], [0.2, NIGHT, 0.15], [1, NIGHT, 0]]);

  // the sloping top: a thick board, with a ledge along its low edge
  const lo = tall - 0.3;
  const wide = w + 0.17;
  const slab = (a0, y0, a1, y1, d) => {
    const c = (a, y, b) => P(a, b, y);
    const up = [c(a0, y0 + d, -wide), c(a1, y1 + d, -wide), c(a1, y1 + d, wide), c(a0, y0 + d, wide)];
    const under = [c(a0, y0, -wide), c(a1, y1, -wide), c(a1, y1, wide), c(a0, y0, wide)];
    const flank = [c(a0, y0, -wide), c(a1, y1, -wide), c(a1, y1 + d, -wide), c(a0, y0 + d, -wide)];
    const close = (q) => densify([...q, q[0]], 14).slice(0, -1);
    const board = to > 0 ? up : under;
    paint(L, close(board), to > 0 ? "#8b7d78" : "#4a3a39", { blots: 7, warm: 0.6, light: [board[2], board[0], to > 0 ? "#c3c8ca" : "#8a7a72", 0.5], dark: to > 0 ? 0.2 : 0.3 });
    for (const m of [0.36, 0.7]) {
      const q = (i, j) => [board[i][0] + (board[j][0] - board[i][0]) * m, board[i][1] + (board[j][1] - board[i][1]) * m];
      pen(L, [q(0, 3), q(1, 2)], 1.1 * px, { passes: 1, a: 0.65, gap: 0.12 });
    }
    outline(L, board, 2.4 * px, { over: 3 });
    const nearEdge = to > 0 ? [c(a0, y0, -wide), c(a0, y0, wide), c(a0, y0 + d, wide), c(a0, y0 + d, -wide)] : [c(a1, y1, -wide), c(a1, y1, wide), c(a1, y1 + d, wide), c(a1, y1 + d, -wide)];
    paint(L, close(nearEdge), "#75645e", { blots: 2, light: [nearEdge[1], nearEdge[0], "#c3c8ca", 0.5], dark: 0.2 });
    outline(L, nearEdge, 2 * px);
    paint(L, close(flank), "#4b3a38", { blots: 2, warm: 0.7 });
    outline(L, flank, 2.4 * px, { over: 4 });
  };
  slab(-0.33, lo, 0.29, tall + 0.05, 0.055);
  if (to > 0) {
    const g = [P(-0.35, -wide, lo + 0.02), P(-0.35, wide, lo + 0.02), P(-0.35, wide, lo + 0.13), P(-0.35, -wide, lo + 0.13)];
    paint(L, g, "#6f5c55", { blots: 3, warm: 0.7, light: [g[1], g[0], "#c3c8ca", 0.4], dark: 0.3 });
    outline(L, g, 2.2 * px);
  }
}

/** Light from the windows lying across the stage. The cloth and boards keep their own colour under it. */
export const pools = () => windows.map((o) => spill(o, S.h, 0.35));

function daylight(L) {
  const { C } = L;
  const deck = face([[S.u0 - 0.06, S.v0 - 0.06, S.h], [S.u1, S.v0 - 0.06, S.h], [S.u1, S.v1 + 0.06, S.h], [S.u0 - 0.06, S.v1 + 0.06, S.h]], 14);
  C.save();
  trace(C, deck);
  C.clip();
  C.globalCompositeOperation = "overlay";
  for (const p of pools()) for (const [w, a] of [[1, 0.2], [9, 0.1], [20, 0.08]]) {
    C.fillStyle = C.strokeStyle = rgba("#e8e2d0", a);
    C.lineWidth = w;
    C.lineJoin = "round";
    trace(C, p);
    C.fill();
    C.stroke();
  }
  C.globalCompositeOperation = "source-over";
  for (const p of pools()) {
    C.fillStyle = rgba(PALE, 0.06);
    trace(C, p);
    C.fill();
  }
  C.restore();
}

export const STANDS = [
  { u: 3.52, v: 4.98, to: 1, tall: 1.36, lean: 0.025, w: 0.27 },
  { u: 8.85, v: 5.02, to: -1, tall: 1.42, lean: -0.03, w: 0.25 },
];

export const TRUSSES = [
  [17.4, 0.1, 0.2],
  [14.7, 0.02, -0.3],
  [10, 0.16, 0.25],
  [6.62, 0.08, -0.2],
  [3.1, 0.2, 0.3],
];

/** The underside of a roof beam, `v` metres across the hall. */
export function beamAt(i, v) {
  const [u, sag, lean] = TRUSSES[i];
  const t = (WALL + 0.1 - v) / (WALL + 4.1);
  return { u: u + lean * 0.6 * t, h: EAVE - 0.12 + 0.28 * t - sag * Math.sin(t * Math.PI) };
}

export function paintMid(scale) {
  const L = layer(scale, 63);
  for (const [u, sag, lean] of TRUSSES) truss(L, u, { sag, lean });
  // the timber fades into the dark of the roof and the far end
  const { C } = L;
  C.save();
  C.globalCompositeOperation = "source-atop";
  const all = [[VIEW[0] - 5, VIEW[1] - 5], [1965, VIEW[1] - 5], [1965, 1115], [VIEW[0] - 5, 1115]];
  run(L, all, [0, -30], [0, 260], [[0, NIGHT, 0.85], [0.35, NIGHT, 0.55], [1, NIGHT, 0]]);
  run(L, all, [0, 0], [980, 0], [[0, NIGHT, 0.75], [0.7, NIGHT, 0.45], [1, NIGHT, 0]]);
  C.restore();

  platform(L);
  cloth(L);
  daylight(L);
  // the hoop of candles hangs over the middle of the stage
  const [wx, wy] = at(6.9, 5, S.h);
  pool(L, wx, wy, 250, 60, "#c9823f", 0.2, { turn: 0.2 });
  rim(L);
  drop(L);
  stand(L, STANDS[1]);
  stand(L, STANDS[0]);
  return L;
}
