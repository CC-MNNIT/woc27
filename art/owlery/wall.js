// The far wall of the owlery: the night outside, the round stone wall with its tall openings, and the holes where the owls live.

import { pine } from "../castle/buildings.js";
import { canvas, hatch, layer, mix, pen, puddle, quad, rgba, rng, stones, TAU, trace, wash } from "../castle/tools.js";
import { paintLayer } from "../castle/watercolour.js";
import { cut, loop, shadow, stone, STONES } from "../climb/tools.js";
import { envelope, feather, owl, scroll, straw } from "./owls.js";
import { even, opening } from "./space.js";

// ---- the night outside -----------------------------------------------------------------------------

/** `box` is what the picture covers. `moon` is [x, y, r]. `hills` is the height of the horizon. */
export function paintNight(scale, { box, moon, hills }) {
  const [bx, by, w, h] = box;
  const air = layer(Math.max(1, scale), 901, [w, h]);
  const { C, R } = air;
  C.translate(-bx, -by);
  const g = C.createLinearGradient(0, by, 0, hills);
  for (const [t, col] of [[0, "#1b2549"], [0.4, "#2c4270"], [0.72, "#4b6690"], [0.92, "#8593aa"], [1, "#a79fae"]]) g.addColorStop(t, col);
  C.fillStyle = g;
  C.fillRect(...box);
  for (let k = 0; k < (w * h) / 9000; k++) {
    const y = R.r(by, hills + 20);
    const high = (y - by) / (hills - by);
    puddle(air, R.r(bx, bx + w), y, R.r(60, 190), R.r(10, 38), high < 0.45 ? R.pick(["#131c3a", "#3a5688", "#22335f"]) : R.pick(["#3a5480", "#8a93aa", "#6d7ea0", "#a596a6"]), R.r(0.22, 0.5));
  }
  const back = paintLayer(air, scale, { edge: 0.7, loose: 2.4 }, { grain: 0.55 });
  const out = canvas(w * scale, h * scale);
  const o = out.getContext("2d");
  o.drawImage(back, 0, 0);
  o.scale(scale, scale);
  o.translate(-bx, -by);
  const S = rng(77);
  o.fillStyle = "#f3ead6";
  for (let k = 0; k < (w * h) / 5200; k++) {
    const y = by + (hills - by) * Math.pow(S(), 1.5) * 0.85;
    o.globalAlpha = S.r(0.4, 1);
    o.beginPath();
    o.arc(S.r(bx, bx + w), y, S.r(0.7, 2.2), 0, TAU);
    o.fill();
  }
  o.globalAlpha = 1;
  const [mx, my, mr] = moon;
  for (const [r, a] of [[mr * 5.2, 0.34], [mr * 2.4, 0.4]]) {
    const halo = o.createRadialGradient(mx, my, mr * 0.8, mx, my, r);
    halo.addColorStop(0, `rgba(214,214,214,${a})`);
    halo.addColorStop(0.4, `rgba(190,198,214,${a * 0.4})`);
    halo.addColorStop(1, "rgba(190,198,214,0)");
    o.fillStyle = halo;
    o.fillRect(mx - r, my - r, r * 2, r * 2);
  }
  // the moon is bare paper
  o.fillStyle = "#f0e8d5";
  trace(o, Array.from({ length: 70 }, (_, k) => [mx + Math.cos((k / 70) * TAU) * (mr + S.r(-0.8, 0.8)), my + Math.sin((k / 70) * TAU) * (mr + S.r(-0.8, 0.8))]));
  o.fill();
  o.save();
  o.clip();
  o.filter = `blur(${mr * 0.05 * scale}px)`;
  o.fillStyle = "rgba(146,146,166,.17)";
  for (const [x, y, r] of [[-0.42, -0.34, 0.34], [-0.2, -0.05, 0.3], [-0.5, 0.12, 0.24], [0.1, -0.42, 0.24], [0.36, -0.12, 0.2], [0.02, 0.3, 0.2], [-0.24, 0.52, 0.16]]) {
    for (let k = 0; k < 5; k++) {
      o.beginPath();
      o.ellipse(mx + (x + S.r(-0.1, 0.1)) * mr, my + (y + S.r(-0.1, 0.1)) * mr, r * mr * S.r(0.6, 1.15), r * mr * S.r(0.4, 0.8), S() * 3, 0, TAU);
      o.fill();
    }
  }
  o.filter = "none";
  o.restore();
  // a thin cloud in front of it
  const near = layer(Math.max(1, scale), 911, [w, h]);
  near.C.translate(-bx, -by);
  near.I.translate(-bx, -by);
  const N = near.R;
  for (let k = 0; k < 7; k++) puddle(near, mx + N.r(-150, 150), my + mr * N.r(0.35, 0.9), N.r(50, 120), N.r(4, 9), N.pick(["#5a6d92", "#8b93aa", "#46598a"]), 0.5);
  // far ridges, each darker than the one behind it
  [["#5d6f92", 0, 46, 0.006], ["#3d4f76", 34, 34, 0.009], ["#263556", 74, 22, 0.013]].forEach(([col, down, tall, f], i) => {
    const ridge = [];
    const ph = 2.1 + i * 1.7;
    for (let x = bx - 20; x <= bx + w + 20; x += 14) ridge.push([x, hills - 30 + down - tall * (Math.sin(x * f + ph) + 0.6 * Math.sin(x * f * 2.3 + ph * 3) + 0.25 * Math.sin(x * f * 6.1)) + N.r(-2, 2)]);
    wash(near, [...ridge, [bx + w + 20, by + h + 10], [bx - 20, by + h + 10]], col, { blots: 10, lit: 0.06, dark: 0.1, size: 0.3 });
    pen(near, ridge, 1.3, { passes: 1, a: 0.5 + i * 0.2 });
    if (i === 2) for (let k = 0; k < w / 9; k++) {
      const q = N.pick(ridge);
      pine(near, q[0] + N.r(-7, 7), q[1] + N.r(4, 40), N.r(26, 58), "#17233e");
    }
  });
  o.drawImage(paintLayer(near, scale, { edge: 1, loose: 0.8 }, { grain: 0.55 }), bx, by, w, h);
  return out;
}

// ---- the wall ----------------------------------------------------------------------------------------

/** One stone of the round wall. */
function block(L, S, x0, x1, y0, y1, tone, o = {}) {
  const { C, R } = L;
  const top = S.course(x0, x1, y0);
  const foot = S.course(x0, x1, y1);
  const n = [R.r(-2, 2), R.r(-2, 2)];
  top[0] = [top[0][0] + n[0], top[0][1] + n[1]];
  const p = [...top, ...foot.slice().reverse()];
  wash(L, p, tone, { blots: 5, lit: 0.12, dark: 0.2, warm: 0.42, ...o });
  // the upper edge catches light, the lower one is in its own shadow, and the corners are worn
  C.fillStyle = "rgba(226,218,212,.15)";
  trace(C, [...top, ...top.map(([x, y]) => [x, y + 5]).reverse()]);
  C.fill();
  C.fillStyle = "rgba(10,9,18,.36)";
  trace(C, [...foot, ...foot.map(([x, y]) => [x, y - 6]).reverse()]);
  C.fill();
  pen(L, loop(p), 1.7, { gap: 0.07, wob: 0.9 });
  if (x1 - x0 > 50 && !o.plain) {
    stones(L, x0 + 10, top[0][1] + 14, x1 - 20, foot[0][1] - 14, Math.round((x1 - x0) / 40), 0.45);
    if (R() < 0.3) hatch(L, p, 0.7, 6, 0.3);
    if (R() < 0.16) {
      // a crack
      const x = R.r(x0 + 20, x1 - 20);
      const y = S.bend(x, y0);
      pen(L, [[x, y], [x + R.r(-6, 6), y + 14], [x + R.r(-9, 9), y + 26], [x + R.r(-14, 14), y + R.r(34, 50)]], 1.2, { passes: 1 });
    }
  }
}

/** Courses of stone between two heights. `calm` is a box where the stones are quieter, because text lies on it. */
export function courses(L, S, { x0, x1, y0, y1, calm }) {
  const { R, C } = L;
  C.fillStyle = "#232232";
  trace(C, [...S.course(x0, x1, y0), ...S.course(x0, x1, y1).reverse()]);
  C.fill();
  const sizes = [62, 76, 66, 84, 70, 58, 80, 72];
  let y = y0;
  for (let i = 0; y < y1 - 4; i++) {
    const h = Math.min(sizes[i % sizes.length], y1 - y);
    let x = x0 - R.r(0, 90);
    while (x < x1) {
      // stones look narrower where the wall turns away
      const w = R.r(84, 190) * (0.45 + 0.55 * Math.cos(S.turn(x)));
      const quiet = calm && x + w > calm[0] && x < calm[2] && y + h > calm[1] && y < calm[3];
      const tone = mix(R.pick(STONES), R.pick(["#5a6284", "#70768e", "#85766f", "#6f7a72"]), R.r(0.1, quiet ? 0.4 : 0.75));
      block(L, S, x, x + w, y, y + h, quiet ? mix(tone, "#6b6a7e", 0.6) : tone, { plain: quiet });
      x += w;
    }
    y += h;
  }
  // damp that has run down, and moss where it stays
  for (let k = 0; k < (x1 - x0) / 46; k++) {
    const x = R.r(x0, x1);
    const y = R.r(y0, y1 - 120);
    if (calm && x > calm[0] - 40 && x < calm[2] && y > calm[1] - 60) continue;
    puddle(L, x, y + 60, R.r(8, 26), R.r(40, 120), R.pick(["#1a1c30", "#2b3340", "#33293a"]), R.r(0.12, 0.3), 6);
  }
}

/** The same outline, `by` further out. Its feet stay on the ground. */
function grown(pts, by) {
  return pts.map(([x, y], i) => {
    const [a, b] = [pts[Math.max(0, i - 1)], pts[Math.min(pts.length - 1, i + 1)]];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [x + ((b[1] - a[1]) / d) * by, y - ((b[0] - a[0]) / d) * by];
  });
}

/** Ivy along a line, thicker where it starts. */
export function ivy(L, line, { n = 60, size = 10, spread = 16, fall = 0 } = {}) {
  const { C, R } = L;
  const at = (t) => {
    const k = Math.min(line.length - 1.001, t * (line.length - 1));
    const [a, b] = [line[Math.floor(k)], line[Math.floor(k) + 1]];
    return [a[0] + (b[0] - a[0]) * (k % 1), a[1] + (b[1] - a[1]) * (k % 1)];
  };
  pen(L, line, 2.2, { wob: 1.2 });
  const leaf = (x, y, s, a, col) => {
    const [c, q] = [Math.cos(a), Math.sin(a)];
    const p = [[0, 0], [0.55, -0.5], [0.5, -0.12], [1, 0.12], [0.5, 0.42], [0.1, 1.1], [-0.4, 0.45], [-0.95, 0.2], [-0.5, -0.1], [-0.5, -0.5]].map(([u, v]) => [x + (u * c - v * q) * s, y + (u * q + v * c) * s]);
    L.I.fillStyle = "#000";
    trace(L.I, p);
    L.I.fill();
    C.fillStyle = col;
    trace(C, p);
    C.fill();
    pen(L, loop(p), 0.95, { passes: 1, wob: 0.2, a: 0.85 });
    pen(L, [p[0], p[5]], 0.7, { passes: 1, wob: 0.1, a: 0.5 });
  };
  for (let k = 0; k < n; k++) {
    const t = Math.pow(R(), 0.8);
    const [x, y] = at(t);
    const w = spread * (1 - t * 0.6);
    const s = size * R.r(0.55, 1.15) * (1 - t * 0.35);
    leaf(x + R.gauss() * w, y + R.gauss() * w * 0.6 + R() * fall, s, R.r(-0.7, 0.7), mix(R.pick(["#5d7259", "#7a8a62", "#46594c", "#3a4c4c", "#6b7a52"]), "#1b2434", R.r(0, 0.45)));
  }
}

/** A tall opening through the thick wall. The hole itself is cut out, so the night lies behind it. */
export function arch(L, S, { x, foot, w, h, thick = 0.87, tone = "#9b939c", ring = 58, sill = true }) {
  const { C, R } = L;
  const near = opening(S, x, foot, w, h);
  const far = S.deeper(near, thick);
  const outer = grown(near, ring);
  shadow(L, outer, 0.5, 16, 0, 5);
  // dressed stones all round, long and short in turn at the sides, and a key at the top
  const joints = [];
  const top = near.reduce((m, p, i) => (p[1] < near[m][1] ? i : m), 0);
  for (let i = 0; i < near.length - 1; ) {
    joints.push(i);
    i += i < 6 || i >= near.length - 8 ? 1 : 3;
  }
  joints.push(near.length - 1);
  for (let k = 0; k < joints.length - 1; k++) {
    const [i, j] = [joints[k], joints[k + 1]];
    const low = i < 6 || j > near.length - 7;
    const wide = ring * (low ? (k % 2 ? 0.92 : 1.5) : R.r(0.95, 1.08)) + (i <= top && j > top ? 14 : 0);
    const o = grown(near, wide);
    const q = [...o.slice(i, j + 1), ...near.slice(i, j + 1).reverse()];
    const base = mix(tone, R.pick(STONES), R.r(0.1, 0.65));
    wash(L, q, base, { blots: 4, lit: 0.16, dark: 0.2, warm: 0.5 });
    C.fillStyle = "rgba(230,222,214,.14)";
    trace(C, [...near.slice(i, j + 1), ...grown(near, 6).slice(i, j + 1).reverse()]);
    C.fill();
    pen(L, loop(q), 1.7, { gap: 0.05, wob: 0.7 });
    if (R() < 0.45) hatch(L, q, 0.5, 6, 0.3);
    const [cx, cy] = [(q[0][0] + near[j][0]) / 2, (q[0][1] + near[j][1]) / 2];
    if (R() < 0.6) stones(L, cx - 10, cy - 8, cx + 6, cy + 6, 1, 0.45);
  }
  // the thickness of the wall: a side, the underside of the arch, and the sill
  wash(L, near, "#8b8894", { blots: 14, lit: 0.05, dark: 0.1, warm: 0.3, size: 0.4 });
  const m = near.length;
  const shade = (from, to, col, al) => {
    C.fillStyle = rgba(col, al);
    trace(C, [...near.slice(from, to + 1), ...far.slice(from, to + 1).reverse()]);
    C.fill();
  };
  shade(6, m - 7, "#1c1a2c", 0.42);
  shade(m - 8, m - 1, "#d6d3dc", 0.16);
  for (let k = 3; k < m - 2; k += 3) pen(L, [near[k], far[k]], 1.2, { passes: 1, a: 0.75, wob: 0.4 });
  if (sill) {
    const s = [near[0], near[m - 1], far[m - 1], far[0]];
    wash(L, s, "#a9a8b4", { blots: 5, lit: 0.1, dark: 0.1 });
    pen(L, loop(s), 1.6);
  }
  C.save();
  trace(C, near);
  C.clip();
  L.I.save();
  trace(L.I, near);
  L.I.clip();
  cut(L, far);
  pen(L, loop(far), 2);
  C.restore();
  L.I.restore();
  pen(L, near, 2.3, { wob: 0.7 });
  if (sill) {
    const [l, r] = [near[0], near[m - 1]];
    stone(L, [[l[0] - 26, l[1] - 3], [r[0] + 26, r[1] - 3], [r[0] + 22, r[1] + 24], [l[0] - 22, l[1] + 24]], "#a8a1a8", { plain: true });
  }
  return { near, far };
}

/** A hole where an owl lives, or where letters wait. (x, y) is the middle of its foot; `what` paints into it. */
export function hole(L, S, x, y0, w, h, what, { perch = true, nest = 1, mess = true } = {}) {
  const { C, I, R } = L;
  const y = S.bend(x, y0);
  const flat = { ...S, bend: (_, v) => v }; // too small to bend
  const near = opening(flat, x, y, w, h, 18);
  const outer = opening(flat, x, y, w + 34, h + 18, 18);
  shadow(L, outer, 0.4, 9, 0, 4);
  const n = 11;
  const a = even(near, n);
  const b = even(outer, n);
  for (let k = 0; k < n; k++) {
    const q = [b[k], b[k + 1], a[k + 1], a[k]].map(([u, v]) => [u + R.r(-1.5, 1.5), v + R.r(-1.5, 1.5)]);
    wash(L, q, mix("#988f97", R.pick(STONES), R.r(0.1, 0.8)), { blots: 3, lit: 0.14, dark: 0.22, warm: 0.5 });
    pen(L, loop(q), 1.4, { passes: 1, wob: 0.5 });
  }
  I.fillStyle = "#000";
  trace(I, near);
  I.fill();
  C.save();
  trace(C, near);
  C.clip();
  C.fillStyle = "#17131d";
  C.fillRect(x - w, y - h - 20, w * 2, h + 40);
  const g = C.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, "rgba(4,4,10,.8)");
  g.addColorStop(0.7, "rgba(52,40,42,.35)");
  g.addColorStop(1, "rgba(120,92,66,.5)");
  C.fillStyle = g;
  C.fillRect(x - w, y - h - 20, w * 2, h + 40);
  // the side that can be seen: the one away from the middle of the room
  const d = x > S.ex ? 1 : -1;
  const side = [[x + (d * w) / 2, y], [x + (d * w) / 2, y - h * 0.9], [x + d * w * 0.34, y - h * 0.84], [x + d * w * 0.34, y - 5]];
  C.fillStyle = "rgba(120,112,124,.62)";
  trace(C, side);
  C.fill();
  C.restore();
  pen(L, [side[2], side[3]], 1.2, { passes: 1 });
  pen(L, near, 2, { wob: 0.6 });
  const sill = [[x - w / 2 - 20, y - 2], [x + w / 2 + 20, y - 2 + R.r(-1, 1)], [x + w / 2 + 17, y + 15], [x - w / 2 - 17, y + 15]];
  if (mess) for (let k = 0; k < 4; k++) puddle(L, x + R.r(-w * 0.4, w * 0.4), y + R.r(28, 62), R.r(2.5, 6), R.r(16, 40), "#d8d2c8", R.r(0.14, 0.4), 6);
  if (nest) straw(L, x - w * 0.42, x + w * 0.42, y - 4, Math.round(w * 0.32 * nest), w * 0.3, { drop: 0.05, high: 9 });
  shadow(L, sill, 0.5, 5, 0, 8);
  stone(L, sill, "#a19aa2", { plain: true });
  if (perch) {
    // a short pole to land on
    const px = x + R.r(-6, 6);
    const pole = [[px - 7, y + 19], [px + 7, y + 18], [px + 9, y + 34], [px - 9, y + 35]];
    shadow(L, pole, 0.6, 5, 6, 12);
    wash(L, pole, "#77583f", { blots: 2, warm: 0.8 });
    const end = Array.from({ length: 14 }, (_, k) => [px + Math.cos((k / 14) * TAU) * 9.5, y + 35 + Math.sin((k / 14) * TAU) * 9]);
    wash(L, end, "#a88159", { blots: 1, warm: 0.8 });
    pen(L, loop(end), 1.4, { passes: 1, wob: 0.3 });
    pen(L, Array.from({ length: 9 }, (_, k) => [px + Math.cos((k / 8) * TAU) * 4.6, y + 35 + Math.sin((k / 8) * TAU) * 4.4]), 0.8, { passes: 1, a: 0.6 });
    pen(L, [pole[0], pole[3]], 1.3, { passes: 1 });
    pen(L, [pole[1], pole[2]], 1.3, { passes: 1 });
  }
  what?.(x, y, w, h);
  if (nest) straw(L, x - w * 0.46, x + w * 0.46, y + 2, Math.round(w * 0.2 * nest), w * 0.26, { drop: 0.35, high: 6 });
}

/** Two eyes in the dark of a hole. */
export function eyes(L, x, y, s, look = 0) {
  const { C, I } = L;
  for (const d of [-1, 1]) {
    C.fillStyle = "#e9b445";
    C.beginPath();
    C.arc(x + d * 9 * s, y, 5.4 * s, 0, TAU);
    C.fill();
    I.fillStyle = "#fff";
    I.beginPath();
    I.arc(x + d * 9 * s + look * 1.6 * s, y, 3 * s, 0, TAU);
    I.fill();
    C.fillStyle = "#fff6df";
    I.fillStyle = "#000";
    for (const c of [C, I]) {
      c.beginPath();
      c.arc(x + d * 9 * s - 1.6 * s, y - 1.8 * s, 1.2 * s, 0, TAU);
      c.fill();
    }
    C.fillStyle = "#2c211f";
    C.beginPath();
    C.ellipse(x + d * 9 * s, y - 5.6 * s, 7 * s, 3 * s, d * 0.28, 0, TAU);
    C.fill();
  }
}

export { envelope, feather, owl, quad, scroll, straw };
