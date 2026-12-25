// Pen and brush. Each layer has a colour canvas (washes) and an ink canvas (white = ink).
// Units: 1920 x 1080, y down. Everything is seeded, so the same code always paints the same picture.

export const W = 1920;
export const H = 1080;
export const WATER = 806;
export const TAU = Math.PI * 2;

export function rng(seed) {
  let s = seed >>> 0;
  const f = () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.r = (a, b) => a + (b - a) * f();
  f.pick = (a) => a[Math.floor(f() * a.length)];
  f.gauss = () => (f() + f() + f() + f() - 2) / 1.15;
  return f;
}

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => {
  const q = hex(b);
  return "#" + hex(a).map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, "0")).join("");
};
export const rgba = (h, a) => `rgba(${hex(h).join(",")},${a})`;

export function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = Math.round(w);
  c.height = Math.round(h);
  return c;
}

export function layer(scale, seed, [w, h] = [W, H]) {
  const color = canvas(w * scale, h * scale);
  const ink = canvas(w * scale, h * scale);
  const C = color.getContext("2d");
  const I = ink.getContext("2d", { alpha: false });
  I.fillStyle = "#000";
  I.fillRect(0, 0, ink.width, ink.height);
  C.scale(scale, scale);
  I.scale(scale, scale);
  I.lineCap = I.lineJoin = C.lineJoin = "round";
  // `at` maps local units to the page, for windows drawn inside a moved group.
  return { color, ink, C, I, size: [w, h], R: rng(seed), at: (x, y) => [x, y, 1] };
}

/** Draw a group moved and scaled about (px, py). */
export function group(L, { px, py, s, dx = 0, dy = 0 }, draw) {
  for (const c of [L.C, L.I]) {
    c.save();
    c.translate(px + dx, py + dy);
    c.scale(s, s);
    c.translate(-px, -py);
  }
  const before = L.at;
  L.at = (x, y) => [px + dx + (x - px) * s, py + dy + (y - py) * s, s];
  draw();
  L.at = before;
  L.C.restore();
  L.I.restore();
}

// ---- lines ------------------------------------------------------------------------------------

export function densify(pts, step) {
  const out = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step));
    for (let k = 0; k < n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  out.push(pts[pts.length - 1]);
  return out;
}

/** A scratchy dip-pen line: it swells, wobbles, skips, and sometimes overshoots its corner. */
export function pen(L, pts, w = 1.5, o = {}) {
  const { I, R } = L;
  const { wob = 1, a = 1, passes = 2, gap = 0.03, over = 0 } = o;
  let line = pts;
  if (over && R() < 0.7) {
    const [p, q] = pts.slice(-2);
    const d = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const e = R.r(0.3, 1) * over;
    line = [...pts, [q[0] + ((q[0] - p[0]) / d) * e, q[1] + ((q[1] - p[1]) / d) * e]];
  }
  const d = densify(line, 6);
  for (let p = 0; p < passes; p++) {
    const ph = R() * 50;
    const ph2 = R() * 50;
    const off = p ? R.r(-1.4, 1.4) : 0;
    const al = p ? a * 0.45 : a;
    let prev = null;
    let lift = 0;
    for (let i = 0; i < d.length; i++) {
      const q = [
        d[i][0] + (Math.sin(i * 0.55 + ph) * 0.5 + Math.sin(i * 0.17 + ph2) * 1.1) * wob + off,
        d[i][1] + (Math.cos(i * 0.48 + ph2) * 0.5 + Math.sin(i * 0.21 + ph) * 0.9) * wob + off * 0.6,
      ];
      if (lift > 0) lift--;
      else if (R() < gap) lift = 1 + Math.floor(R() * 2);
      if (prev && !lift) {
        I.strokeStyle = `rgba(255,255,255,${al * R.r(0.7, 1)})`;
        I.lineWidth = w * (p ? 0.55 : 1) * (0.5 + 0.75 * Math.abs(Math.sin(i * 0.23 + ph)));
        I.beginPath();
        I.moveTo(prev[0], prev[1]);
        I.lineTo(q[0], q[1]);
        I.stroke();
      }
      prev = q;
    }
  }
}

export const trace = (c, pts) => {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
  c.closePath();
};
export const bounds = (pts) => {
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
};
export const quad = (a, c, b, n = 12) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
  });
export const arc = (x0, x1, y, bulge) => quad([x0, y], [(x0 + x1) / 2, y - bulge * 2], [x1, y], 10);

// ---- washes -----------------------------------------------------------------------------------

/** Push every edge of a polygon about, a few times over: the outline of a wet puddle. */
function deform(R, pts, rounds, amount) {
  let p = pts;
  for (let k = 0; k < rounds; k++) {
    const next = [];
    for (let i = 0; i < p.length; i++) {
      const a = p[i];
      const b = p[(i + 1) % p.length];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      next.push(a, [(a[0] + b[0]) / 2 + R.gauss() * len * amount, (a[1] + b[1]) / 2 + R.gauss() * len * amount]);
    }
    p = next;
  }
  return p;
}

/** A puddle of colour with no clean outline: many thin glazes, each with its own edge. */
export function puddle(L, x, y, rx, ry, col, a, glazes = 9) {
  const { C, R } = L;
  const n = 9;
  const turn = R() * TAU;
  const base = deform(R, Array.from({ length: n }, (_, i) => {
    const t = turn + (i / n) * TAU;
    const r = R.r(0.6, 1.1);
    return [x + Math.cos(t) * rx * r, y + Math.sin(t) * ry * r];
  }), 2, 0.22);
  C.fillStyle = rgba(col, a / glazes * 1.7);
  for (let g = 0; g < glazes; g++) {
    trace(C, deform(R, base, 2, 0.28));
    C.fill();
  }
}

const WARM = "#b98463";
const COOL = "#233358";
const VIOLET = "#56406a";
const MOSS = "#46594c";

/** One shape, wetted. The last of the sunset lights its left side, and the right side falls into shadow. */
export function wash(L, pts, base, o = {}) {
  const { C, R } = L;
  const [x0, y0, x1, y1] = bounds(pts);
  const w = x1 - x0;
  const h = y1 - y0;
  const { lit = 0.42, dark = 0.62, blots = 7, warm = 0.3, fade = 0, size = 0.8, pale = true } = o;
  L.I.fillStyle = "#000";
  trace(L.I, pts);
  L.I.fill();
  C.save();
  trace(C, pts);
  C.clip();
  C.fillStyle = base;
  C.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
  for (let i = 0; i < blots; i++) {
    const c = mix(base, R() < warm ? R.pick([WARM, "#8d5f58", "#8a745c"]) : R.pick([COOL, VIOLET, MOSS, "#171d33", pale ? "#75849d" : COOL]), 0.5);
    const r = Math.max(8, Math.min(w, h) * R.r(0.3, 1) * size);
    puddle(L, R.r(x0, x1), R.r(y0, y1), r, r * R.r(0.7, 2.2), c, R.r(0.16, 0.42));
  }
  let g = C.createLinearGradient(x0, 0, x1, 0);
  g.addColorStop(0, rgba(mix(base, "#c99a78", 0.8), lit * 1.15));
  g.addColorStop(0.34, rgba(mix(base, "#c99a78", 0.8), lit * 0.4));
  g.addColorStop(0.52, rgba("#10131f", dark * 0.12));
  g.addColorStop(0.7, rgba("#10131f", dark * 0.7));
  g.addColorStop(1, rgba("#10131f", dark));
  C.fillStyle = g;
  C.fillRect(x0 - 2, y0 - 2, w + 4, h + 4);
  // paint that ran before it dried
  for (let i = 0, n = Math.min(22, w / 6); i < n; i++) {
    const sx = R.r(x0, x1);
    const sy = R.r(y0, y1);
    C.strokeStyle = rgba(R() < 0.35 ? "#a49c97" : "#11162a", R.r(0.04, 0.14));
    C.lineWidth = R.r(1, 5);
    C.beginPath();
    C.moveTo(sx, sy);
    C.lineTo(sx + R.r(-2, 2), sy + R.r(12, 60));
    C.stroke();
  }
  if (fade) {
    g = C.createLinearGradient(0, y1 - fade, 0, y1);
    g.addColorStop(0, "rgba(116,118,140,0)");
    g.addColorStop(1, "rgba(116,118,140,.5)");
    C.fillStyle = g;
    C.fillRect(x0, y1 - fade, w, fade);
  }
  C.restore();
}

export function hatch(L, pts, from = 0.6, gap = 5, a = 0.5, ang = 0.9) {
  const { I, R } = L;
  const [x0, y0, x1, y1] = bounds(pts);
  const w = x1 - x0;
  I.save();
  trace(I, pts);
  I.clip();
  for (let y = y0 - 10; y < y1 + 10; y += gap * R.r(0.6, 1.5)) {
    if (R() < 0.15) continue;
    const s = x0 + w * (from + R.r(-0.1, 0.16));
    const e = x1 + 2;
    I.strokeStyle = `rgba(255,255,255,${a * R.r(0.45, 1)})`;
    I.lineWidth = R.r(0.6, 1.25);
    I.beginPath();
    I.moveTo(s, y + (e - s) * ang * 0.5);
    I.quadraticCurveTo((s + e) / 2, y + R.r(-1.5, 1.5) + (e - s) * ang * 0.12, e, y - (e - s) * ang * 0.25);
    I.stroke();
  }
  I.restore();
}

export function stones(L, x0, y0, x1, y1, n, a = 0.5) {
  const { R } = L;
  for (let i = 0; i < n; i++) {
    const x = R.r(x0, x1);
    const y = R.r(y0, y1);
    const w = R.r(5, 11);
    const h = R.r(3, 5);
    const p = R() < 0.5 ? [[x, y], [x + w, y], [x + w, y + h]] : [[x, y + h], [x, y], [x + w, y]];
    pen(L, p, 0.85, { passes: 1, a, wob: 0.4 });
  }
}
