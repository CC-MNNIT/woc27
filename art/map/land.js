// The land itself, drawn the way old maps do it: hills as little mounds with hachures, water as lines that follow the shore.

import { arc, bounds, canvas, densify, group, hatch, mix, pen, puddle, quad, rgba, stones, TAU, trace, wash } from "../castle/tools.js";
import { chimney, crenels, gable, lancet, pine, rock, tower, wall, win } from "../castle/buildings.js";

const NEAR = "#5a5f78";
const MID = "#6b7189";
const FAR = "#7d86a0";
const SLATE = "#3a5273";
const PLUM = "#55466c";
const OX = "#7d3f3b";
const ROCK = "#7a6a5e";
const PINE = "#33424a";
const WOOD = "#7a5a44";

/** A soft tint with no outline, straight onto the paper. */
export const tint = (L, x, y, rx, ry, col, a) => puddle(L, x, y, rx, ry, col, a, 12);

// ---- water ------------------------------------------------------------------------------------

/** A stream: two banks that widen downhill, with a few lines of current. */
export function river(L, line, from, to) {
  const { C, I } = L;
  const pts = line.filter((_, i) => i % 6 === 0);
  const half = (i) => (from + ((to - from) * i) / pts.length) / 2;
  const bank = (side) => pts.map(([x, y, turn], i) => [x - Math.sin(turn) * side * half(i), y + Math.cos(turn) * side * half(i)]);
  const [l, r] = [bank(-1), bank(1)];
  I.fillStyle = "#000";
  trace(I, [...l, ...r.slice().reverse()]);
  I.fill();
  C.fillStyle = rgba("#5d7a99", 0.62);
  trace(C, [...l, ...r.slice().reverse()]);
  C.fill();
  pen(L, l, 1.5, { passes: 1, wob: 0.6 });
  pen(L, r, 2, { passes: 1, wob: 0.6 });
  for (let i = 4; i < pts.length - 6; i += 5) pen(L, pts.slice(i, i + 4), 1, { passes: 1, a: 0.6, wob: 0.8 });
}

/** A small hump of stone where the road crosses the stream. */
export function crossing(L, x, y, w, h) {
  const arch = [...quad([x - w / 2, y - h * 0.2], [x, y - h * 0.75], [x + w / 2, y - h * 0.2]), ...quad([x + w / 2, y + h * 0.8], [x, y + h * 0.25], [x - w / 2, y + h * 0.8])];
  wash(L, arch, "#b7a68a", { blots: 3, lit: 0.1, dark: 0.15 });
  stones(L, x - w / 2 + 3, y - h * 0.2, x + w / 2 - 8, y + h * 0.4, 10, 0.5);
  pen(L, arch.slice(0, 13), 2.2);
  pen(L, arch.slice(13), 2.4);
}

/** Ploughed land: a patch of furrows inside a hedge. */
export function field(L, pts, ang) {
  const { C, I, R } = L;
  C.fillStyle = rgba(R.pick(["#a58a5a", "#93855c", "#b0986a"]), 0.34);
  trace(C, pts);
  C.fill();
  const [x0, y0, x1, y1] = bounds(pts);
  I.save();
  trace(I, pts);
  I.clip();
  const r = Math.hypot(x1 - x0, y1 - y0) / 2;
  const [cx, cy, u, v] = [(x0 + x1) / 2, (y0 + y1) / 2, Math.cos(ang), Math.sin(ang)];
  for (let k = -r; k < r; k += 6.5) pen(L, [[cx - v * k - u * r, cy + u * k - v * r], [cx - v * k + u * r, cy + u * k + v * r]], 1, { passes: 1, a: 0.5, gap: 0.12, wob: 0.6 });
  I.restore();
  pen(L, [...pts, pts[0]], 1.5, { passes: 1, a: 0.8 });
}

/** `shapes` are closed outlines; an island is a second outline inside the first. */
export function water(L, shapes, { reach = 70, lines = 5, gap = 9 } = {}) {
  const { C, I, R } = L;
  const path = new Path2D();
  const rough = shapes.map((shape) => densify([...shape, shape[0]], 14).map(([x, y]) => [x + R.r(-2.4, 2.4), y + R.r(-2.4, 2.4)]));
  for (const pts of rough) {
    pts.forEach((p, i) => (i ? path.lineTo(...p) : path.moveTo(...p)));
    path.closePath();
  }
  C.save();
  C.clip(path, "evenodd");
  C.fillStyle = rgba("#6d87a3", 0.2);
  C.fill(path, "evenodd");
  // colour gathers along the shore and thins out towards the middle
  for (let k = 7; k > 0; k--) {
    C.strokeStyle = rgba(k < 3 ? SLATE : "#4f6c8e", 0.11);
    C.lineWidth = (reach * 2 * k) / 7;
    C.stroke(path);
  }
  C.restore();
  I.save();
  I.clip(path, "evenodd");
  for (let k = lines; k > 0; k--) {
    const far = 2 * gap * (k + k * k * 0.12);
    I.strokeStyle = `rgba(255,255,255,1)`;
    const white = Math.round(200 * (1 - (k - 1) / (lines + 0.6)));
    I.strokeStyle = `rgb(${white},${white},${white})`;
    I.lineWidth = far + 2.1;
    I.stroke(path);
    I.strokeStyle = "#000";
    I.lineWidth = far - 0.3;
    I.stroke(path);
  }
  I.restore();
  for (const pts of rough) pen(L, pts, 2.6, { wob: 0.5, gap: 0.01 });
}

export function ripples(L, x, y, n, s = 1) {
  const { R } = L;
  for (let i = 0; i < n; i++) {
    const a = x + R.r(-70, 70) * s;
    const b = y + R.r(-26, 26) * s;
    const w = R.r(12, 34) * s;
    pen(L, [[a, b], [a + w * 0.3, b - 2], [a + w * 0.6, b + 1.5], [a + w, b]], 1.1, { passes: 1, a: 0.6, wob: 0.4 });
  }
}

// ---- hills and mountains ----------------------------------------------------------------------

/** A run of hills: a broken crest with hachures falling away from it, thick on the side away from the light. */
export function hill(L, x, y, w, h, col = "#9a835f") {
  const { C, I, R } = L;
  const n = Math.max(14, Math.round(w / 6));
  const [a, b, c] = [R() * 6, R() * 6, R.r(0.35, 0.5)];
  const crest = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const swell = Math.pow(Math.sin(Math.PI * Math.pow(t, c > 0.42 ? 0.85 : 1.15)), 0.8);
    return [x - w / 2 + w * t, y - h * swell * (0.78 + 0.2 * Math.sin(t * 9 + a) + 0.09 * Math.sin(t * 21 + b)) + t * 3];
  });
  const foot = arc(x - w / 2, x + w / 2, y + 2, -h * 0.12).reverse();
  I.fillStyle = "#000";
  trace(I, [...crest, ...foot]);
  I.fill();
  C.save();
  trace(C, [...crest, ...foot]);
  C.clip();
  const g = C.createLinearGradient(0, y - h, 0, y + 4);
  g.addColorStop(0, rgba("#cdb88f", 0.9));
  g.addColorStop(1, rgba("#d9c8a2", 0));
  C.fillStyle = g;
  C.fillRect(x - w, y - h * 1.3, w * 2, h * 1.7);
  C.restore();
  for (let i = 1; i < n; i++) {
    const [px, py] = crest[i];
    const slope = (crest[i + 1][1] - crest[i - 1][1]) / (crest[i + 1][0] - crest[i - 1][0]);
    const shade = Math.min(1, Math.max(0, slope * 1.3 + 0.42));
    const tall = y - py;
    if (shade > 0.35) {
      C.fillStyle = rgba(mix(col, "#5a5560", 0.3), 0.3 * shade);
      trace(C, [[px - 5, py], [px + 6, py + 2], [px + 10 + tall * 0.35 * slope, py + tall * 0.8], [px - 4 + tall * 0.2 * slope, py + tall * 0.7]]);
      C.fill();
    }
    for (let k = 0; k < 1 + shade * 3.4; k++) {
      if (shade < 0.3 && R() < 0.45) continue;
      const sx = px + R.r(-4, 4);
      const down = k * R.r(0.14, 0.24) * tall;
      const len = tall * R.r(0.2, 0.34) + 3;
      const drift = (slope * 0.5 + 0.12) * 0.55;
      const sy = py + 2 + down;
      if (sy + len > y + 4) continue;
      pen(L, quad([sx + down * drift, sy], [sx + (down + len * 0.5) * drift - 1, sy + len * 0.5], [sx + (down + len) * drift, sy + len], 3), 0.9 + shade * 0.6, { passes: 1, a: 0.5 + shade * 0.4, wob: 0.25, gap: 0 });
    }
  }
  pen(L, crest, 1.9, { wob: 0.5, gap: 0.05 });
}

/** A rocky peak: one broken edge down the middle, light on the left, strokes on the right. */
export function peak(L, x, y, w, h) {
  const { C, I, R } = L;
  const side = (from, to, n) =>
    Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n;
      return [from[0] + (to[0] - from[0]) * t + (i && i < n ? R.r(-w, w) * 0.03 : 0), from[1] + (to[1] - from[1]) * (t + Math.sin(t * Math.PI) * 0.06) + (i && i < n ? R.r(-h, h) * 0.05 : 0)];
    });
  const tip = [x + R.r(-0.06, 0.06) * w, y - h];
  const l = side([x - w / 2, y], tip, 7);
  const r = side(tip, [x + w / 2, y], 7).slice(1);
  const shape = [...l, ...r];
  I.fillStyle = "#000";
  trace(I, shape);
  I.fill();
  const g = C.createLinearGradient(0, y - h, 0, y);
  g.addColorStop(0, "rgba(205,200,196,1)");
  g.addColorStop(1, "rgba(224,206,172,.0)");
  C.fillStyle = g;
  trace(C, shape);
  C.fill();
  const spine = [tip];
  for (let k = 1; k <= 6; k++) spine.push([tip[0] + w * 0.035 * k * R.r(-0.5, 1.4), tip[1] + (h * 0.86 * k) / 6]);
  const s = C.createLinearGradient(0, y - h, 0, y);
  s.addColorStop(0, rgba("#4d5f80", 0.85));
  s.addColorStop(0.6, rgba("#66789a", 0.5));
  s.addColorStop(1, rgba("#8a93a4", 0));
  C.fillStyle = s;
  trace(C, [...spine, ...r.slice().reverse()]);
  C.fill();
  I.save();
  trace(I, [...spine, ...r.slice().reverse()]);
  I.clip();
  for (let v = y - h; v < y - h * 0.08; v += R.r(5, 8.5)) {
    const t = (v - (y - h)) / h;
    const a = tip[0] + w * 0.12 * t;
    pen(L, [[a + w * 0.4 * t, v - h * 0.02], [a + w * 0.2 * t, v + h * 0.05], [a, v + h * 0.13]], 1.2, { passes: 1, a: 0.85 - t * 0.45, wob: 0.5, gap: 0.08 });
  }
  I.restore();
  for (let k = 0; k < 4; k++) {
    const q = l[2 + (k % 4)];
    pen(L, [[q[0] + w * 0.03, q[1] + 3], [q[0] + w * R.r(0.05, 0.09), q[1] + h * R.r(0.1, 0.2)]], 1, { passes: 1, a: 0.6 });
  }
  pen(L, spine, 1.4, { passes: 1, a: 0.85 });
  pen(L, l, 1.9);
  pen(L, r, 2.5);
}

// ---- growing things ---------------------------------------------------------------------------

export function wood(L, spots, h = 46) {
  const { C, R } = L;
  for (const [x, y] of spots.sort((a, b) => a[1] - b[1])) {
    C.fillStyle = "rgba(70,72,66,.16)";
    C.beginPath();
    C.ellipse(x + 7, y + 2, h * 0.3, h * 0.07, 0, 0, TAU);
    C.fill();
    pine(L, x, y, h * R.r(0.75, 1.2), PINE);
  }
}

/** A round tree: a scribbled crown on a short trunk. */
export function tree(L, x, y, r, col = "#6f7a50") {
  const { R } = L;
  const crown = Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * TAU;
    const k = r * R.r(0.86, 1.14);
    return [x + Math.cos(a) * k, y - r * 1.5 + Math.sin(a) * k * 0.9];
  });
  pen(L, [[x - r * 0.12, y], [x - r * 0.08, y - r]], 1.6, { passes: 1 });
  pen(L, [[x + r * 0.14, y], [x + r * 0.08, y - r]], 1.6, { passes: 1 });
  wash(L, crown, col, { blots: 4, lit: 0.3, dark: 0.45, warm: 0.5 });
  crown.forEach(([a, b], i) => {
    const [c, d] = crown[(i + 1) % 16];
    pen(L, quad([a, b], [(a + c) / 2 + (((a + c) / 2 - x) / r) * r * 0.3, (b + d) / 2 + ((b + d) / 2 - (y - r * 1.5)) * 0.3], [c, d], 4), 1.5, { passes: 1, wob: 0.3 });
  });
  for (let k = 0; k < r / 3; k++) {
    const a = R.r(-0.7, 1.2);
    const q = r * R.r(0.2, 0.8);
    const [px, py] = [x + Math.cos(a) * q, y - r * 1.5 + Math.sin(a) * q];
    pen(L, quad([px - 4, py], [px, py + 4], [px + 4, py - 1], 3), 1.1, { passes: 1, a: 0.8, wob: 0.2 });
  }
}

export function tuft(L, x, y, s = 1) {
  const { R } = L;
  for (let k = -1; k <= 1; k++) pen(L, quad([x + k * 3 * s, y], [x + k * 3.5 * s, y - 5 * s], [x + k * 6 * s + R.r(-1, 1), y - R.r(7, 11) * s], 3), 1.1, { passes: 1, a: 0.75, wob: 0.2 });
}

// ---- the road ---------------------------------------------------------------------------------

export function road(L, line, width, skip = () => false) {
  const { C, I, R } = L;
  const pts = line.filter((_, i) => i % 5 === 0);
  // the road wipes away whatever was drawn under it
  I.lineWidth = width;
  I.strokeStyle = "#000";
  C.lineWidth = width * 0.9;
  C.strokeStyle = "rgba(238,222,186,.75)";
  C.lineJoin = I.lineJoin = "round";
  for (const c of [I, C]) {
    c.beginPath();
    pts.forEach((p, i) => (i && !skip(p) ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
    c.stroke();
  }
  for (const side of [-1, 1]) {
    let run = [];
    const done = () => {
      if (run.length > 1) pen(L, run, side > 0 ? 1.7 : 1.2, { passes: 1, a: 0.85, wob: 0.8, gap: 0.05 });
      run = [];
    };
    for (const [x, y, turn] of pts) {
      if (skip([x, y]) || R() < 0.035) {
        done();
        continue;
      }
      run.push([x - Math.sin(turn) * side * (width / 2), y + Math.cos(turn) * side * (width / 2)]);
    }
    done();
  }
  for (const [x, y, turn] of pts) if (R() < 0.16 && !skip([x, y])) {
    const side = (R() < 0.5 ? -1 : 1) * width * R.r(0.62, 0.8);
    tuft(L, x - Math.sin(turn) * side, y + Math.cos(turn) * side + 3, 0.6);
  }
}

// ---- the bridge -------------------------------------------------------------------------------

/** Seen from the side and a little from above: old stone on the left, timber where the rest fell down. */
export function bridge(L, { x0, x1, join, y, foot, arches, bents, wide = 24 }) {
  const { C, R } = L;
  const stick = (a, b, w) => {
    const p = a[1] === b[1] ? [[a[0], a[1] - w / 2], [b[0], b[1] - w / 2], [b[0], b[1] + w / 2], [a[0], a[1] + w / 2]] : [[a[0] - w / 2, a[1]], [b[0] - w / 2, b[1]], [b[0] + w / 2, b[1]], [a[0] + w / 2, a[1]]];
    wash(L, p, WOOD, { blots: 1, warm: 0.7, lit: 0.4, dark: 0.35 });
    pen(L, [...p, p[0]], 1.4, { passes: 1, wob: 0.4 });
  };
  const low = y + wide / 2;
  bents.forEach((x, i) => {
    const next = bents[i + 1];
    if (next) {
      stick([x + 6, low + 8], [next - 8, foot - (i % 2 ? 18 : 30)], 4);
      if (i !== 1) stick([next - 6, low + 8], [x + 8, foot - 20], 4);
    }
    stick([x - 7, low], [x - 11, foot + R.r(-2, 3)], 6);
    stick([x + 7, low], [x + 12, foot + R.r(-2, 3)], 6);
    stick([x - 15, foot - 26], [x + 17, foot - 26], 5);
  });
  // planks, laid unevenly
  for (let x = join + 6; x < x1; x += R.r(9, 13)) {
    const e = R.r(-2.5, 2.5);
    const p = [[x, y - wide / 2 + e], [x + 10, y - wide / 2 + e], [x + 10, low + e], [x, low + e]];
    wash(L, p, mix(WOOD, "#b79a78", R.r(0.2, 0.7)), { blots: 0, lit: 0.2, dark: 0.12 });
    pen(L, [...p, p[0]], 1.1, { passes: 1, wob: 0.4, a: 0.8 });
  }
  pen(L, [[join, low + 4], [x1, low + 4]], 2);
  for (let x = join + 26; x < x1 - 8; x += R.r(28, 38)) pen(L, [[x, y - wide / 2], [x + R.r(-2, 2), y - wide / 2 - R.r(12, 16)]], 1.8, { passes: 1, wob: 0.3 });
  pen(L, Array.from({ length: 20 }, (_, i) => [join + 20 + ((x1 - join - 26) * i) / 19, y - wide / 2 - 12 + Math.sin(i * 1.3) * 1.6]), 1.5, { passes: 1 });

  // stone
  const under = [];
  for (const [a, w] of arches) {
    const crown = low + 12;
    const spring = Math.min(foot - 6, crown + w * 0.42);
    under.push([a - 2, foot], [a, spring]);
    for (let q = 1; q < 14; q++) {
      const t = Math.PI - (q / 14) * Math.PI;
      under.push([a + w / 2 + (Math.cos(t) * w) / 2, spring - Math.pow(Math.sin(t), 0.82) * (spring - crown)]);
    }
    under.push([a + w, spring], [a + w + 2, foot]);
  }
  const face = [[x0, low], [join + 16, low], [join + 20, foot], ...under.slice().reverse(), [x0, foot]];
  wash(L, face, NEAR, { blots: 14, lit: 0.3, dark: 0.3 });
  stones(L, x0 + 4, low + 4, join + 4, low + 12, 26, 0.7);
  const last = arches[arches.length - 1];
  stones(L, last[0] + last[1] + 5, low + 14, join + 10, foot - 8, 12, 0.7);
  pen(L, under, 1.9);
  pen(L, [[x0, low], [join + 16, low], [join + 20, foot]], 2.2);
  const top = [[x0, y - wide / 2], [join + 14, y - wide / 2], [join + 16, low], [x0, low]];
  C.save();
  wash(L, top, "#b3a48c", { blots: 5, lit: 0.1, dark: 0.12 });
  C.restore();
  stones(L, x0 + 4, y - wide / 2 + 3, join, low - 6, 24, 0.35);
  crenels(L, x0, join - 14, y - wide / 2 + 1, NEAR, 8, 7);
  pen(L, [[x0, low], [join + 14, low]], 2);
  // rings in the water around every leg
  const legs = [...arches.map(([a]) => a - 14), join + 2, ...bents];
  for (const x of legs) for (let k = 0; k < 3; k++) {
    const w = 15 + k * 8;
    pen(L, arc(x - w, x + w + 4, foot + 1 + k * 4, -3), 1.2, { passes: 1, a: 0.75 - k * 0.2, wob: 0.3 });
  }
}

/** The toll house leans over the place where stone becomes timber. */
export function toll(L, x, y) {
  tower(L, { x, y: y - 8, w: 36, top: y - 60, lean: 5, col: MID, head: [48, 26], roof: [62, OX, 17], bands: 0, wins: [[-8, y - 68, 7, 14], [9, y - 68, 7, 14]] });
  door(L, x, y - 9, 17, 29);
}

export function door(L, x, y, w, h) {
  const { C, I } = L;
  C.fillStyle = "#141420";
  lancet(C, x, y, w, h);
  C.fill();
  I.fillStyle = "#000";
  lancet(I, x, y, w, h);
  I.fill();
  I.strokeStyle = "#fff";
  I.lineWidth = 1.6;
  lancet(I, x, y, w + 2, h + 2);
  I.stroke();
}

// ---- the castle -------------------------------------------------------------------------------

/** The castle of the first screen, as a map maker would note it down. (0, 0) is the middle of the rock's top. */
export function castle(L, x, y, s, depth) {
  group(L, { px: 0, py: 0, s, dx: x, dy: y }, () => {
    // the rock first, so the walls stand on it
    tower(L, { x: -76, y: 0, w: 30, top: -196, lean: -9, sway: 3, col: FAR, head: [40, 24], roof: [88, "#5d728f", -15], wins: [[-3, -160], [4, -128], [0, -205, 6, 12]] });
    tower(L, { x: 100, y: 0, w: 32, top: -222, lean: 13, sway: -4, col: FAR, head: [44, 27], roof: [108, "#5b6f8d", 19], wins: [[-4, -176], [5, -140], [0, -232, 7, 13]] });
    tower(L, { x: 162, y: 0, w: 25, top: -150, lean: 6, col: FAR, roof: [76, PLUM, 9], wins: [[0, -122], [3, -92]] });
    wall(L, -118, 184, 0, -104, mix(FAR, MID, 0.5), { top2: -110 });
    for (let k = 0; k < 6; k++) win(L, -92 + k * 46, -72 + (k % 2) * 6, 6, 13);
    wall(L, -16, 96, 0, -146, MID);
    for (const [a, b] of [[4, -112], [66, -114], [80, -78], [58, -72]]) win(L, a, b, 7, 15);
    tower(L, { x: 34, y: 0, w: 56, top: -258, lean: -13, sway: 10, col: MID, head: [86, 58], roof: [112, SLATE, 29], bands: 3, wins: [[-13, -212], [11, -182], [-6, -150, 7, 15], [0, -266, 31, 42]] });
    tower(L, { x: 130, y: 0, w: 44, top: -140, lean: 7, sway: -3, col: MID, head: [58, 30], roof: [94, OX, 18], wins: [[-9, -102], [8, -78], [-11, -150, 6, 14], [7, -150, 6, 14], [-3, -44]] });
    wall(L, 142, 218, 2, -58, NEAR, { top2: -48 });
    win(L, 166, -24);
    win(L, 188, -22);
    tower(L, { x: 222, y: 6, w: 32, top: -78, lean: 8, col: NEAR, roof: [76, SLATE, 17], wins: [[-4, -48], [5, -22]] });
    // the duelling hall and its stepped gable
    chimney(L, -30, -128, 11, 40, "#7d5a55", 6);
    gable(L, -112, 2, -94, -158, SLATE, 9, 10);
    wall(L, -110, 2, 0, -94, NEAR, { cren: false, top2: -90 });
    win(L, -72, -22, 13, 62);
    win(L, -36, -26, 21, 46);
    const steps = [[-186, 0], [-188, -96], [-179, -97], [-180, -118], [-170, -119], [-170, -140], [-161, -141], [-160, -160], [-150, -161], [-149, -178], [-134, -179], [-133, -160], [-123, -160], [-122, -138], [-112, -138], [-111, -116], [-102, -116], [-101, -95], [-93, -94], [-95, 0]];
    wash(L, steps, mix(MID, NEAR, 0.4), { blots: 7 });
    stones(L, -182, -88, -170, -8, 10, 0.6);
    stones(L, -114, -86, -102, -8, 9, 0.6);
    pen(L, steps, 2.1, { wob: 0.6 });
    win(L, -141, -134, 9, 15);
    win(L, -141, -24, 39, 92);
    tower(L, { x: 16, y: 6, w: 44, top: -104, lean: -6, sway: 3, col: NEAR, head: [60, 29], roof: [92, OX, -19], wins: [[-9, -68], [-12, -113, 6, 14], [5, -113, 6, 14], [4, -34]] });
    wall(L, 36, 148, 6, -50, NEAR, { top2: -46 });
    for (let k = 0; k < 3; k++) win(L, 58 + k * 32, -16, 7, 15);
    // the gatehouse, where the bridge arrives
    tower(L, { x: -252, y: 6, w: 29, top: -74, lean: -5, col: NEAR, roof: [68, SLATE, -12], wins: [[0, -42]] });
    wall(L, -244, -200, 6, -52, NEAR);
    tower(L, { x: -196, y: 6, w: 31, top: -96, lean: 4, sway: -2, col: NEAR, roof: [78, PLUM, 13], wins: [[-2, -62], [4, -30]] });
    door(L, -224, 6, 21, 40);
    rock(L, [[-306, depth - 5], [-298, depth * 0.6], [-284, depth * 0.3], [-268, 8], [-240, 2], [-190, 6], [-90, 2], [20, 8], [120, 4], [200, 8], [244, 12], [262, 34], [276, depth * 0.62], [290, depth - 4]], depth, ROCK, { blots: 40 });
  });
}

// ---- small things -----------------------------------------------------------------------------

export function house(L, x, y, s, roof = OX, flip = 1) {
  group(L, { px: 0, py: 0, s, dx: x, dy: y }, () => {
    const f = (p) => p.map(([a, b]) => [a * flip, b]);
    const side = f([[2, 0], [2, -20], [34, -21], [34, -1]]);
    wash(L, side, "#b09a80", { blots: 2, lit: 0.1, dark: 0.35 });
    pen(L, [...side, side[0]], 1.6, { passes: 1, wob: 0.4 });
    const front = f([[-16, 0], [-16, -20], [-6, -39], [4, -20], [3, 0]]);
    wash(L, front, "#c9b698", { blots: 1, lit: 0.1, dark: 0.15 });
    pen(L, [...front, front[0]], 1.7, { passes: 1, wob: 0.4 });
    const top = f([[-7, -41], [26, -40], [37, -19], [5, -18]]);
    wash(L, top, roof, { blots: 3, lit: 0.2, dark: 0.4 });
    hatch(L, top, 0.3, 4, 0.6, 1.2);
    pen(L, [...top, top[0]], 1.8, { passes: 1, wob: 0.4 });
    L.C.fillStyle = "#1a1a24";
    L.C.fillRect(-9 * flip - 2.5, -10, 5, 10);
    pen(L, f([[-9, 0], [-9, -10], [-4, -10], [-4, 0]]), 1.4, { passes: 1, wob: 0.2 });
    pen(L, f([[16, -13], [16, -7], [22, -7], [22, -13], [16, -13]]), 1.1, { passes: 1, wob: 0.2 });
    chimney(L, 20 * flip, -36, 6, 12, "#8d6a5e", 1);
  });
}

export function chapel(L, x, y, s) {
  group(L, { px: 0, py: 0, s, dx: x, dy: y }, () => {
    tower(L, { x: -14, y: 0, w: 20, top: -48, lean: -1, col: "#a09a98", roof: [44, SLATE, 5], bands: 1, wins: [[0, -28, 6, 12]] });
    wall(L, -4, 34, 0, -24, "#b3a48f", { cren: false });
    gable(L, -4, 34, -22, -42, OX, 2, 4);
    win(L, 9, -6, 6, 13);
    win(L, 23, -6, 6, 13);
  });
}

export function boat(L, x, y, s) {
  group(L, { px: 0, py: 0, s, dx: x, dy: y }, () => {
    pen(L, [[-2, -4], [0, -84]], 2.2, { passes: 1 });
    const sail = [...quad([3, -80], [44, -56], [40, -18]), [3, -14]];
    wash(L, sail, "#c9a98e", { blots: 3, lit: 0.1, dark: 0.25 });
    for (const t of [0.35, 0.68]) pen(L, [[3 + 8 * t, -80 + 60 * t], [16 + 26 * t, -66 + 50 * t]], 1.1, { passes: 1, a: 0.7 });
    pen(L, [...sail, sail[0]], 1.8);
    const jib = [[-4, -76], [-34, -14], [-4, -14]];
    wash(L, jib, "#7d3f3b", { blots: 2, lit: 0.1, dark: 0.25 });
    pen(L, [...jib, jib[0]], 1.7);
    const hull = [...quad([-52, -12], [-10, -2], [54, -14]), ...quad([54, -14], [40, 10], [10, 10]), ...quad([10, 10], [-36, 12], [-52, -12])];
    wash(L, hull, WOOD, { blots: 3, lit: 0.3, dark: 0.45 });
    pen(L, [...hull, hull[0]], 2);
    pen(L, quad([-46, -5], [0, 5], [48, -6]), 1.1, { passes: 1 });
    pen(L, [[0, -84], [18, -90], [2, -92]], 1.4, { passes: 1 });
    ripples(L, -6, 20, 5, 0.7);
  });
}

/** Every old lake has one. */
export function serpent(L, x, y, s) {
  group(L, { px: 0, py: 0, s, dx: x, dy: y }, () => {
    const hump = (a, b, h, t) => {
      const p = [...quad([a, 0], [(a + b) / 2, -h * 2], [b, 0], 12), ...quad([b - t, 0], [(a + b) / 2, -h * 2 + t * 2.4], [a + t, 0], 12)];
      wash(L, p, "#5f7672", { blots: 3, lit: 0.3, dark: 0.4 });
      hatch(L, p, 0.3, 4, 0.6, 1);
      pen(L, p.slice(0, 13), 2);
      pen(L, p.slice(13), 1.4);
    };
    hump(-8, 34, 17, 9);
    hump(42, 74, 11, 7);
    pen(L, quad([82, 2], [96, -4], [94, -18], 6), 2, { passes: 1 });
    pen(L, [[88, -16], [94, -19], [101, -14]], 1.6, { passes: 1 });
    const neck = [...quad([-44, 0], [-48, -34], [-32, -44]), ...quad([-32, -44], [-26, -56], [-46, -58]), [-66, -46], [-64, -42], [-46, -44], ...quad([-46, -44], [-62, -26], [-58, 0])];
    wash(L, neck, "#5f7672", { blots: 3, lit: 0.3, dark: 0.4 });
    hatch(L, neck, 0.5, 4, 0.6, 1);
    pen(L, [...neck, neck[0]], 1.8, { wob: 0.5 });
    L.I.fillStyle = "#fff";
    L.I.beginPath();
    L.I.arc(-47, -52, 1.7, 0, TAU);
    L.I.fill();
    ripples(L, -40, 7, 4, 0.5);
    ripples(L, 30, 7, 5, 0.6);
  });
}

export function compass(L, x, y, r) {
  const { I } = L;
  const ring = (k, w) => pen(L, Array.from({ length: 49 }, (_, i) => [x + Math.cos((i / 48) * TAU) * r * k, y + Math.sin((i / 48) * TAU) * r * k]), w, { passes: 1, wob: 0.4, gap: 0.01 });
  tint(L, x, y, r * 0.7, r * 0.7, "#c49a62", 0.3);
  ring(0.66, 1.6);
  ring(0.6, 1.1);
  for (let i = 0; i < 32; i++) {
    const a = (i / 32) * TAU;
    pen(L, [[x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6], [x + Math.cos(a) * r * 0.66, y + Math.sin(a) * r * 0.66]], 1.2, { passes: 1, wob: 0 });
  }
  const point = (i, long, wide, cols) => {
    const a = (i / 8) * TAU - Math.PI / 2;
    const tip = [x + Math.cos(a) * r * long, y + Math.sin(a) * r * long];
    for (const [side, col] of [[-1, cols[0]], [1, cols[1]]]) {
      const b = a + (side * TAU) / 16;
      const p = [[x, y], [x + Math.cos(b) * r * wide, y + Math.sin(b) * r * wide], tip];
      wash(L, p, col, { blots: 1, lit: 0, dark: 0.1 });
      if (side > 0) hatch(L, p, 0, 3.4, 0.7, 0.5);
      pen(L, [...p, p[0]], 1.6, { passes: 1, wob: 0.3 });
    }
  };
  for (const i of [1, 3, 5, 7]) point(i, 0.56, 0.15, ["#d9c49c", SLATE]);
  for (const i of [0, 2, 4, 6]) point(i, i ? 0.84 : 0.92, 0.17, ["#e2cfa6", OX]);
  // a lily for the north
  const ny = y - r * 0.98;
  for (const side of [-1, 1]) pen(L, quad([x, ny + 6], [x + side * r * 0.17, ny - 2], [x + side * r * 0.1, ny - r * 0.12], 6), 1.7, { passes: 1, wob: 0.2 });
  pen(L, [[x, ny + 6], [x - r * 0.04, ny - r * 0.1], [x, ny - r * 0.2], [x + r * 0.04, ny - r * 0.1], [x, ny + 6]], 1.7, { passes: 1, wob: 0.2 });
  I.fillStyle = "#fff";
  I.beginPath();
  I.arc(x, y, r * 0.035, 0, TAU);
  I.fill();
}

/** Nothing of the land may stick out over the border. */
export function trim(L, inset) {
  const { C, I, w, h } = L;
  for (const c of [I, C]) {
    // The border was painted first, so it is kept aside and put back.
    const kept = L.border.get(c);
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    const k = c.canvas.width / w;
    c.beginPath();
    c.rect(0, 0, c.canvas.width, c.canvas.height);
    c.rect(inset * k, inset * k, (w - inset * 2) * k, (h - inset * 2) * k);
    c.clip("evenodd");
    c.clearRect(0, 0, c.canvas.width, c.canvas.height);
    c.drawImage(kept, 0, 0);
    c.restore();
  }
}

/** The ruled border, chequered like the edge of a surveyor's map. */
export function frame(L, inset, step, thick) {
  const { C, I, R, w, h } = L;
  const box = (d) => [[d, d], [w - d, d], [w - d, h - d], [d, h - d]];
  const rule = (d, t) => box(d).forEach((p, i) => pen(L, [p, box(d)[(i + 1) % 4]], t, { passes: 1, wob: 0.6, gap: 0.015, over: 3 }));
  // no tint may run over the border
  C.save();
  C.globalCompositeOperation = "destination-out";
  C.beginPath();
  C.rect(0, 0, w, h);
  C.rect(inset, inset, w - inset * 2, h - inset * 2);
  C.fill("evenodd");
  C.restore();
  const along = (x0, y0, x1, y1) => {
    const len = Math.hypot(x1 - x0, y1 - y0);
    const n = Math.round(len / step / 2) * 2 + 1;
    const [ux, uy] = [(x1 - x0) / len, (y1 - y0) / len];
    for (let i = 1; i < n; i += 2) {
      const [a, b] = [(i * len) / n, ((i + 1) * len) / n];
      const p = [[x0 + ux * a, y0 + uy * a], [x0 + ux * b, y0 + uy * b], [x0 + ux * b - uy * thick, y0 + uy * b + ux * thick], [x0 + ux * a - uy * thick, y0 + uy * a + ux * thick]];
      wash(L, p, "#5d4a42", { blots: 1, lit: 0, dark: 0.1 });
      for (let k = 0; k < step / 5; k++) {
        const t = a + ((b - a) * (k + R.r(0.2, 0.8))) / (step / 5);
        pen(L, [[x0 + ux * t, y0 + uy * t], [x0 + ux * (t + 3) - uy * thick, y0 + uy * (t + 3) + ux * thick]], 1.3, { passes: 1, a: 0.8, wob: 0.2 });
      }
    }
  };
  const d = inset - thick - 2;
  along(d, d, w - d, d);
  along(w - d, d, w - d, h - d);
  along(w - d, h - d, d, h - d);
  along(d, h - d, d, d);
  rule(d - 1, 1.4);
  rule(inset - 1, 2.2);
  L.border = new Map([I, C].map((c) => {
    const kept = canvas(c.canvas.width, c.canvas.height);
    kept.getContext("2d").drawImage(c.canvas, 0, 0);
    return [c, kept];
  }));
}

export function bird(L, x, y, s) {
  pen(L, [...quad([x - 11 * s, y - 3 * s], [x - 5 * s, y - 8 * s], [x, y], 5), ...quad([x, y], [x + 5 * s, y - 8 * s], [x + 11 * s, y - 2 * s], 5)], 1.6, { passes: 1, wob: 0.2, gap: 0 });
}
