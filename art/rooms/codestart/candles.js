// Plain, crooked candles hanging from the roof beams, and the light they and the storm give.
// Each one is painted by itself, because each one moves.

import { mix, pen, quad, rgba, trace } from "../../castle/tools.js";
import { NIGHT, outline, paint, run } from "./brush.js";
import { glass, leads, opening, WALL } from "./hall.js";
import { face, at, layer, size } from "./space.js";
import { beamAt, pools, STAGE, STANDS, stand } from "./stage.js";

const WAX = "#cdb994";
const IRON = "#2c2b38";
const mid = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** `beam` is which roof beam it hangs from, `v` where along that beam, `h` how high its foot is. All in metres. */
export const CANDLES = [
  { id: "far", beam: 2, v: 5.05, h: 3.05, long: 0.34, bend: 0.022, drips: 2 },
  { id: "wall", beam: 3, v: 7.05, h: 2.98, long: 0.3, bend: -0.022, drips: 3 },
  { id: "hoop", beam: 3, v: 5.35, h: 3.2, hoop: 0.36 },
  { id: "window", beam: 4, v: 5.62, h: 2.98, long: 0.38, bend: 0.026, drips: 3 },
  { id: "near", beam: 4, v: 2.02, h: 3.0, long: 0.3, bend: -0.024, drips: 4 },
].map((c) => {
  const { u, h: top } = beamAt(c.beam, c.v);
  const px = size(u, c.v);
  return { ...c, u, px, top: at(u, c.v, top), foot: at(u, c.v, c.h) };
});

/** One candle standing at (x, y), `m` units per metre. Returns the middle of its flame. */
function candle(L, x, y, m, { long, bend, drips }, seed) {
  const { C, I } = L;
  const R = L.R;
  const w = 0.043 * m;
  const tall = long * m;
  const lean = bend * m;
  const line = (k, side) => {
    const swell = 1 + 0.16 * Math.sin(k * 7 + seed) + (k < 0.12 ? 0.5 * (1 - k / 0.12) : 0) - k * 0.1;
    return [x + side * w * swell + lean * Math.sin(k * 2.6) * 1.2 + lean * 0.5 * k, y - tall * k];
  };
  const ks = Array.from({ length: 13 }, (_, i) => i / 12);
  const left = ks.map((k) => line(k, -1));
  const right = ks.map((k) => line(k, 1));
  const lip = [mid(left[12], right[12], 0.3), mid(left[12], right[12], 0.7)].map(([a, b], i) => [a, b + (i ? 0.012 : 0.02) * m]);
  const body = [...left, ...lip, ...right.slice().reverse()];
  paint(L, body, WAX, { blots: 5, warm: 0.7, size: 1.2 });
  const g = C.createLinearGradient(0, y - tall, 0, y);
  for (const [k, col, a] of [[0, "#ffe3a0", 0.95], [0.22, "#efc583", 0.7], [0.6, "#a98d70", 0.3], [1, "#5b4c4c", 0.6]]) g.addColorStop(k, rgba(col, a));
  C.fillStyle = g;
  trace(C, body);
  C.fill();
  run(L, body, [x - w, y], [x + w, y], [[0, NIGHT, 0], [0.55, NIGHT, 0.05], [1, NIGHT, 0.36]]);
  const pw = Math.max(1.1, m / 150);
  pen(L, left, 1.5 * pw, { wob: 0.5, gap: 0.02 });
  pen(L, right, 2 * pw, { wob: 0.5, gap: 0.02 });
  pen(L, [left[12], ...lip, right[12]], 1.2 * pw, { passes: 1, wob: 0.3 });
  // wax that has run down and set
  for (let i = 0; i < drips; i++) {
    const side = i % 2 ? 1 : -1;
    const k0 = R.r(0.9, 1);
    const k1 = R.r(0.2, 0.7);
    const n = 8;
    const run_ = Array.from({ length: n + 1 }, (_, j) => line(k0 + ((k1 - k0) * j) / n, side * (0.72 + 0.2 * Math.sin(i * 3))));
    const fat = 0.011 * m;
    const [ex, ey] = run_[n];
    C.strokeStyle = rgba(mix("#e9cd96", WAX, 1 - k1), 0.95);
    C.lineWidth = fat * 1.5;
    C.beginPath();
    run_.forEach((p, j) => (j ? C.lineTo(...p) : C.moveTo(...p)));
    C.stroke();
    C.fillStyle = C.strokeStyle;
    C.beginPath();
    C.ellipse(ex, ey, fat, fat * 1.7, 0, 0, 7);
    C.fill();
    pen(L, run_.map(([a, b]) => [a + side * fat * 0.8, b]), 1 * pw, { passes: 1, wob: 0.2, a: 0.8 });
    I.strokeStyle = "rgba(255,255,255,.8)";
    I.lineWidth = pw;
    I.beginPath();
    I.ellipse(ex, ey, fat, fat * 1.7, 0, -0.4, 3.4);
    I.stroke();
  }
  const [wx, wy] = mid(left[12], right[12], 0.5);
  pen(L, [[wx, wy + 0.01 * m], [wx + 0.004 * m, wy - 0.03 * m]], 1.7 * pw, { passes: 1, wob: 0, gap: 0 });
  flame(L, wx + 0.004 * m, wy - 0.012 * m, 0.13 * m, seed);
  return [wx, wy - 0.07 * m];
}

function flame(L, x, y, h, seed) {
  const { C } = L;
  const tip = Math.sin(seed * 2.1) * h * 0.13;
  const leaf = (k, dy = 0) => [
    ...quad([x - h * 0.03, y - dy], [x - h * 0.34 * k, y - h * 0.24 - dy], [x + tip, y - h * k - dy], 9),
    ...quad([x + tip, y - h * k - dy], [x + h * 0.26 * k, y - h * 0.34 - dy], [x + h * 0.03, y - dy], 9),
  ];
  for (const [k, dy, col] of [[1, 0, "#e8923a"], [0.8, h * 0.05, "#ffce6b"], [0.5, h * 0.09, "#fff0c4"]]) {
    C.fillStyle = col;
    trace(C, leaf(k, dy));
    C.fill();
  }
  pen(L, leaf(1.04).slice(10, 17), Math.max(0.8, h / 34), { passes: 1, a: 0.5, wob: 0.2 });
}

const thread = (L, a, b, w) => pen(L, quad(a, [(a[0] + b[0]) / 2 + 0.6, (a[1] + b[1]) / 2], b, 14), w, { passes: 1, wob: 0.25, gap: 0, a: 0.95 });

/** Paints one candle, or a hoop of three, at its place on the page. Returns its layer, its box and its flames. */
export function paintCandle(c, scale) {
  const L = layer(scale, 200 + CANDLES.indexOf(c) * 7);
  const { C } = L;
  const [x, y] = c.foot;
  const m = c.px;
  const pw = Math.max(1.1, m / 150);
  const flames = [];
  const dish = (dx, dy, r) => {
    const p = [...quad([dx - r, dy], [dx, dy - r * 0.32], [dx + r, dy], 8), ...quad([dx + r, dy], [dx, dy + r * 1.05], [dx - r, dy], 8)];
    paint(L, p, IRON, { blots: 2 });
    outline(L, p, 1.6 * pw, { wob: 0.3 });
    return p;
  };
  // the wires must show against the dark roof, so they carry a thin line of light
  const wire = (a, b) => {
    C.strokeStyle = "rgba(142,132,122,.9)";
    C.lineWidth = 1.5 * pw;
    C.beginPath();
    C.moveTo(a[0] - pw, a[1]);
    C.lineTo(b[0] - pw, b[1]);
    C.stroke();
    thread(L, a, b, 1.2 * pw);
  };
  let half;
  if (c.hoop) {
    const rx = c.hoop * m;
    const ry = rx * 0.17;
    const hook = [x, y - 0.74 * m];
    wire(c.top, hook);
    const ring = (dy, from, to) => Array.from({ length: 19 }, (_, i) => {
      const t = from + ((to - from) * i) / 18;
      return [x + rx * Math.cos(t), y + ry * Math.sin(t) + dy + rx * 0.05 * Math.cos(t)];
    });
    const band = (from, to, col) => {
      const p = [...ring(0, from, to), ...ring(0.055 * m, from, to).reverse()];
      paint(L, p, col, { blots: 3 });
      outline(L, p, 1.6 * pw, { wob: 0.4 });
    };
    // seen from below: the far side of the hoop is lower, and hidden behind the near side
    band(0, Math.PI, "#1d1c28");
    const spots = [[0.12, 0.3, 0.02, 3], [1.9, 0.22, -0.02, 1], [3.55, 0.35, 0.016, 5]];
    wire(hook, [x - rx * 0.97, y - rx * 0.05]);
    wire(hook, [x + rx * 0.98, y + rx * 0.05]);
    for (const [t, long, bend, seed] of spots) {
      const px = x + rx * 0.9 * Math.cos(t);
      const py = y + ry * Math.sin(t) + rx * 0.05 * Math.cos(t);
      dish(px, py + 2, 0.062 * m);
      flames.push(candle(L, px, py, m, { long, bend, drips: 2 }, seed));
    }
    band(Math.PI, Math.PI * 2, "#3a3843");
    wire(hook, [x + rx * 0.2, y - ry * 0.9]);
    pen(L, [[hook[0] - 0.02 * m, hook[1]], [hook[0], hook[1] - 0.05 * m], [hook[0] + 0.02 * m, hook[1]], [hook[0], hook[1] + 0.02 * m]], 1.8 * pw, { passes: 1, wob: 0.2 });
    half = rx + 0.1 * m;
  } else {
    const r = 0.1 * m;
    const ring = [x + c.bend * m * 0.4, y - (c.long + 0.34) * m];
    wire(c.top, ring);
    wire(ring, [x - r * 0.96, y]);
    dish(x, y + 1, r);
    flames.push(candle(L, x, y, m, c, c.v * 3));
    wire(ring, [x + r * 0.96, y]);
    C.fillStyle = "#17161f";
    C.beginPath();
    C.arc(ring[0], ring[1], 2.4 * pw, 0, 7);
    C.fill();
    // a drop of wax under the dish
    pen(L, [[x + r * 0.2, y + r * 0.5], [x + r * 0.22, y + r * 0.95]], 2 * pw, { passes: 1, wob: 0 });
    half = r + 8;
  }
  const up = Math.max(-26, Math.floor(c.top[1] - 3));
  const x0 = Math.min(x - half, c.top[0] - 4);
  const x1 = Math.max(x + half, c.top[0] + 4);
  const box = [x0, up, x1 - x0, y + 0.13 * m - up].map(Math.round);
  return { L, box, flames };
}

// ---- light ------------------------------------------------------------------------------------

/** Candlelight as a loose, uneven pool. One picture serves every candle. */
export function paintHalo(size) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  const r = size / 2;
  const q = g.createRadialGradient(r, r, 0, r, r, r * 0.98);
  for (const [k, a] of [[0, 0.5], [0.12, 0.34], [0.3, 0.19], [0.55, 0.085], [0.8, 0.025], [1, 0]]) q.addColorStop(k, `rgba(255,176,88,${a})`);
  g.fillStyle = q;
  g.fillRect(0, 0, size, size);
  return c;
}

/** What the storm adds when it brightens: the panes of one window, and the stone beside them. */
export function paintPanes(o, scale) {
  const L = layer(scale, 5);
  const { C } = L;
  const panes = glass(o);
  const near = opening(o).map((p) => at(...p));
  C.fillStyle = "rgba(170,190,212,.30)";
  trace(C, near);
  C.fill();
  C.save();
  trace(C, panes);
  C.clip();
  C.globalCompositeOperation = "copy";
  const [, y0] = panes[Math.floor(panes.length / 2)];
  const [, y1] = panes[0];
  const g = C.createLinearGradient(0, y0, 0, y1);
  for (const [k, a] of [[0, 0.3], [0.5, 0.52], [0.8, 0.66], [1, 0.34]]) g.addColorStop(k, `rgba(196,212,226,${a})`);
  C.fillStyle = g;
  C.fillRect(0, 0, 1960, 1110);
  C.restore();
  C.globalCompositeOperation = "destination-out";
  C.lineWidth = (3.4 * size(o.u, WALL)) / 130;
  for (const bar of [...leads(o, L.R), [...panes, panes[0]]]) {
    C.beginPath();
    bar.forEach((p, i) => (i ? C.lineTo(...p) : C.moveTo(...p)));
    C.stroke();
  }
  const xs = near.map((p) => p[0]);
  const ys = near.map((p) => p[1]);
  const box = [Math.min(...xs) - 4, Math.min(...ys) - 4, Math.max(...xs) - Math.min(...xs) + 8, Math.max(...ys) - Math.min(...ys) + 8].map(Math.round);
  return { L, box };
}

/** The same light where it lands on the stage, with the stands left out of it. */
export function paintSpill(scale) {
  const L = layer(scale, 6);
  const { C } = L;
  const { u0, u1, v0, v1, h } = STAGE;
  C.save();
  trace(C, face([[u0, v0, h], [u1, v0, h], [u1, v1, h], [u0, v1, h]], 14));
  C.clip();
  for (const p of pools()) for (const [w, a] of [[1, 0.13], [10, 0.05], [22, 0.04]]) {
    C.fillStyle = C.strokeStyle = `rgba(186,172,158,${a})`;
    C.lineWidth = w;
    trace(C, p);
    C.fill();
    C.stroke();
  }
  C.restore();
  const stands = layer(scale, 6);
  for (const s of STANDS) stand(stands, s);
  C.setTransform(1, 0, 0, 1, 0, 0);
  C.globalCompositeOperation = "destination-out";
  C.drawImage(stands.color, 0, 0);
  const a = at(u1, v1, h);
  const b = at(u0, v0, h);
  const c = at(u0, v1, h);
  const box = [at(u1, v0, h)[0] - 6, a[1] - 8, c[0] - at(u1, v0, h)[0] + 12, b[1] - a[1] + 16].map(Math.round);
  return { L, box };
}
