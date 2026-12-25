// The far wall: a round room lined with crooked shelves, one window, and the floor.

import { lancet } from "../../castle/buildings.js";
import { mix, pen, puddle, rgba, stones, TAU, trace } from "../../castle/tools.js";
import { dab, dim, face, lit, roomLayer, shadow, stroke } from "./brush.js";
import { onWall, shade, to2 } from "./space.js";

const WOOD = "#6b4a37";
const STONE = "#5d6076";
const BOOKS = ["#66483f", "#744844", "#585d70", "#675d54", "#746352", "#5a615c", "#5d5668", "#7c6e5b", "#50576a", "#6a4744", "#65584f", "#565f6b"];

// Where one bay ends and the next begins, and how far each upright has sunk to one side
const cuts = [-1.73, -1.46, -1.19, -0.92, -0.65, -0.38, -0.115, 0.205, 0.475, 0.745, 1.015, 1.285, 1.5];
const sunk = [0, 0.05, -0.04, 0.05, 0.02, -0.05, 0.012, 0.01, 0.075, 0.02, 0.07, 0.03, 0];
const bent = [0, 0.02, 0.02, -0.02, 0.02, 0.012, -0.004, 0.006, -0.018, 0.018, -0.016, 0.01, 0];
/** The angle of upright `i` at height `h`. */
const upright = (i, h) => cuts[i] + sunk[i] * Math.pow(h / 4, 1.6) + bent[i] * Math.sin((h / 4) * Math.PI);

/** One bay of shelves between two angles. Nothing in it is quite level. */
function bay(L, i, foot, head) {
  const { R } = L;
  const [a0, a1] = [cuts[i], cuts[i + 1]];
  const at = (u, h, r) => onWall(upright(i, h) * (1 - u) + upright(i + 1, h) * u, h, r);
  const P = (u, h, r) => to2(at(u, h, r));
  const facing = (u) => {
    const a = a0 + (a1 - a0) * u;
    return [-Math.sin(a), 0, -Math.cos(a)];
  };
  const wide = (a1 - a0) * 4;

  // the dark behind the books
  dab(L, [P(-0.02, foot), P(1.02, foot), P(1.02, head), P(0.5, head), P(-0.02, head)], lit("#2b2126", shade(at(0.5, 1.5), facing(0.5), { skip: ["desk"] }).map((k) => Math.min(k, 0.8))));

  let h = foot + 0.1;
  while (h < head) {
    const tall = R.r(0.44, 0.6);
    const tilt = R.r(-0.075, 0.075);
    const sag = R.r(0.005, 0.045);
    const y = (u) => h + tilt * (u - 0.5) - sag * (1 - Math.pow(2 * u - 1, 2));
    let u = 0.05;
    let run = 0;
    let base;
    let size;
    let thick;
    while (u < 0.94) {
      if (run-- <= 0) {
        run = Math.floor(R.r(1, 6));
        base = mix(R.pick(BOOKS), "#3a3340", R.r(0, 0.35));
        size = tall * R.r(0.58, 0.88);
        thick = R.r(0.045, 0.105) / wide;
        if (R() < 0.1) u += R.r(0.03, 0.14);
        if (R() < 0.1 && u < 0.7) {
          // a few laid flat
          let up = 0;
          const long = R.r(0.26, 0.36) / wide;
          for (let k = 0; k < R.r(2, 4.5); k++) {
            const t = R.r(0.05, 0.085);
            const o = R.r(-0.02, 0.02);
            spine(L, [P(u + o, y(u) + up), P(u + long + o, y(u) + up), P(u + long + o, y(u) + up + t), P(u + o, y(u) + up + t)], mix(R.pick(BOOKS), "#3a3340", 0.2), shade(at(u, h), facing(u)), true);
            up += t;
          }
          u += long + 0.03;
          run = 0;
          continue;
        }
      }
      const w = thick * R.r(0.9, 1.1);
      const hh = size * R.r(0.97, 1.03);
      const tip = run === 0 && R() < 0.4 ? R.r(-0.05, 0.09) : R.r(-0.006, 0.006);
      if (u + w > 0.97) break;
      const back = R.r(-0.02, 0.05);
      const q = [P(u, y(u), 4 + back), P(u + w, y(u), 4 + back), P(u + w + tip, y(u) + hh, 4 + back), P(u + tip, y(u) + hh * R.r(0.985, 1.01), 4 + back)];
      spine(L, q, base, shade(at(u, h + hh / 2), facing(u)));
      u += w + Math.max(0, tip);
    }
    // shadow of the shelf above, then the shelf
    const top = [P(0, h + tall - 0.02), P(1, h + tall - 0.02), P(1, h + tall - 0.16), P(0, h + tall - 0.16)];
    L.C.fillStyle = "rgba(8,8,16,.42)";
    trace(L.C, top);
    L.C.fill();
    const along = [0, 0.25, 0.5, 0.75, 1];
    plank(L, [...along.map((v) => P(v, y(v) - 0.055, 3.96)), ...along.map((v) => P(1 - v, y(1 - v) + 0.004, 3.96))], shade(at(0.5, h), facing(0.5)), 2);
    h += tall;
  }
  return { P, at, facing };
}

/** The back of one book. */
function spine(L, q, base, k, flat) {
  const { C, R } = L;
  const col = lit(mix(base, R.pick(BOOKS), R.r(0, 0.18)), k.map((v) => v * R.r(0.86, 1.12)));
  dab(L, q, col);
  const [a, b, c, d] = q;
  const on = (u, v) => [a[0] + (b[0] - a[0]) * u + (d[0] - a[0]) * v, a[1] + (b[1] - a[1]) * u + (d[1] - a[1]) * v];
  if (flat) {
    dab(L, [a, b, on(1, 0.4), on(0, 0.4)], "#0a0b15", 0.32);
    pen(L, [a, b, c, d, a], 1.1, { passes: 1, wob: 0.5 });
    return;
  }
  // round backs: light on the side towards the candle, dark on the other
  const near = a[0] < 1420 ? [0.55, 1] : [0, 0.45];
  C.fillStyle = "rgba(9,10,20,.3)";
  trace(C, near[0] ? [a, on(0.36, 0), on(0.36, 1), d] : [on(0.64, 0), b, c, on(0.64, 1)]);
  C.fill();
  C.fillStyle = rgba(lit("#c79a72", k), 0.24);
  trace(C, [on(near[0] + 0.1, 0.02), on(near[1] - 0.12, 0.02), on(near[1] - 0.12, 0.98), on(near[0] + 0.1, 0.98)]);
  C.fill();
  if (R() < 0.55) {
    const v = R.r(0.1, 0.2);
    for (const t of [v, 1 - v, ...(R() < 0.4 ? [1 - v - 0.1] : [])]) stroke(L, [on(0.1, t), on(0.9, t)], lit(R() < 0.5 ? "#a98458" : "#2a2028", k), 1.8, 0.7);
  }
  pen(L, [a, d, c, b], 1.15, { passes: 1, wob: 0.5, a: 0.9 });
}

/** A length of shelf or post. */
function plank(L, pts, k, w = 1.8) {
  const { C, R } = L;
  dab(L, pts, lit(mix(WOOD, "#3f3038", R.r(0, 0.4)), k));
  const n = pts.length / 2;
  C.fillStyle = "rgba(8,8,16,.34)";
  const low = pts.slice(0, n);
  const high = pts.slice(n).reverse();
  trace(C, [...low, ...low.map((p, i) => [(p[0] + high[i][0]) / 2, (p[1] + high[i][1]) / 2]).reverse()]);
  C.fill();
  pen(L, low, w, { over: 5, wob: 0.8 });
  pen(L, high, w * 0.7, { over: 5, passes: 1, wob: 0.8 });
}

function post(L, i, foot, head) {
  const a = cuts[i];
  const n = [-Math.sin(a), 0, -Math.cos(a)];
  const left = [];
  const right = [];
  for (let h = foot; h <= head + 0.01; h += (head - foot) / 10) {
    const c = upright(i, h);
    left.push(to2(onWall(c - 0.017, h, 3.92)));
    right.push(to2(onWall(c + 0.017, h, 3.92)));
  }
  shadow(L, [...left, ...right.slice().reverse()], 0.5, 5, a < 0.3 ? -7 : 8);
  for (let j = 0; j < left.length - 1; j++) {
    const k = shade(onWall(a, foot + ((head - foot) * (j + 0.5)) / 10, 3.9), n);
    dab(L, [left[j], right[j], right[j + 1], left[j + 1]], lit(WOOD, k));
  }
  const mid = left.map((p, i) => [(p[0] + right[i][0]) / 2, p[1]]);
  dab(L, a < 0.3 ? [...left, ...mid.slice().reverse()] : [...mid, ...right.slice().reverse()], "#0a0b15", 0.35);
  pen(L, left, 1.9, { wob: 0.8 });
  pen(L, right, 1.9, { wob: 0.8 });
  pen(L, mid, 0.9, { passes: 1, gap: 0.25, a: 0.6 });
}

/** Night outside, seen through old leaded glass. */
export const WINDOW = { x: 990, y: 424, w: 150, h: 312 };

function night(L) {
  const { C, I, R } = L;
  const { x, y, w, h } = WINDOW;
  const [l, r, t, b] = [888, 1094, 60, 468];

  // stone all round
  const wall = [[l - 6, b], [l - 2, t - 90], [r + 2, t - 90], [r + 6, b]];
  face(L, wall, STONE, { p: onWall(0.045, 2, 3.95), n: [0, 0, -1] }, { blots: 9 });
  stones(L, l + 2, 40, r - 16, b - 20, 34, 0.55);

  // the opening is cut deep: its right side catches the moon, its left side is dark
  const wide = w + 46;
  const tall = h + 34;
  C.fillStyle = "#1b2036";
  lancet(C, x, y + 12, wide, tall, 0.012);
  C.fill();
  C.save();
  lancet(C, x, y + 12, wide, tall, 0.012);
  C.clip();
  const g = C.createLinearGradient(x - wide / 2, 0, x + wide / 2, 0);
  g.addColorStop(0, "rgba(10,12,24,.75)");
  g.addColorStop(0.15, "rgba(24,30,52,.4)");
  g.addColorStop(0.86, "rgba(116,128,158,.35)");
  g.addColorStop(1, "rgba(134,142,166,.75)");
  C.fillStyle = g;
  C.fillRect(l, 0, r - l, b);
  C.restore();
  I.fillStyle = "#000";
  lancet(I, x, y + 12, wide, tall, 0.012);
  I.fill();
  I.strokeStyle = "rgba(255,255,255,.95)";
  I.lineWidth = 2;
  I.stroke();
  // stones of the arch
  for (let k = 0; k <= 10; k++) {
    const u = Math.PI * (0.02 + 0.096 * k);
    const c = [x - Math.cos(u) * (wide / 2), y - h * 0.56 - Math.sin(u) * (tall * 0.415)];
    const o = [x - Math.cos(u) * (wide / 2 + 20), y - h * 0.56 - Math.sin(u) * (tall * 0.415 + 22)];
    pen(L, [c, o], 1.2, { passes: 1, wob: 0.4 });
  }

  // sky, a far ridge, and glass
  C.save();
  lancet(C, x, y, w, h, 0.012);
  C.clip();
  const s = C.createLinearGradient(0, y - h, 0, y);
  s.addColorStop(0, "#1c2748");
  s.addColorStop(0.45, "#334a6e");
  s.addColorStop(0.8, "#6a7894");
  s.addColorStop(1, "#8f8794");
  C.fillStyle = s;
  C.fillRect(l, y - h - 10, r - l, h + 20);
  for (let i = 0; i < 9; i++) puddle(L, R.r(x - 80, x + 80), R.r(y - h, y - 60), R.r(30, 70), R.r(10, 26), R.pick(["#22305a", "#8290aa", "#1a2344"]), 0.3);
  // far hills, thinning into mist
  for (const [col, a, hills] of [["#5d6d8d", 0.75, [[-90, 62], [-60, 84], [-34, 70], [-8, 104], [14, 82], [40, 92], [90, 58]]], ["#33425f", 0.85, [[-90, 30], [-52, 52], [-20, 38], [16, 56], [48, 34], [90, 48]]]]) {
    C.fillStyle = rgba(col, a);
    trace(C, [[x - 92, y + 5], ...hills.map(([dx, up]) => [x + dx, y - up]), [x + 92, y + 5]]);
    C.fill();
  }
  // no two panes were ever the same glass
  const dx = 27;
  const dy = 37;
  for (let j = 0; j < 20; j++) {
    for (let i = -4; i < 5; i++) {
      const cx = x + i * dx + (j % 2 ? dx / 2 : 0);
      const cy = y - (j * dy) / 2;
      if (R() < 0.55) continue;
      C.fillStyle = R() < 0.5 ? `rgba(150,170,198,${R.r(0.05, 0.22)})` : `rgba(14,20,44,${R.r(0.08, 0.3)})`;
      trace(C, [[cx, cy - dy / 2], [cx + dx / 2, cy], [cx, cy + dy / 2], [cx - dx / 2, cy]]);
      C.fill();
    }
  }
  C.restore();
  I.fillStyle = "#000";
  lancet(I, x, y, w, h, 0.012);
  I.fill();
  I.save();
  lancet(I, x, y, w, h, 0.012);
  I.clip();
  for (let k = -14; k < 15; k++) {
    for (const side of [1, -1]) {
      const p = [];
      for (let q = -10; q <= 10; q++) p.push([x + k * dx + (side * q * dx) / 2, y - 160 - (q * dy) / 2]);
      pen(L, p, 1.5, { passes: 1, wob: 0.5, gap: 0.01 });
    }
  }
  I.restore();
  I.strokeStyle = "#fff";
  I.lineWidth = 3.2;
  lancet(I, x, y, w, h, 0.012);
  I.stroke();
  pen(L, [[x, y], [x + 3, y - h]], 3.4, { passes: 2, wob: 0.4, gap: 0 });
  pen(L, [[x - w / 2, y - 128], [x + w / 2, y - 130]], 3, { passes: 2, wob: 0.4, gap: 0 });

  // the sill
  const sill = [[l - 12, y + 12], [r + 10, y + 10], [r + 16, y + 34], [l - 16, y + 36]];
  shadow(L, sill, 0.6, 8, 0, 16);
  face(L, sill, mix(STONE, "#8f93a8", 0.35), { p: onWall(0.045, 1.9, 3.8), n: [0, 0, -1] }, { blots: 3 });
  dab(L, [[l - 12, y + 12], [r + 10, y + 10], [r + 12, y + 18], [l - 13, y + 20]], "#8f9cba", 0.4);
  pen(L, [...sill, sill[0]], 1.9, { over: 4 });
}

function floor(L) {
  const { R } = L;
  const edge = Array.from({ length: 41 }, (_, i) => to2(onWall(-1.62 + (3.1 * i) / 40, 0)));
  const all = [...edge, [2000, 1140], [-80, 1140]];
  face(L, all, "#5f4738", { p: [0, 0, 4], n: [0, 1, 0] }, {
    step: 12,
    blots: 30,
    wet: 0.3,
    cool: 1.1,
    then: () => {
      for (let x = -7; x < 7; x += R.r(0.24, 0.34)) {
        const p = Array.from({ length: 9 }, (_, i) => to2([x, 0, 1.9 + (i * 5.4) / 8]));
        const q = to2([x + 0.28, 0, 1.9]);
        const far = to2([x + 0.28, 0, 7.3]);
        dab(L, [p[0], q, far, p[8]], R() < 0.5 ? "#0b0c18" : "#7d5e48", R.r(0.03, 0.2));
        pen(L, p, 1.7, { wob: 0.7 });
        for (let z = R.r(2, 3.2); z < 7; z += R.r(1.2, 2.4)) pen(L, [to2([x, 0, z]), to2([x + 0.29, 0, z])], 1.2, { passes: 1, wob: 0.3 });
      }
    },
  });
  // a worn round rug
  const ring = (r) => Array.from({ length: 49 }, (_, i) => to2([0.7 + Math.cos((i / 48) * TAU) * r, 0, 4.1 + Math.sin((i / 48) * TAU) * r * 0.86]));
  face(L, ring(1.95), "#6a4440", { p: [0, 0, 4], n: [0, 1, 0] }, { step: 10, blots: 9, wet: 0.3 });
  pen(L, ring(1.95), 1.9);
  for (const [r, w] of [[1.8, 5], [1.7, 1.6]]) stroke(L, ring(r), "#99795c", w, 0.36);
}

export function paintBack(scale) {
  const L = roomLayer(scale, 411);
  const { C } = L;
  C.fillStyle = "#14121d";
  C.fillRect(-60, -60, 2100, 1240);
  floor(L);

  for (let i = 0; i < cuts.length - 1; i++) bay(L, i, 0, i === 6 ? 1.75 : 5.3);
  night(L);
  for (let i = 1; i < cuts.length - 1; i++) post(L, i, 0, 5.3);
  // the bottom of the wall stands in its own shadow
  const base = cuts.map((a) => to2(onWall(a, 0)));
  shadow(L, [...base.map(([x, y]) => [x, y - 14]), ...base.map(([x, y]) => [x, y + 26]).reverse()], 0.7, 12);

  // the light does not reach the roof, nor the far left where the parchment hangs
  let g = C.createLinearGradient(0, -30, 0, 420);
  g.addColorStop(0, "rgba(9,9,18,.8)");
  g.addColorStop(0.28, "rgba(9,9,18,.34)");
  g.addColorStop(1, "rgba(9,9,18,0)");
  dim(L, g);
  g = C.createLinearGradient(-40, 0, 900, 0);
  g.addColorStop(0, "rgba(10,10,20,.4)");
  g.addColorStop(0.7, "rgba(10,10,20,.2)");
  g.addColorStop(1, "rgba(10,10,20,0)");
  dim(L, g);
  g = C.createLinearGradient(0, 860, 0, 1110);
  g.addColorStop(0, "rgba(9,9,18,0)");
  g.addColorStop(1, "rgba(9,9,18,.6)");
  dim(L, g);
  // and the corners fall away from the candle
  g = C.createRadialGradient(1180, 560, 260, 1180, 560, 1150);
  g.addColorStop(0, "rgba(8,8,18,0)");
  g.addColorStop(0.55, "rgba(8,8,18,.22)");
  g.addColorStop(1, "rgba(8,8,18,.52)");
  dim(L, g);
  return L;
}
