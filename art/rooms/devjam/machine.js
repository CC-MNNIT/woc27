// The flying machine: a boat-shaped frame, half planked, hung from a beam by block and tackle,
// with two canvas wings hinged on a drum above it. The left wing is finished. The right one still shows its bones.

import { mix, pen, quad, rgba, TAU, trace } from "../../castle/tools.js";
import { at, bent, lamp, piece, roomLayer, rope, side, stick } from "./brush.js";

const WOOD = "#a67d5c";
const PALE = "#c39a70";
const IRON = "#6d7488";
const CANVAS = "#cdb894";

// ---- its own space: along the nose, to the right, and up ----------------------------------------

const O = [-0.08, 1.4, 4.8];
const yaw = (36 * Math.PI) / 180;
const pitch = (9 * Math.PI) / 180;
const NOSE = [-Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch)];
const SIDE = [Math.cos(yaw), 0, -Math.sin(yaw)];
const UP = [-Math.sin(yaw) * -Math.sin(pitch), Math.cos(pitch), -Math.cos(yaw) * -Math.sin(pitch)];
const space = (a, b, c) => [0, 1, 2].map((i) => O[i] + NOSE[i] * a + SIDE[i] * b + UP[i] * c);
const m = (a, b, c) => at(...space(a, b, c));

const HALF = 1.35;
const wide = (t) => 0.43 * Math.pow(1 - Math.pow(Math.abs(t), 2.3), 0.8) + 0.015;
const rail = (t) => 0.12 + 0.2 * t * t + (t > 0 ? 0.12 * t * t * t : 0);
const deep = (t) => 0.62 * Math.pow(1 - Math.pow(Math.abs(t), 3), 0.7) + 0.05;
/** A place on the hull. `t` runs from tail (-1) to nose (1), `q` from the near rail (0) under the keel (0.5) to the far rail (1). */
const hull = (t, q) => {
  const a = q * Math.PI;
  return m(t * HALF, wide(t) * Math.sign(Math.cos(a)) * Math.pow(Math.abs(Math.cos(a)), 0.75), rail(t) - deep(t) * Math.pow(Math.sin(a), 0.8));
};
const run = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + ((b - a) * i) / n));

const HUB = space(0.02, 0, 1.0);
export const hub = at(...HUB);

function wheel(L, t, b, r, k) {
  const c = [t * HALF, b, rail(t) - deep(t) - 0.12];
  const p = (a, s) => m(c[0] + Math.cos(a) * r * s, c[1], c[2] + Math.sin(a) * r * s);
  const n = 36;
  bent(L, run(0, TAU * 1.03, n, (a) => p(a, 1)), 13, WOOD, { k, line: 1.7 });
  for (let i = 0; i < 9; i++) stick(L, p((i / 9) * TAU, 0.12), p((i / 9) * TAU, 0.94), 5.5, 4.5, PALE, { k, line: 1.1, blots: 0 });
  piece(L, run(0, TAU, 12, (a) => p(a, 0.15)), IRON, { k: k + 0.1 });
}

export function paintBody(L) {
  const { C } = L;
  const ribs = [-0.86, -0.68, -0.5, -0.32, -0.14, 0.04, 0.22, 0.4, 0.58, 0.75, 0.89];

  // the tail: a small fan of canvas on five ribs
  const root = m(-HALF * 0.94, 0, rail(-1) - 0.02);
  const tips = [-0.2, 0.14, 0.48, 0.82, 1.16].map((a) => m(-HALF * 0.9 - Math.cos(a) * 0.95, 0.1, rail(-1) + Math.sin(a) * 0.8));
  const fan = [root];
  tips.forEach((p, i) => {
    if (i) fan.push(...quad(tips[i - 1], [(tips[i - 1][0] + p[0]) / 2 * 0.86 + root[0] * 0.14, (tips[i - 1][1] + p[1]) / 2 * 0.86 + root[1] * 0.14], p, 6).slice(1));
    else fan.push(p);
  });
  piece(L, fan, CANVAS, { k: 0.52, blots: 8, slope: 0.5 });
  for (const p of tips) stick(L, root, p, 8, 5, WOOD, { k: 0.34, line: 1.3, blots: 1 });

  wheel(L, 0.08, -0.5, 0.36, 0.2);
  stick(L, m(0.08 * HALF, -0.5, rail(0.08) - deep(0.08) - 0.12), m(0.08 * HALF, 0.52, rail(0.08) - deep(0.08) - 0.12), 10, 11, IRON, { k: 0.3 });

  // far side first: rail, a few planks, ribs
  for (const [q0, q1, t0, t1] of [[0.62, 0.72, -0.97, 0.3], [0.74, 0.84, -0.97, 0.05]]) piece(L, [...run(t0, t1, 16, (t) => hull(t, q0)), ...run(t1, t0, 16, (t) => hull(t, q1))], WOOD, { k: 0.24, blots: 5, slope: 0.3 });
  for (const t of ribs) bent(L, run(0.5, 1, 9, (q) => hull(t, q)), 6, "#7d6258", { k: 0.3, line: 1.1 });
  bent(L, run(-1, 1, 26, (t) => hull(t, 1)), 9, WOOD, { k: 0.36, line: 1.4 });

  // a seat and the crank that works the wings
  piece(L, [m(-0.42, 0.36, 0.0), m(-0.12, 0.38, 0.0), m(-0.12, -0.38, 0.0), m(-0.42, -0.36, 0.0)], PALE, { k: 0.55, line: 1.7 });
  // the frame that carries the drum
  for (const [t, b] of [[-0.34, -1], [0.38, -1]]) stick(L, m(t, b * 0.4, 0.14), at(...HUB), 12, 10, WOOD, { k: 0.4, blots: 3, line: 1.6 });

  // keel, then the near side
  bent(L, run(-1, 1, 28, (t) => hull(t, 0.5)), (u) => 13 + u * 4, WOOD, { k: 0.34, line: 1.9 });
  const planks = [[0.5, 0.4, 0.66], [0.4, 0.3, 0.42], [0.3, 0.2, 0.53], [0.2, 0.1, 0.02]];
  for (const [q0, q1, end] of planks) {
    const p = [...run(-0.985, end, 18, (t) => hull(t, q0)), ...run(end, -0.985, 18, (t) => hull(t, q1))];
    piece(L, p, mix(WOOD, L.R.pick(["#8a5f4c", "#b48a60", "#7f6a66"]), 0.45), { k: 0.36, blots: 7, slope: 0.4, line: 1.9, passes: 2 });
    for (const t of ribs.filter((r) => r < end - 0.04)) {
      const [nx, ny] = hull(t, (q0 + q1) / 2);
      pen(L, [[nx - 1, ny - 4], [nx - 1, ny - 2.5]], 2.2, { passes: 1, wob: 0, gap: 0 });
      pen(L, [[nx - 1, ny + 4], [nx - 1, ny + 5.5]], 2.2, { passes: 1, wob: 0, gap: 0 });
    }
  }
  // the ribs that no plank covers yet
  for (const t of ribs) {
    const bare = planks.filter(([, , end]) => t < end).reduce((q, [, q1]) => Math.min(q, q1), 0.5);
    bent(L, run(0, bare, 10, (q) => hull(t, q)), 10, PALE, { k: 0.4, line: 1.7 });
  }
  bent(L, run(-1, 1, 28, (t) => hull(t, 0)), (u) => 13 + u * 4, PALE, { k: 0.42, line: 2 });
  // light along the top of the near rail
  C.strokeStyle = "rgba(255,214,150,.5)";
  C.lineWidth = 2.6;
  C.beginPath();
  run(-0.97, 0.5, 20, (t) => hull(t, 0)).forEach(([x, y], i) => (i ? C.lineTo(x, y - 4) : C.moveTo(x, y - 4)));
  C.stroke();
  // stem post: nose of the boat, curling up
  bent(L, quad(hull(0.96, 0.5), m(HALF * 1.1, 0, rail(1) + 0.05), m(HALF * 1.02, 0, rail(1) + 0.34), 9), (u) => 18 - u * 8, WOOD, { k: 0.4, line: 1.9 });

  for (const [t, b] of [[-0.34, 1], [0.38, 1]]) stick(L, m(t, b * 0.41, 0.12), at(...HUB), 14, 11, WOOD, { k: 0.38, blots: 3, line: 1.7 });
  wheel(L, 0.08, 0.54, 0.38, 0.3);
}

/** Block and tackle, from the beam down to the drum. */
export function paintTackle(L) {
  const [bx, by] = at(HUB[0], 3.4, 4.7);
  const [hx, hy] = hub;
  const block = (x, y, s) => {
    piece(L, [[x - 13 * s, y - 20 * s], [x + 13 * s, y - 20 * s], [x + 17 * s, y], [x + 12 * s, y + 21 * s], [x - 12 * s, y + 21 * s], [x - 17 * s, y]], WOOD, { k: 0.4, line: 1.9, slope: 0.6 });
    piece(L, run(0, TAU, 12, (a) => [x + Math.cos(a) * 8 * s, y + Math.sin(a) * 8 * s]), IRON, { k: 0.5 });
    pen(L, [[x, y - 20 * s], [x, y - 32 * s]], 4, { passes: 1, wob: 0.1, gap: 0 });
  };
  const top = by + 40;
  const low = hy - 74;
  for (const [a, b] of [[-14, -11], [0, 1], [14, 12]]) rope(L, [[bx + a, top], [hx + b, low]], 5);
  // the free end runs along the beam, over a second block, and down to a sack of stones
  const [ex] = at(2.2, 3.4, 4.7);
  rope(L, quad([bx + 16, top - 8], [(bx + ex) / 2, top + 26], [ex - 14, top - 6], 16), 5);
  block(bx, top, 1.1);
  block(hx, low, 1);
  pen(L, [[hx, low + 20], [hx, hy - 18]], 5, { passes: 1, wob: 0.2, gap: 0 });
  // and down to a cleat on the wall
  const [cx, cy] = [ex + 22, 640];
  rope(L, [[ex + 14, top], [ex + 17, 380], [cx, cy]], 5);
  block(ex, top, 1);
  stick(L, [cx - 2, cy - 22], [cx + 3, cy + 26], 9, 9, WOOD, { k: 0.5 });
  for (let i = 0; i < 4; i++) rope(L, [[cx - 9, cy - 8 + i * 5], [cx + 9, cy - 2 + i * 5]], 4);
  rope(L, quad([cx + 4, cy + 12], [cx - 20, cy + 120], [cx + 8, cy + 30], 12), 4.5);
}

// ---- wings ------------------------------------------------------------------------------------

const RIB = [0.07, 0.24, 0.41, 0.57, 0.72, 0.86, 1];
const LONG = [0.66, 0.9, 1.0, 0.98, 0.86, 0.66, 0.34];
const FAN = [0.02, 0.035, 0.05, 0.075, 0.1, 0.125, 0.12];

/** Where a wing lies in space: `s` is 1 for the near, right wing and -1 for the far one. */
function wing(s) {
  const turn = (17 * Math.PI) / 180;
  const rise = ((s > 0 ? 15 : 20) * Math.PI) / 180;
  const across = [Math.cos(turn) * s, 0, -Math.sin(turn) * s];
  const long = s > 0 ? 2.06 : 2.25;
  const out = [across[0] * Math.cos(rise), Math.sin(rise), across[2] * Math.cos(rise)];
  const down = [0.16 * s + 0.12, -0.8, 0.5];
  const root = [0, 1, 2].map((i) => HUB[i] + across[i] * 0.06);
  const p = (u, v, puff = 0) => {
    const bow = 0.17 * Math.sin(Math.min(1, u * 0.92) * Math.PI) - 0.1 * u * u * u;
    return at(...[0, 1, 2].map((i) => root[i] + out[i] * u * long + down[i] * v + (i === 1 ? bow : 0) + (i === 2 ? -puff : 0) + (i === 1 ? puff * 0.25 : 0)));
  };
  const rib = (k, n = 10) => run(0, 1, n, (v) => p(RIB[k] + FAN[k] * v * v, LONG[k] * v, Math.sin(v * Math.PI) * 0.1));
  return { p, rib, root: at(...root) };
}

export function paintWing(scale, s) {
  const L = roomLayer(scale, s > 0 ? 81 : 82);
  const { C, R } = L;
  const { p, rib, root } = wing(s);
  const covered = s > 0 ? 4 : 6;
  const near = s > 0;

  for (let k = 0; k < covered; k++) {
    const a = rib(k);
    const b = rib(k + 1);
    const [ea, eb] = [a[a.length - 1], b[b.length - 1]];
    const mid = [(ea[0] + eb[0]) / 2, (ea[1] + eb[1]) / 2 - (near ? 34 : 26)];
    const spar = run(RIB[k], RIB[k + 1], 5, (u) => p(u, 0));
    const panel = [...spar, ...b, ...quad(eb, mid, ea, 8), ...a.slice().reverse()];
    side(L, panel, mix(CANVAS, R.pick(["#b7a58c", "#d3b98c", "#a99a90"]), 0.5), { k: 0.6, blots: 8, slope: 0.1, size: 1, warm: 0.75, strength: 0.45 });
    C.save();
    trace(C, panel);
    C.clip();
    // stretched canvas: dark where it dips behind a rib, light where it swells
    const [x0, x1] = [a[5][0], b[5][0]];
    const g = C.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, "rgba(38,30,42,.62)");
    g.addColorStop(0.3, "rgba(38,30,42,.08)");
    g.addColorStop(0.55, "rgba(255,232,190,.22)");
    g.addColorStop(0.8, "rgba(38,30,42,.1)");
    g.addColorStop(1, "rgba(38,30,42,.5)");
    C.fillStyle = g;
    C.fillRect(Math.min(x0, x1) - 120, 0, Math.abs(x1 - x0) + 240, 1080);
    // and in shadow up under the spar
    for (const [w, al] of [[60, 0.16], [36, 0.2], [18, 0.26]]) {
      C.strokeStyle = `rgba(26,22,36,${al})`;
      C.lineWidth = w;
      C.beginPath();
      spar.forEach((q, i) => (i ? C.lineTo(...q) : C.moveTo(...q)));
      C.stroke();
    }
    C.restore();
    // creases pulled from the corners
    for (let i = 0; i < 5; i++) {
      const from = i % 2 ? ea : eb;
      const to = [from[0] + ((i % 2 ? 1 : -1) * (x1 - x0)) * R.r(0.25, 0.6), from[1] - R.r(40, 120)];
      pen(L, quad(from, [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + 8], to, 6), 0.9, { passes: 1, a: 0.5, gap: 0.1 });
    }
    pen(L, quad(eb, mid, ea, 10), 1.9, { passes: 2, wob: 0.6 });
    // a hem along the edge
    pen(L, quad(eb, mid, ea, 10).map(([x, y]) => [x, y - 6]), 0.9, { passes: 1, a: 0.55, gap: 0.25, wob: 0.3 });
  }
  // light: strong close to the lantern, cool at the far end
  C.save();
  C.globalCompositeOperation = "source-atop";
  const g = C.createRadialGradient(...lamp, 60, ...lamp, near ? 640 : 960);
  g.addColorStop(0, "rgba(255,214,146,.5)");
  g.addColorStop(0.35, "rgba(214,168,120,.2)");
  g.addColorStop(0.7, "rgba(62,54,80,.3)");
  g.addColorStop(1, "rgba(34,36,62,.6)");
  C.fillStyle = g;
  C.fillRect(-60, -40, 2100, 1200);
  C.restore();

  // bones over the canvas, because we look at the underside
  const ribs = RIB.map((_, k) => k);
  for (const k of ribs) {
    const r = rib(k);
    const lit = 0.36 + (near ? 0.1 : 0) - k * 0.03;
    bent(L, r, (u) => (k > covered ? 14 : near ? 11 : 8) * (1 - u * 0.5), k > covered ? PALE : WOOD, { k: lit + (k > covered ? 0.24 : 0), line: 1.5 });
    if (k <= covered && k < 6) for (let i = 1; i < 9; i++) {
      // lashings
      const [x, y] = r[i];
      pen(L, [[x - 7, y - 3], [x + 7, y + 2]], 1.1, { passes: 1, wob: 0.2, gap: 0, a: 0.8 });
    }
  }
  // a cord joins the bare tips
  for (let k = covered; k < 6; k++) {
    const a = rib(k)[10];
    const b = rib(k + 1)[10];
    pen(L, quad(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 8], b, 8), 1.7, { passes: 1, wob: 0.4 });
    pen(L, [rib(k)[5], rib(k + 1)[5]], 1.5, { passes: 1, wob: 0.4 });
  }
  if (near) {
    // the next piece of canvas, tacked on at the top and hanging loose
    const a = run(RIB[covered] + 0.01, RIB[covered + 1] - 0.03, 4, (u) => p(u, 0));
    const e = a[a.length - 1];
    const loose = [...a, [e[0] + 3, e[1] + 26], [e[0] - 14, e[1] + 44], [e[0] - 22, e[1] + 34], [e[0] - 40, e[1] + 78], [a[0][0] + 14, a[0][1] + 66], [a[0][0] + 3, a[0][1] + 84]];
    piece(L, loose, CANVAS, { k: 0.45, blots: 5, slope: 0.4 });
    pen(L, quad([a[1][0], a[1][1] + 6], [a[1][0] + 6, a[1][1] + 34], [a[1][0] - 4, a[1][1] + 60]), 1, { passes: 1, a: 0.7 });
  }
  // the main spar
  bent(L, run(0, 1.015, 24, (u) => p(u, 0)), (u) => (near ? 22 : 17) * (1 - u * 0.55), WOOD, { k: near ? 0.48 : 0.36, line: 2, blots: 8 });
  for (const u of [0.2, 0.5, 0.78]) {
    const [x, y] = p(u, 0);
    for (let i = -2; i <= 2; i++) pen(L, [[x + i * 3.4 - 1, y - 10], [x + i * 3.4 + 1, y + 10]], 1.3, { passes: 1, wob: 0.2, gap: 0 });
  }
  if (near) {
    // the drum both wings are hinged on
    const [x, y] = hub;
    const disc = (r) => run(0, TAU, 22, (a) => [x + Math.cos(a) * r, y + Math.sin(a) * r]);
    piece(L, disc(31), WOOD, { k: 0.42, line: 2.2, passes: 2, blots: 6, slope: 0.6 });
    piece(L, disc(21), "#a98248", { k: 0.45, line: 1.5, slope: 0.7 });
    piece(L, disc(7), IRON, { k: 0.4, line: 1.6 });
    for (let i = 0; i < 6; i++) pen(L, run(0, 1, 1, (v) => [x + Math.cos(i * 1.05) * (25 + v * 2), y + Math.sin(i * 1.05) * (25 + v * 2)]), 3, { passes: 1, wob: 0, gap: 0 });
  }
  // everything the wing covers, so the export knows what to cut out
  const all = [...ribs.flatMap((k) => rib(k)), ...run(0, 1.03, 10, (u) => p(u, 0)), ...(near ? [[hub[0] - 36, hub[1] - 36], [hub[0] + 36, hub[1] + 36]] : [])];
  const xs = all.map((q) => q[0]);
  const ys = all.map((q) => q[1]);
  const pad = 22;
  const area = [Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + pad * 2, Math.max(...ys) - Math.min(...ys) + pad * 2].map(Math.round);
  return { L, area, pivot: root.map(Math.round) };
}

/** One puff of coloured smoke: a soft wet blot, darker at the rim. */
export function paintPuff(L, x, y, r, col, rim, soft) {
  const { C, R } = L;
  const lobes = Array.from({ length: 8 }, (_, k) => {
    const a = k * 0.785 + R.r(-0.3, 0.3);
    return [x + Math.cos(a) * r * 0.46, y + Math.sin(a) * r * 0.42, r * R.r(0.36, 0.54)];
  });
  const blot = (color, dx, dy, k) => {
    C.fillStyle = color;
    C.beginPath();
    for (const [lx, ly, lr] of lobes) {
      C.moveTo(lx + dx + lr * k, ly + dy);
      C.arc(lx + dx, ly + dy, lr * k, 0, TAU);
    }
    C.arc(x + dx, y + dy, r * 0.5 * k, 0, TAU);
    C.fill();
  };
  C.save();
  C.filter = `blur(${soft}px)`;
  blot(rgba(rim, 0.62), 0, 0, 1);
  C.filter = `blur(${soft * 1.6}px)`;
  blot(rgba(col, 0.75), -r * 0.05, -r * 0.07, 0.82);
  blot(rgba(mix(col, "#e9dcc0", 0.35), 0.35), -r * 0.12, -r * 0.16, 0.5);
  C.restore();
}
