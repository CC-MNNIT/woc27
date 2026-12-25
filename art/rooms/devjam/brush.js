// What a room needs on top of the castle's pen and brush: a camera, light from one lamp, and timber and rope.

import { bounds, H, layer, mix, pen, puddle, rgba, TAU, trace } from "../../castle/tools.js";
import { paintLayer } from "../../castle/watercolour.js";

/** The part of the page every layer covers: a little past each edge, because the layers shift. */
export const VIEW = [-40, -30, 2000, 1140];
const FIT = H / VIEW[3];

/** A layer you paint in page units, but which holds the whole of VIEW. */
export function roomLayer(scale, seed) {
  const L = layer(scale, seed);
  for (const c of [L.C, L.I]) {
    c.scale(FIT, FIT);
    c.translate(-VIEW[0], -VIEW[1]);
  }
  return L;
}

/** Turns a layer into watercolour. `box` is the part to keep, in page units. */
export const develop = (L, scale, box = VIEW, look = {}, grain = 0) =>
  paintLayer(L, scale / FIT, { edge: 1.1, loose: 0.55, ...look }, {
    view: [(box[0] - VIEW[0]) * FIT, (box[1] - VIEW[1]) * FIT, box[2] * FIT, box[3] * FIT],
    grain,
  });

// ---- space ------------------------------------------------------------------------------------
// Metres: X to the right, Y up from the floor, Z away from the eye.

const EYE = { x: 1330, y: 590, f: 1100, h: 1.5 };
export const at = (X, Y, Z) => [EYE.x + (EYE.f * X) / Z, EYE.y - (EYE.f * (Y - EYE.h)) / Z];
/** How many page units a metre is at depth Z */
export const metre = (Z) => EYE.f / Z;

/** The lantern on the bench. Everything is lit from here. */
export const LAMP = [1.72, 1.24, 6.95];
export const lamp = at(...LAMP);

// ---- washes -----------------------------------------------------------------------------------

const WARM = "#c4905f";
const DARK = "#0f1220";

/** One flat side of something, wetted. `k` is how much light falls on it: 0 in shadow, 1 full. */
export function side(L, pts, base, o = {}) {
  const { C, R } = L;
  const { k = 0.4, blots = 5, size = 0.8, warm = 0.4, slope = 0.4, runs = 1, strength = 1 } = o;
  const [x0, y0, x1, y1] = bounds(pts);
  const w = x1 - x0;
  const h = y1 - y0;
  const tone = k > 0.5 ? mix(base, "#d9ab78", (k - 0.5) * 0.9) : mix(base, DARK, (0.5 - k) * 1.5);
  L.I.fillStyle = "#000";
  trace(L.I, pts);
  L.I.fill();
  C.save();
  trace(C, pts);
  C.clip();
  C.fillStyle = tone;
  C.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
  for (let i = 0; i < blots; i++) {
    const c = mix(tone, R() < warm ? R.pick([WARM, "#8d5f58", "#8a745c"]) : R.pick(["#233358", "#56406a", "#46594c", "#171d33"]), 0.42);
    const r = Math.max(6, Math.min(w, h) * R.r(0.3, 1) * size);
    puddle(L, R.r(x0, x1), R.r(y0, y1), r * R.r(0.7, 1.6), r * R.r(0.7, 1.6), c, R.r(0.14, 0.36) * strength);
  }
  // lighter on the edge that looks at the lamp, darker on the one that looks away
  const mx = (x0 + x1) / 2;
  const my = (y0 + y1) / 2;
  const d = Math.hypot(lamp[0] - mx, lamp[1] - my) || 1;
  const ux = (lamp[0] - mx) / d;
  const uy = (lamp[1] - my) / d;
  const r = (Math.abs(ux) * w + Math.abs(uy) * h) / 2;
  const g = C.createLinearGradient(mx + ux * r, my + uy * r, mx - ux * r, my - uy * r);
  g.addColorStop(0, rgba(mix(tone, "#e0a873", 0.75), slope * 0.9));
  g.addColorStop(0.4, rgba(mix(tone, "#e0a873", 0.75), 0));
  g.addColorStop(0.55, rgba(DARK, 0));
  g.addColorStop(1, rgba(DARK, slope));
  C.fillStyle = g;
  C.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
  for (let i = 0, n = Math.min(16, w / 7) * runs; i < n; i++) {
    const sx = R.r(x0, x1);
    const sy = R.r(y0, y1);
    C.strokeStyle = rgba(R() < 0.35 ? "#b7a48f" : "#11162a", R.r(0.04, 0.13));
    C.lineWidth = R.r(1, 5);
    C.beginPath();
    C.moveTo(sx, sy);
    C.lineTo(sx + R.r(-2, 2), sy + R.r(10, 50));
    C.stroke();
  }
  C.restore();
}

export const outline = (L, pts, w = 1.6, o = {}) => pen(L, [...pts, pts[0]], w, { passes: 1, wob: 0.6, ...o });

/** A shape with its pen line. */
export function piece(L, pts, base, o = {}) {
  side(L, pts, base, o);
  outline(L, pts, o.line ?? 1.7, { passes: o.passes ?? 1, wob: o.wob ?? 0.6 });
}

/** A straight stick between two places on the page, `wa` thick at `a` and `wb` at `b`. */
export function stick(L, a, b, wa, wb, base, o = {}) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = -(b[1] - a[1]) / d;
  const ny = (b[0] - a[0]) / d;
  const p = [
    [a[0] + (nx * wa) / 2, a[1] + (ny * wa) / 2], [b[0] + (nx * wb) / 2, b[1] + (ny * wb) / 2],
    [b[0] - (nx * wb) / 2, b[1] - (ny * wb) / 2], [a[0] - (nx * wa) / 2, a[1] - (ny * wa) / 2],
  ];
  piece(L, p, base, { blots: 2, runs: 0, line: 1.4, ...o });
}

/** A bent stick through many places. `w` is its thickness, or a function of 0 to 1 along it. */
export function bent(L, pts, w, base, o = {}) {
  const wide = typeof w === "function" ? w : () => w;
  const left = [];
  const right = [];
  pts.forEach((p, i) => {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const t = wide(i / (pts.length - 1)) / 2;
    left.push([p[0] - ((b[1] - a[1]) / d) * t, p[1] + ((b[0] - a[0]) / d) * t]);
    right.push([p[0] + ((b[1] - a[1]) / d) * t, p[1] - ((b[0] - a[0]) / d) * t]);
  });
  side(L, [...left, ...right.slice().reverse()], base, { blots: 3, runs: 0, ...o });
  pen(L, left, o.line ?? 1.3, { passes: 1, wob: 0.4 });
  pen(L, right, (o.line ?? 1.3) * 1.25, { passes: 1, wob: 0.4 });
}

/** The sides of a box that the eye can see, each lit by where it faces. */
export function box(L, [X0, X1], [Y0, Y1], [Z0, Z1], base, o = {}) {
  const lit = (x, y, z, nx, ny, nz) => {
    const v = [LAMP[0] - x, LAMP[1] - y, LAMP[2] - z];
    const d = Math.hypot(...v) || 1;
    return Math.min(1, 0.2 + (o.k ?? 0) + (1.5 * Math.max(0, (v[0] * nx + v[1] * ny + v[2] * nz) / d)) / (0.6 + d * 0.5));
  };
  const [x, y, z] = [(X0 + X1) / 2, (Y0 + Y1) / 2, (Z0 + Z1) / 2];
  const draw = (pts, k) => piece(L, pts.map((p) => at(...p)), base, { ...o, k });
  if (Y0 > 1.5) draw([[X0, Y0, Z0], [X1, Y0, Z0], [X1, Y0, Z1], [X0, Y0, Z1]], lit(x, Y0, z, 0, -1, 0));
  if (Y1 < 1.5) draw([[X0, Y1, Z0], [X1, Y1, Z0], [X1, Y1, Z1], [X0, Y1, Z1]], lit(x, Y1, z, 0, 1, 0));
  if (X0 > 0) draw([[X0, Y0, Z0], [X0, Y1, Z0], [X0, Y1, Z1], [X0, Y0, Z1]], lit(X0, y, z, -1, 0, 0));
  if (X1 < 0) draw([[X1, Y0, Z0], [X1, Y1, Z0], [X1, Y1, Z1], [X1, Y0, Z1]], lit(X1, y, z, 1, 0, 0));
  draw([[X0, Y0, Z0], [X1, Y0, Z0], [X1, Y1, Z0], [X0, Y1, Z0]], lit(x, y, Z0, 0, 0, -1));
}

/** Rope: a twisted line, light on the lamp's side. */
export function rope(L, pts, w = 4, base = "#b89a70") {
  const { C, I } = L;
  for (const [c, col, t] of [[I, "#000", w + 1], [C, mix(base, DARK, 0.45), w], [C, base, w * 0.5]]) {
    c.strokeStyle = col;
    c.lineWidth = t;
    c.lineCap = "round";
    c.beginPath();
    pts.forEach((p, i) => (i ? c.lineTo(p[0] + (t < w ? 0.8 : 0), p[1]) : c.moveTo(p[0] + (t < w ? 0.8 : 0), p[1])));
    c.stroke();
  }
  pen(L, pts.map(([x, y]) => [x - w * 0.5, y]), 1.1, { passes: 1, wob: 0.3, gap: 0.05 });
  pen(L, pts.map(([x, y]) => [x + w * 0.5, y]), 0.9, { passes: 1, wob: 0.3, gap: 0.12 });
  let run = 0;
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1];
    const [bx, by] = pts[i];
    const d = Math.hypot(bx - ax, by - ay);
    for (; run < d; run += w * 1.7) {
      const t = run / d;
      const x = ax + (bx - ax) * t;
      const y = ay + (by - ay) * t;
      pen(L, [[x - w * 0.45, y - w * 0.4], [x + w * 0.45, y + w * 0.4]], 0.8, { passes: 1, wob: 0, gap: 0, a: 0.7 });
    }
    run -= d;
  }
}

/** Multiplies a layer by the light: `stops` run from the lamp outwards, `r` is how far it reaches. */
export function shine(L, stops, r, { x = lamp[0], y = lamp[1], tall = 0.8 } = {}) {
  const { C, color } = L;
  const before = document.createElement("canvas");
  before.width = color.width;
  before.height = color.height;
  before.getContext("2d").drawImage(color, 0, 0);
  C.save();
  C.globalCompositeOperation = "multiply";
  C.translate(x, y);
  C.scale(1, tall);
  const g = C.createRadialGradient(0, 0, 0, 0, 0, r);
  for (const [t, col] of stops) g.addColorStop(t, col);
  C.fillStyle = g;
  C.fillRect(-4000, -4000, 8000, 8000);
  C.restore();
  C.save();
  C.setTransform(1, 0, 0, 1, 0, 0);
  C.globalCompositeOperation = "destination-in";
  C.drawImage(before, 0, 0);
  C.restore();
}

/** A soft dark patch where something stands on something else, darkest right at the foot. */
export function contact(L, x, y, rx, ry, a = 0.6) {
  const { C } = L;
  C.save();
  for (const [grow, soft, k] of [[1.1, 7, 0.75], [0.8, 3, 0.8]]) {
    C.filter = `blur(${soft * 1.5}px)`;
    C.fillStyle = `rgba(10,11,22,${a * k})`;
    C.beginPath();
    C.ellipse(x, y, rx * grow, ry * grow, 0, 0, TAU);
    C.fill();
  }
  C.restore();
}
