// The hall itself: the window wall, the storm outside, the floor and the roof boards.

import { bounds, densify, pen, puddle, rgba, trace } from "../../castle/tools.js";
import { inside, NIGHT, outline, paint, pool, run, shade } from "./brush.js";
import { at, depth, face, layer, line, size, VIEW } from "./space.js";

export const WALL = 7.9; // where the window wall stands
export const END = 18; // where the hall ends, behind the parchment
export const EAVE = 4.7; // the top of the wall
const STONE = "#46506b";
const OAK = "#3b2f33";
const THICK = 0.45; // how deep the windows are set

/** Three windows, no two alike: as seen from outside, but the other way round. */
export const windows = [
  { u: 5.05, w: 2.2, sill: 1.42, spring: 2.75, top: 4.42, point: 0.95, bars: [5, 8], lean: 0.05 },
  { u: 8.25, w: 0.72, sill: 1.72, spring: 3.75, top: 4.2, point: 0.1, bars: [2, 8], lean: -0.04 },
  { u: 12.75, w: 2.2, sill: 1.6, spring: 2.95, top: 3.9, point: 0.25, bars: [4, 6], lean: 0.05 },
];

/** Height of a window's arch at `k`, from -1 at one side to 1 at the other. */
const arch = (o, k) => {
  const r = 1 + o.point;
  const rise = Math.sqrt(r * r - o.point * o.point);
  return o.spring + ((o.top - o.spring) * Math.sqrt(Math.max(0, r * r - (Math.abs(k) + o.point) ** 2))) / rise;
};

/** The outline of a window, `grow` metres bigger all round, standing at `v`. */
export function opening(o, v = WALL, grow = 0, n = 22) {
  const half = o.w / 2 + grow;
  const u = (k, h) => o.u + k * half + o.lean * (h - o.sill);
  const top = Array.from({ length: n + 1 }, (_, i) => {
    const k = -Math.cos((i / n) * Math.PI);
    const h = arch(o, k) + grow;
    return [u(k, h), v, h];
  });
  const s = o.sill - grow * 0.6;
  return [[u(-1, s), v, s], ...top, [u(1, s), v, s]];
}
const flat = (pts) => pts.map((p) => at(...p));
const GLASS = WALL + THICK;

/** The lead between the panes, none of it quite straight. */
export function leads(o, R) {
  const out = [];
  const half = o.w / 2 - 0.1;
  const [n, m] = o.bars;
  for (let i = 1; i < n; i++) {
    const k = (i / n) * 2 - 1;
    const top = arch(o, k * 0.94) - 0.08;
    out.push(line([o.u + k * half, GLASS, o.sill], [o.u + k * half + o.lean * (top - o.sill), GLASS, top], 6));
  }
  for (let j = 1; j < m; j++) {
    const h = o.sill + ((o.top - o.sill) * j) / m;
    let k = 1;
    while (k > 0.05 && arch(o, k) < h + 0.1) k -= 0.04;
    const e = R.r(-0.03, 0.03);
    out.push(line([o.u - k * half + o.lean * (h - o.sill), GLASS, h - e], [o.u + k * half + o.lean * (h - o.sill), GLASS, h + e], 4));
  }
  return out;
}

export const glass = (o) => flat(opening(o, GLASS, -0.08));

// ---- outside ----------------------------------------------------------------------------------

function storm(L, clip) {
  const { C, R } = L;
  const [x0, y0, x1, y1] = bounds(clip);
  inside(L, clip, () => {
    const g = C.createLinearGradient(0, 200, 0, 640);
    for (const [k, col] of [[0, "#33446a"], [0.35, "#6381a3"], [0.58, "#a9b9c4"], [0.71, "#e6d6bd"], [0.79, "#e2ad7c"], [1, "#a8705f"]]) g.addColorStop(k, col);
    C.fillStyle = g;
    C.fillRect(x0, y0, x1 - x0, y1 - y0);
    // heavy cloud, with torn pale edges underneath
    for (let i = 0; i < 26; i++) {
      const x = 960 + ((i * 0.618) % 1) * 900;
      const y = 190 + ((i * 0.381) % 1) * 300;
      puddle(L, x, y, R.r(60, 150), R.r(16, 42), R.pick(["#28324d", "#313c5a", "#3f3e5c"]), 0.5, 7);
      puddle(L, x + 20, y + R.r(26, 40), R.r(50, 110), R.r(5, 12), "#b8c2c8", 0.3, 5);
    }
    // the mountains, and rain hanging over them
    const ridge = [[900, 700]];
    for (let x = 900; x <= 1960; x += 18) ridge.push([x, 553 - 34 * Math.abs(Math.sin(x * 0.0113 + 0.4)) - 15 * Math.abs(Math.sin(x * 0.031)) + R.r(-3, 3)]);
    ridge.push([1960, 700]);
    trace(C, ridge);
    C.fillStyle = "rgba(58,70,106,.9)";
    C.fill();
    pen(L, ridge.slice(1, -1), 1.1, { passes: 1, a: 0.5, gap: 0.2 });
    for (let i = 0; i < 40; i++) {
      const x = R.r(x0, x1);
      const y = R.r(y0, y1);
      C.strokeStyle = rgba(R() < 0.6 ? "#c7ccd0" : "#2c3853", R.r(0.05, 0.16));
      C.lineWidth = R.r(1, 6);
      C.beginPath();
      C.moveTo(x, y);
      C.lineTo(x - R.r(14, 26), y + R.r(60, 130));
      C.stroke();
    }
  });
}

function windowAt(L, o) {
  const { R } = L;
  const near = flat(opening(o));
  const px = size(o.u, WALL) / 130;
  // the stones around it, each cut a little differently
  const ring = flat(opening(o, WALL, 0.27));
  paint(L, ring, "#5a5a69", { blots: 12, size: 0.3, light: [near[0], ring[ring.length - 1], "#8d95a3", 0.2], dark: 0.35 });
  // the deep sides of the opening, catching the light from outside
  paint(L, near, "#525a70", { blots: 8, size: 0.4 });
  const back = glass(o);
  const last = near.length - 1;
  run(L, near, near[0], near[last], [[0, "#2b3043", 0.75], [0.6, "#76839a", 0.2], [1, "#98a4b2", 0.5]]);
  const sill = [near[0], back[0], back[last], near[last]];
  paint(L, sill, "#a3adb8", { blots: 3, light: [back[0], near[0], "#d0d5d8", 0.4], dark: 0.3 });
  storm(L, back);
  for (const i of [0, last]) pen(L, [near[i], back[i]], 1.6 * px, { passes: 1 });
  for (let i = 3; i < last - 1; i += 3) pen(L, [near[i], back[i]], 0.9 * px, { passes: 1, a: 0.6 });
  for (const bar of leads(o, R)) pen(L, bar, 2.7 * px, { wob: 0.6, gap: 0.01 });
  outline(L, back, 3 * px, { gap: 0.01 });
  outline(L, near, 2.6 * px);
  outline(L, ring, 1.7 * px, { a: 0.9 });
  for (let i = 1; i < last; i += 2) pen(L, [near[i], ring[i]], 1.4 * px, { passes: 1, over: 4 });
  for (const h of [0.2, 0.55, 0.85]) for (const side of [-1, 1]) {
    const y = o.sill + (o.spring - o.sill) * (h + R.r(-0.06, 0.06));
    const s = o.lean * (y - o.sill);
    pen(L, [at(o.u + side * (o.w / 2) + s, WALL, y), at(o.u + side * (o.w / 2 + 0.27) + s, WALL, y)], 1.3 * px, { passes: 1 });
  }
  // a proud sill, with its shadow
  const under = face([[o.u - o.w / 2 - 0.34, WALL, o.sill - 0.17], [o.u + o.w / 2 + 0.34, WALL, o.sill - 0.17], [o.u + o.w / 2 + 0.3, WALL, o.sill - 0.42], [o.u - o.w / 2 - 0.3, WALL, o.sill - 0.42]]);
  run(L, under, under[0], under[13], [[0, NIGHT, 0.62], [1, NIGHT, 0]]);
  const ledge = face([[o.u - o.w / 2 - 0.36, WALL - 0.12, o.sill - 0.02], [o.u + o.w / 2 + 0.36, WALL - 0.12, o.sill - 0.02], [o.u + o.w / 2 + 0.36, WALL - 0.12, o.sill - 0.17], [o.u - o.w / 2 - 0.36, WALL - 0.12, o.sill - 0.17]]);
  paint(L, ledge, "#626575", { blots: 3 });
  outline(L, ledge, 1.8 * px);
}

// ---- stone ------------------------------------------------------------------------------------

/** Rough courses, most of them only hinted at. `where(a, h)` turns wall metres into page units. */
function courses(L, a0, a1, h0, h1, where, px, { show = 0.5, tint = 0.4 } = {}) {
  const { C, R } = L;
  let h = h0;
  while (h < h1 - 0.1) {
    const tall = R.r(0.24, 0.42);
    let a = a0 - R() * 0.6;
    while (a < a1) {
      const long = R.r(0.4, 0.95);
      const p = [where(a, h), where(a + long, h), where(a + long, h + tall), where(a, h + tall)];
      if (R() < tint) {
        C.fillStyle = rgba(R.pick(["#7d8294", "#2a2f45", "#6b5a58", "#343c52", "#58646b"]), R.r(0.1, 0.34));
        trace(C, densify([...p, p[0]], 16).map(([x, y]) => [x + R.r(-1.5, 1.5), y + R.r(-1.5, 1.5)]));
        C.fill();
      }
      if (R() < show) {
        const w = 1.25 * px(a);
        if (R() < 0.7) pen(L, [p[0], p[1]], w, { passes: 1, a: 0.6, gap: 0.1, wob: 0.8 });
        if (R() < 0.8) pen(L, [p[1], p[2]], w, { passes: 1, a: 0.65, gap: 0.05, wob: 0.6 });
      }
      a += long;
    }
    h += tall;
  }
}

function floor(L) {
  const { C, R } = L;
  const near = [VIEW[0] - 10, VIEW[1] + VIEW[3] + 10];
  const pts = [...line([1, WALL, 0], [END, WALL, 0], 20), ...line([END, WALL, 0], [END, -9, 0], 20), [near[0], 740], near, [VIEW[0] + VIEW[2] + 10, near[1]]];
  paint(L, pts, "#303852", { blots: 50, size: 0.25, warm: 0.45 });
  // flagstones
  for (let v = -3.5; v < WALL; v += 0.92) {
    let u = 0.4 + R();
    while (u < END) {
      const long = R.r(0.9, 1.5);
      if (depth(u, v) > 1.5) {
        const p = face([[u, v, 0], [u + long, v, 0], [u + long, v + 0.92, 0], [u, v + 0.92, 0]], 2);
        const w = Math.min(2.2, size(u, v) / 110);
        if (R() < 0.6) {
          C.fillStyle = rgba(R.pick(["#6c7388", "#20253a", "#574a4c", "#444d63"]), R.r(0.1, 0.34));
          trace(C, p);
          C.fill();
        }
        pen(L, p.slice(0, 3), w, { passes: 1, a: 0.75, gap: 0.06 });
        pen(L, p.slice(2, 5), w, { passes: 1, a: 0.75, gap: 0.06 });
      }
      u += long;
    }
  }
}

/** Where light falls: a window's outline carried down the light's direction onto a flat height. */
export function spill(o, h, from = 0) {
  const top = opening(o, WALL, -0.05).map(([u, v, y]) => [u, v, Math.max(y, h + from)]);
  return top.map(([u, v, y]) => at(u - 0.36 * (y - h), v - 1.12 * (y - h), h));
}

export function paintBack(scale) {
  const L = layer(scale, 41);
  const { C, R } = L;
  C.fillStyle = "#1a1c2a";
  C.fillRect(VIEW[0] - 5, VIEW[1] - 5, VIEW[2] + 10, VIEW[3] + 10);

  // roof boards, running down to the wall
  const eave = line([0.6, WALL, EAVE], [END, WALL, EAVE], 30);
  const roof = [...eave, at(END, 2, 9.4), [VIEW[0] - 10, 60], [VIEW[0] - 10, VIEW[1] - 10], [VIEW[0] + VIEW[2] + 10, VIEW[1] - 10]];
  paint(L, roof, "#2b2630", { blots: 26, size: 0.5, warm: 0.6 });
  inside(L, roof, () => {
    for (let u = 1; u < END; u += R.r(0.26, 0.42)) {
      const p = line([u, WALL, EAVE], [u, 2, 9.4], 14);
      if (R() < 0.4) {
        const q = line([u + 0.34, WALL, EAVE], [u + 0.34, 2, 9.4], 14);
        C.fillStyle = rgba(R.pick(["#5d4a44", "#15151f", "#3d3a4c"]), R.r(0.12, 0.35));
        trace(C, [...p, ...q.reverse()]);
        C.fill();
      }
      pen(L, p, Math.min(1.9, size(u, WALL) / 90), { passes: 1, a: 0.7, gap: 0.07 });
    }
  });

  // the far end, mostly shadow
  const end = [...line([END, WALL, 0], [END, WALL, EAVE], 6), at(END, 2, 9.4), [VIEW[0] - 10, 60], [VIEW[0] - 10, 760], ...line([END, -9, 0], [END, WALL, 0], 16)];
  paint(L, end, "#2f3852", { blots: 30, size: 0.35, light: [[900, 500], [-40, 400], "#59607a", 0.18], dark: 0.55 });
  inside(L, end, () => courses(L, -8, WALL, 0, 8, (v, h) => at(END, v, h), () => 0.8, { show: 0.34, tint: 0.3 }));
  pen(L, line([END, WALL, 0], [END, WALL, EAVE], 6), 1.6, { passes: 1 });
  // the door people come in by, lost in the dark
  const door = (w, top) => Array.from({ length: 19 }, (_, i) => {
    const k = -Math.cos((i / 18) * Math.PI);
    return at(END, 1.6 + k * w, 1.9 + (top - 1.9) * Math.sqrt(1 - k * k));
  });
  const frame = [at(END, 0.2, 0), ...door(1.4, 3.5), at(END, 3, 0)];
  paint(L, frame, "#454a5e", { blots: 6 });
  outline(L, frame, 1.6);
  const hole = [at(END, 0.45, 0), ...door(1.15, 3.2), at(END, 2.75, 0)];
  paint(L, hole, "#1f1c26", { blots: 6, warm: 0.8 });
  for (let v = 0.8; v < 2.7; v += 0.38) pen(L, line([END, v, 0], [END, v, 2.7], 3), 1.1, { passes: 1, a: 0.7 });
  outline(L, hole, 1.8);

  floor(L);

  // the window wall
  const wall = [...line([0.6, WALL, 0], [END, WALL, 0], 30), ...line([END, WALL, EAVE], [0.6, WALL, EAVE], 30)];
  paint(L, wall, STONE, { blots: 60, size: 0.3, warm: 0.42 });
  inside(L, wall, () => courses(L, 0.6, END, 0, EAVE, (u, h) => at(u, WALL, h), (u) => Math.min(1.7, size(u, WALL) / 100), { show: 0.6, tint: 0.55 }));
  // the wall is against the light, so it darkens upwards and away from its windows
  run(L, wall, [1400, 120], [1400, 560], [[0, NIGHT, 0.66], [0.55, NIGHT, 0.3], [1, NIGHT, 0.42]]);
  run(L, wall, [860, 0], [1100, 0], [[0, NIGHT, 0.5], [1, NIGHT, 0]]);
  for (const o of windows) windowAt(L, o);

  // a boarded bench along the wall for the audience
  const plank = (h0, h1, v, col, light) => {
    const p = face([[0.6, v, h0], [END, v, h0], [END, v, h1], [0.6, v, h1]], 24);
    paint(L, p, col, { blots: 16, warm: 0.7, size: 1.2, light: [[1900, 700], [900, 560], "#73665f", light], dark: 0.4 });
    return p;
  };
  const back = plank(0.05, 1.02, WALL - 0.05, OAK, 0.2);
  for (let u = 1; u < END; u += R.r(0.3, 0.5)) pen(L, line([u, WALL - 0.05, 0.4], [u, WALL - 0.05, 0.98], 2), Math.min(1.6, size(u, WALL) / 100), { passes: 1, a: 0.8 });
  shade(L, back, { gap: 9, a: 0.3, ang: 1.2 });
  outline(L, plank(0.95, 1.07, WALL - 0.12, "#5d4d4a", 0.35), 1.8, { gap: 0.02 });
  const seat = face([[0.6, WALL - 0.05, 0.48], [END, WALL - 0.05, 0.48], [END, WALL - 0.6, 0.48], [0.6, WALL - 0.6, 0.48]], 24);
  paint(L, seat, "#6a5b57", { blots: 8, warm: 0.6 });
  outline(L, seat, 1.6);
  outline(L, plank(0.36, 0.48, WALL - 0.6, "#46393a", 0.2), 1.6);
  outline(L, plank(0, 0.36, WALL - 0.5, "#1b1a25", 0), 1.2);

  // the light that comes in: long pale shapes on the floor
  for (const o of windows) {
    const p = spill(o, 0);
    C.save();
    C.globalCompositeOperation = "source-atop";
    trace(C, [...line([0.6, WALL - 0.5, 0], [END, WALL - 0.5, 0], 20), [500, 1200], [1960, 1200]]);
    C.clip();
    for (const [k, a] of [[0, 0.07], [6, 0.06], [13, 0.06], [22, 0.05]]) {
      C.fillStyle = rgba("#a9b6c4", a);
      C.strokeStyle = C.fillStyle;
      C.lineWidth = k * 2 + 1;
      trace(C, p);
      C.fill();
      C.stroke();
    }
    C.restore();
  }

  // shadow gathers in the roof, along the bottom and at the far end
  const all = [[VIEW[0] - 5, VIEW[1] - 5], [1965, VIEW[1] - 5], [1965, 1115], [VIEW[0] - 5, 1115]];
  run(L, all, [0, -30], [0, 330], [[0, NIGHT, 0.86], [0.3, NIGHT, 0.62], [1, NIGHT, 0]]);
  run(L, all, [0, 1110], [0, 700], [[0, NIGHT, 0.6], [1, NIGHT, 0]]);
  run(L, all, [-40, 0], [980, 0], [[0, NIGHT, 0.72], [0.7, NIGHT, 0.5], [1, NIGHT, 0]]);
  for (const o of windows) {
    const [x, y] = at(o.u, WALL, (o.sill + o.top) / 2);
    const s = size(o.u, WALL);
    pool(L, x, y, s * (o.w + 1.1), s * 2.9, "#8fa0b4", 0.13);
  }
  return L;
}
