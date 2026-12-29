// Who lives in the owlery, and what lies about in it: five kinds of owl, letters, straw and feathers.

import { bounds, hatch, mix, pen, puddle, quad, rgba, TAU, trace, wash } from "../castle/tools.js";
import { ring } from "../people/frames.js";
import { quill } from "../post/post.js";
import { loop, shadow } from "../climb/tools.js";
import { smooth } from "./space.js";

const KINDS = {
  tawny: { coat: "#7d5f4b", breast: "#b79a7a", disc: "#b59a7c", iris: "#1d1722", mark: "#4a352c", w: 1.08, tufts: 0 },
  eared: { coat: "#6b5040", breast: "#a98a68", disc: "#b08c62", iris: "#f0a03c", mark: "#38281f", w: 0.94, tufts: 1 },
  barn: { coat: "#b28a58", breast: "#e6d9bf", disc: "#efe5d0", iris: "#19141d", mark: "#8a6a48", w: 0.9, tufts: 0, heart: true },
  snowy: { coat: "#cfcbc6", breast: "#e4dfd6", disc: "#e9e4da", iris: "#f2bd45", mark: "#5b566a", w: 1.1, tufts: 0 },
  little: { coat: "#74614f", breast: "#c0ab8c", disc: "#b3a084", iris: "#f3c451", mark: "#4b3b32", w: 1.2, tufts: 0, brow: true },
};

/** An open wing of an owl that faces us, behind its body. */
function openWing(L, p, d, spread, s, K) {
  const at = p(d * 16, -56);
  const wrist = p(d * (16 + 22 * spread), -56 - 13 * spread);
  const dir = (deg) => { const a = (deg * Math.PI) / 180; return d > 0 ? a : Math.PI - a; };
  const dark = mix(K.coat, "#17142a", 0.12);
  for (let k = 0; k < 5; k++) quill(L, at[0] + ((wrist[0] - at[0]) * k) / 5, at[1] + ((wrist[1] - at[1]) * k) / 5, dir(82 - k * 5), (36 + k * 2) * s, 12 * s, dark, K.breast, 0.2);
  for (let k = 0; k < 7; k++) quill(L, wrist[0], wrist[1], dir(66 - k * (8 + 11 * spread)), (45 - Math.abs(k - 3) * 2) * s, 10.5 * s, mix(dark, K.coat, k / 6), K.breast, 0.2);
  const arm = smooth([p(d * 12, -62), p(d * (18 + 11 * spread), -65 - 8 * spread), [wrist[0] + d * 5 * s, wrist[1] - 5 * s], [wrist[0] + d * 6 * s, wrist[1] + 7 * s], p(d * (22 + 8 * spread), -50 - 4 * spread), p(d * 12, -44)]);
  wash(L, arm, K.coat, { blots: 3, warm: 0.6, lit: 0.22, dark: 0.3, pale: false });
  pen(L, loop(arm), 1.2, { passes: 1, wob: 0.3 });
}

/**
 * An owl that sits facing us, 100 units tall at `s` 1, its feet at (x, y).
 * `eyes`: "open", "half", "shut" or "wide". `look` moves its pupils and `turn` its whole face, both from -1 (left) to 1 (right).
 * `part` paints only the "body" or only the "head", for owls that turn it. `puff` ruffles the feathers of the body, and `spread`
 * opens the wings, both from 0 to 1.
 */
export function owl(L, x, y, s, kind, { eyes = "open", look = 0, turn = 0, tilt = 0, feet = true, low = 0, part = "all", puff = 0, spread = 0 } = {}) {
  const { C, I, R } = L;
  const K = KINDS[kind];
  const w = K.w;
  const p = (u, v) => [x + u * s * w, y + v * s];
  const fine = Math.min(1, 0.45 + s * 0.45);
  const ink = (pts, wide, o = {}) => pen(L, pts, wide * fine, { passes: 1, wob: 0.35 * fine, gap: 0.03, ...o });
  const paint = (pts, col, o) => wash(L, pts, col, { blots: 4, warm: 0.6, lit: 0.22, dark: 0.34, pale: false, ...o });

  if (part !== "head") trunk();
  if (part === "body") return;

  function trunk() {
  if (spread) for (const d of [-1, 1]) openWing(L, p, d, spread, s, K);
  // tail and body
  if (feet) {
    const tail = [p(-9, -8), p(9, -8), p(11, 17), p(3, 20), p(-7, 18)];
    paint(tail, mix(K.coat, "#17142a", 0.25));
    for (const u of [-3, 3]) ink([p(u, -4), p(u * 1.3, 17)], 1, { a: 0.7 });
    ink(tail, 1.5);
  }
  const b = (u, v) => p(u * (1 + puff * 0.3), v + puff * 2);
  const body = smooth([b(-17, -62), b(-26, -40), b(-25, -16), b(-13, -1), b(0, 1), b(13, -1), b(25, -16), b(26, -40), b(17, -62), b(0, -68)]);
  const tufts = (line) => {
    // feathers that stand off, more and more towards the ground. What is painted next hides where they grow.
    for (const [a, e] of line) {
      const out = Math.atan2(e - (y - 40 * s), a - x);
      const turn = out + Math.atan2(Math.sin(Math.PI / 2 - out), Math.cos(Math.PI / 2 - out)) * 0.4 + R.r(-0.2, 0.2);
      const [co, si] = [Math.cos(turn), Math.sin(turn)];
      const q = (u, v) => [a + (u * co - v * si) * s, e + (u * si + v * co) * s];
      const long = R.r(5, 9) * puff;
      const tip = [q(-7, -4.6), q(long * 0.5, -4.2), q(long, -0.6), q(long * 0.62, 3.6), q(-7, 4.6)];
      paint(tip, mix(K.coat, K.breast, R.r(0.1, 0.55)), { blots: 0 });
      ink(tip.slice(1, 4), 1.1, { a: 0.8 });
      ink([q(-2, 0), q(long * 0.8, -0.3)], 0.7, { a: 0.5 });
    }
  };
  if (puff) tufts(body);
  shadow(L, body, 0.4, 5 * s, 4 * s, 3 * s);
  paint(body, K.breast);
  // the breast: rows of small feathers, each with its dark middle
  C.save();
  trace(C, body);
  C.clip();
  const rows = Math.round(7 + s * 1.2);
  for (let r = 0; r < rows; r++) {
    const v = -58 + (r / rows) * 56;
    for (let k = -3; k <= 3; k++) {
      const u = (k + (r % 2) * 0.5) * 6.2 + R.r(-1, 1);
      if (Math.abs(u) > 19) continue;
      const [a, b] = p(u, v + R.r(-1, 1));
      if (R() < (K.heart ? 0.3 : 0.8)) {
        C.fillStyle = rgba(K.mark, R.r(0.35, 0.75));
        C.beginPath();
        if (kind === "snowy") C.ellipse(a, b, 2.7 * s, 0.8 * s, R.r(-0.2, 0.2), 0, TAU);
        else C.ellipse(a, b, (K.heart ? 0.7 : 1.05) * s, (K.heart ? 0.9 : 2.6) * s, R.r(-0.15, 0.15), 0, TAU);
        C.fill();
      }
      if (s > 0.8 && R() < 0.75) ink([[a - 2.6 * s, b], [a - 1.8 * s, b + 2.6 * s], [a, b + 3.8 * s], [a + 1.8 * s, b + 2.6 * s], [a + 2.6 * s, b]], 0.8, { a: 0.5 });
    }
  }
  C.restore();
  // folded wings, one over each side
  if (!spread) for (const d of [-1, 1]) {
    const wing = smooth([b(d * 15, -62), b(d * 25, -52), b(d * 29.5, -32), b(d * 27, -12), b(d * 17, 5), b(d * 17, -14), b(d * 17.5, -34)]);
    if (puff) tufts(wing.slice(4, 24));
    paint(wing, mix(K.coat, "#17142a", d > 0 ? 0.24 : 0.06), { blots: 5 });
    for (let k = 0; k < 3; k++) for (let r = 0; r < 4; r++) {
      const [a, e] = b(d * (18.5 + k * 3), -50 + r * 8 + k * 2);
      if (s > 0.8) ink([[a - 2 * s, e], [a, e + 3.4 * s], [a + 2 * s, e]], 0.8, { a: 0.65 });
      if (R() < 0.4) {
        C.fillStyle = rgba(mix(K.breast, "#fff4dc", 0.4), 0.55);
        C.beginPath();
        C.ellipse(a, e + 2 * s, 1.3 * s, 0.9 * s, 0, 0, TAU);
        C.fill();
      }
    }
    for (let k = 0; k < 3; k++) ink(quad(b(d * (27 - k * 3), -26 + k * 3), b(d * (26 - k * 3), -10), b(d * (18.5 - k * 0.4), 3 - k * 3), 6), 1, { a: 0.8 });
    ink(loop(wing), 1.5);
  }
  ink(loop(body).slice(12, 48), 1.4, { a: 0.8 });
  if (feet) for (const u of [-9, 9]) for (const d of [-3.4, 0, 3.4]) {
    const toe = [p(u + d - 1.4, -3), p(u + d + 1.4, -3), p(u + d * 1.2 + 1.3, 4), p(u + d * 1.2 - 1.3, 4)];
    paint(toe, "#94795a", { blots: 0 });
    ink([toe[0], toe[3], [toe[3][0] + 1.2 * s, toe[3][1] + 2.4 * s], toe[2], toe[1]], 1.1);
  }
  }

  // the head can turn and tilt on its own
  const [hx, hy] = p(turn * 2.4, -73 + low);
  const [co, si] = [Math.cos(tilt), Math.sin(tilt)];
  const h = (u, v) => [hx + (u * co - v * si) * s * w, hy + (u * si + v * co) * s];
  const f = (u, v) => h(u * (1 - Math.abs(turn) * 0.1) + turn * 5.5, v);
  const t = K.tufts;
  const skull = t
    ? [...smooth([h(-21, 10), h(-24, -3), h(-19, -16), h(-12, -19), h(0, -17), h(12, -19), h(19, -16), h(24, -3), h(21, 10), h(11, 19), h(-11, 19)])]
    : smooth([h(-21, 9), h(-24.5, -4), h(-19, -18), h(-8, -24), h(8, -24), h(19, -18), h(24.5, -4), h(21, 9), h(11, 18), h(-11, 18)]);
  shadow(L, skull, 0.45, 3 * s, 0, 5 * s);
  if (t) for (const d of [-1, 1]) {
    const tuft = [h(d * 19, -11), h(d * 21, -24), h(d * 21.5, -35), h(d * 14, -27), h(d * 7, -17)];
    paint(tuft, mix(K.coat, "#17142a", 0.2), { blots: 1 });
    ink(tuft, 1.4);
    ink([h(d * 14, -17), h(d * 19, -30)], 0.9, { a: 0.7 });
  }
  paint(skull, K.coat);
  C.save();
  trace(C, skull);
  C.clip();
  for (let k = 0; k < 26; k++) {
    const [a, b] = h(R.r(-20, 20), R.r(-23, -9));
    C.fillStyle = rgba(R() < 0.5 ? K.mark : mix(K.breast, "#ffffff", 0.2), 0.5);
    C.fillRect(a, b, 1.1 * s, 2 * s);
  }
  C.restore();
  ink(loop(skull), 1.6, { passes: s > 1 ? 2 : 1 });

  if (K.heart) {
    const heart = smooth([f(0, -11), f(-7, -17), f(-16, -14), f(-18.5, -3), f(-12, 9), f(0, 17), f(12, 9), f(18.5, -3), f(16, -14), f(7, -17)]);
    paint(heart, K.disc, { blots: 2, lit: 0.1, dark: 0.16 });
    ink(loop(heart), 1.5);
    for (const d of [-1, 1]) puddle(L, ...f(d * 5, -1), 3.4 * s, 5 * s, "#a47a56", 0.4, 5);
  } else for (const d of [-1, 1]) {
    const disc = smooth([f(d * 1.5, -8), f(d * 8, -14), f(d * 17, -11), f(d * 20, 0), f(d * 16, 10), f(d * 7, 13), f(d * 1, 6)]);
    paint(disc, K.disc, { blots: 2, lit: 0.12, dark: 0.2 });
    if (s > 0.7) for (let k = 0; k < 15; k++) {
      const a = (k / 15) * TAU;
      ink([f(d * 9.5 + Math.cos(a) * 7.4, Math.sin(a) * 8.4), f(d * 9.7 + Math.cos(a) * 9.6, Math.sin(a) * 11)], 0.75, { a: 0.55 });
    }
    ink(loop(disc), 1.2);
  }
  for (const d of [-1, 1]) {
    const [ax, ay] = f(d * 9, K.heart ? -3 : -1);
    const r = (K.heart ? 3.6 : 5.6) * s;
    if (eyes === "shut") {
      ink(quad([ax - r, ay], [ax, ay + r * 1.1], [ax + r, ay], 8), 2.1, { gap: 0 });
      for (const q of [-0.6, 0, 0.6]) ink([[ax + q * r, ay + r * (0.5 - Math.abs(q) * 0.2)], [ax + q * r * 1.3, ay + r * (1 - Math.abs(q) * 0.2)]], 0.9);
      continue;
    }
    I.fillStyle = "#000";
    trace(I, ring(ax, ay, r, r, 18));
    I.fill();
    C.fillStyle = K.iris;
    trace(C, ring(ax, ay, r, r, 18));
    C.fill();
    const [px, py] = [ax + look * r * 0.34, ay + r * 0.05];
    I.fillStyle = "#fff";
    I.beginPath();
    I.arc(px, py, r * (K.iris[1] < "4" ? 0.86 : 0.56), 0, TAU);
    I.fill();
    // a wet point of light
    I.fillStyle = "#000";
    I.beginPath();
    I.arc(px - r * 0.3, py - r * 0.32, r * 0.24, 0, TAU);
    I.fill();
    C.fillStyle = "#fff6df";
    C.beginPath();
    C.arc(px - r * 0.3, py - r * 0.32, r * 0.26, 0, TAU);
    C.fill();
    ink(loop(ring(ax, ay, r, r, 18)), 1.5, { gap: 0 });
    if (eyes !== "wide" && (eyes === "half" || K.brow || t)) {
      const deep = eyes === "half" ? 0.15 : -0.45;
      const lid = [[ax - r * 1.15, ay + r * (deep - (d < 0 ? 0.3 : -0.2))], [ax + r * 1.15, ay + r * (deep - (d < 0 ? -0.2 : 0.3))], [ax + r * 1.1, ay - r * 1.25], [ax - r * 1.1, ay - r * 1.25]];
      paint(lid, mix(K.disc, K.coat, 0.6), { blots: 0 });
      ink([lid[0], lid[1]], 2, { gap: 0 });
    }
  }
  const beak = K.heart ? [f(-1.8, 1), f(0, -1), f(1.8, 1), f(1.4, 7), f(0, 11)] : [f(-3, 1), f(0, -2), f(3, 1), f(2.4, 7), f(0, 12), f(-2.2, 7)];
  paint(beak, K.heart ? "#d8b79a" : "#5b5148", { blots: 0, lit: 0.5 });
  ink(loop(beak), 1.2);
}

// ---- letters ---------------------------------------------------------------------------------------

export const PAPERS = ["#d9c8a4", "#cdb58c", "#bdbcb4", "#cfae94", "#c6bd9c", "#e0d2b2"];
export const WAXES = ["#7a2f30", "#2f4568", "#3f5647", "#7a2f30", "#553f69"];

/** An envelope. (x, y) is its middle, `a` its turn. `back` shows the flap and its seal, otherwise the addressed side. */
export function envelope(L, x, y, w, h, a, { tone, wax, back = true, soft = 5 } = {}) {
  const { C, I, R } = L;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const at = (u, v) => [x + u * w * c - v * h * s, y + u * w * s + v * h * c];
  const base = tone ?? R.pick(PAPERS);
  const p = [at(-0.5, -0.5), at(0, -0.5 + R.r(-0.02, 0.02)), at(0.5, -0.5), at(0.5, 0.5), at(0, 0.5 + R.r(-0.02, 0.02)), at(-0.5, 0.5)];
  shadow(L, p, 0.55, soft, soft * 0.7, soft);
  wash(L, p, base, { blots: 5, warm: 0.9, lit: 0.16, dark: 0.2, pale: false, size: 0.6 });
  C.save();
  trace(C, p);
  C.clip();
  C.strokeStyle = "rgba(92,62,38,.28)";
  for (const wide of [h * 0.18, h * 0.08]) {
    C.lineWidth = wide;
    trace(C, p);
    C.stroke();
  }
  C.restore();
  const k = Math.min(1, 0.5 + w / 180);
  if (back) {
    const flap = [at(-0.5, -0.5), at(0.02, 0.14), at(0.5, -0.5)];
    C.fillStyle = "rgba(60,40,28,.16)";
    trace(C, [at(-0.5, -0.5), at(0.02, 0.24), at(0.5, -0.5)]);
    C.fill();
    pen(L, flap, 1.3 * k, { passes: 1, wob: 0.4 });
    pen(L, [at(-0.5, 0.5), at(-0.08, 0.04)], 0.9 * k, { passes: 1, a: 0.6 });
    pen(L, [at(0.5, 0.5), at(0.12, 0.04)], 0.9 * k, { passes: 1, a: 0.6 });
    const [sx, sy] = at(0.02, 0.12);
    const r = Math.min(w, h) * 0.17;
    const blob = Array.from({ length: 18 }, (_, i) => [sx + Math.cos((i / 18) * TAU) * r * R.r(0.88, 1.14), sy + Math.sin((i / 18) * TAU) * r * R.r(0.88, 1.12)]);
    wash(L, blob, wax ?? R.pick(WAXES), { blots: 1, lit: 0.5, dark: 0.5 });
    pen(L, loop(blob), 1.3 * k, { passes: 1, wob: 0.2 });
    pen(L, ring(sx, sy, r * 0.55, r * 0.55, 10), 0.9 * k, { passes: 1, a: 0.7, wob: 0.2 });
  } else {
    I.save();
    I.globalAlpha = 0.6;
    for (let q = 0; q < 3; q++) {
      let u = -0.28 + q * 0.05;
      while (u < 0.26 - q * 0.1) {
        const e = u + R.r(0.05, 0.13);
        pen(L, [at(u, -0.08 + q * 0.17), at((u + e) / 2, -0.12 + q * 0.17), at(e, -0.07 + q * 0.17)], 1.1 * k, { passes: 1, wob: 0.6 });
        u = e + 0.03;
      }
    }
    I.restore();
  }
  pen(L, loop(p), 1.5 * k, { wob: 0.5 });
  return at;
}

/** A rolled letter with a ribbon, seen from the side. */
export function scroll(L, x, y, w, r, a, tone = "#d9c8a4", tie = "#7a2f30") {
  const { C } = L;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const at = (u, v) => [x + u * c - v * s, y + u * s + v * c];
  const p = [at(-w / 2, -r), at(w / 2, -r), at(w / 2, r), at(-w / 2, r)];
  shadow(L, p, 0.5, 5, 3, 5);
  wash(L, p, tone, { blots: 4, warm: 0.9, lit: 0.1, dark: 0.15, pale: false });
  C.fillStyle = "rgba(48,30,24,.36)";
  trace(C, [at(-w / 2, r * 0.25), at(w / 2, r * 0.25), p[2], p[3]]);
  C.fill();
  pen(L, [p[0], p[1]], 1.4, { passes: 1, wob: 0.4 });
  pen(L, [p[3], p[2]], 1.6, { passes: 1, wob: 0.4 });
  const end = Array.from({ length: 15 }, (_, i) => at(w / 2 + Math.cos((i / 14) * TAU) * r * 0.45, Math.sin((i / 14) * TAU) * r));
  wash(L, end, mix(tone, "#5b3e2c", 0.35), { blots: 0 });
  pen(L, loop(end), 1.3, { passes: 1, wob: 0.2 });
  pen(L, Array.from({ length: 12 }, (_, i) => at(w / 2 + Math.cos(i * 0.8) * r * 0.045 * (11 - i), Math.sin(i * 0.8) * r * 0.09 * (11 - i))), 1, { passes: 1, wob: 0.1 });
  pen(L, [p[0], at(-w / 2 - r * 0.3, 0), p[3]], 1.3, { passes: 1, wob: 0.3 });
  const band = [at(-r * 0.4, -r * 1.06), at(r * 0.3, -r * 1.06), at(r * 0.3, r * 1.06), at(-r * 0.4, r * 1.06)];
  wash(L, band, tie, { blots: 0, lit: 0.4 });
  pen(L, loop(band), 1.1, { passes: 1, wob: 0.2 });
}

// ---- straw, feathers -------------------------------------------------------------------------------

const STRAW = ["#b8955a", "#8d7145", "#d3b577", "#a07f4c", "#6f5a3c", "#c9a763"];

/** A handful of straw lying along (x0, y) to (x1, y), sticking out as it likes. `drop` lets it hang over an edge. */
export function straw(L, x0, x1, y, n, long = 34, { drop = 0.3, high = 7, at = () => 0 } = {}) {
  const { C, R } = L;
  C.lineCap = "round";
  for (let k = 0; k < n; k++) {
    const x = R.r(x0, x1);
    const yy = y + at(x) - R.r(0, high);
    const hang = R() < drop;
    const a = hang ? R.r(0.5, 2.6) : R.r(-0.45, 0.45) + (R() < 0.5 ? Math.PI : 0);
    const l = long * R.r(0.45, 1.2);
    const end = [x + Math.cos(a) * l, yy + Math.sin(a) * l * (hang ? 0.8 : 1)];
    const mid = [(x + end[0]) / 2 + R.r(-2, 2), (yy + end[1]) / 2 - R.r(0, 5)];
    const line = quad([x, yy], mid, end, 6);
    C.strokeStyle = "rgba(16,12,18,.35)";
    C.lineWidth = 2.4;
    C.beginPath();
    line.forEach(([u, v], i) => (i ? C.lineTo(u + 0.8, v + 1.6) : C.moveTo(u + 0.8, v + 1.6)));
    C.stroke();
    C.strokeStyle = R.pick(STRAW);
    C.lineWidth = R.r(1, 2);
    C.beginPath();
    line.forEach(([u, v], i) => (i ? C.lineTo(u, v) : C.moveTo(u, v)));
    C.stroke();
    if (R() < 0.15) pen(L, line.map(([u, v]) => [u, v + 1.4]), 0.8, { passes: 1, a: 0.6, wob: 0.3 });
  }
}

export function feather(L, x, y, long, a, tone = "#cfc3b0") {
  const { C, R } = L;
  const [c, s] = [Math.cos(a), Math.sin(a)];
  const at = (u, v) => [x + (u * c - v * s) * long, y + (u * s + v * c) * long];
  const bow = 0.08;
  const spine = quad(at(0, 0), at(0.5, -bow * 2), at(1, 0), 10);
  const vane = smooth([at(0.18, -0.02), at(0.42, -0.2), at(0.78, -0.17), at(1, 0), at(0.82, 0.07), at(0.45, 0.08)]);
  shadow(L, vane, 0.45, 3, 2, 4);
  wash(L, vane, tone, { blots: 2, lit: 0.1, dark: 0.2, pale: false });
  C.save();
  trace(C, vane);
  C.clip();
  C.strokeStyle = "rgba(70,52,44,.45)";
  C.lineWidth = long * 0.06;
  for (const u of [0.4, 0.58, 0.76]) {
    C.beginPath();
    C.moveTo(...at(u - 0.04, -0.3));
    C.lineTo(...at(u + 0.03, 0.2));
    C.stroke();
  }
  C.restore();
  pen(L, loop(vane), 1.1, { passes: 1, wob: 0.3 });
  pen(L, spine, 1.2, { passes: 1, wob: 0.2 });
  for (let k = 0; k < 5; k++) pen(L, [at(0.3 + k * 0.13, -0.05), at(0.38 + k * 0.13 + R.r(0, 0.03), -0.14)], 0.7, { passes: 1, a: 0.5 });
}

export { bounds, hatch };
