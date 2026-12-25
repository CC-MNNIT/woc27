// The castle's pen and brush, lit by the candle in this room. Same line, same puddles.

import { bounds, canvas, layer, mix, puddle, rgba, trace } from "../../castle/tools.js";
import { paintLayer } from "../../castle/watercolour.js";
import { EYE, F, shade, VP } from "./space.js";

/** What every layer covers: the page and a margin, because the layers shift. */
export const VIEW = [-40, -30, 2000, 1140];
// The castle's canvases are exactly one page big, so the page and its margin are painted a little smaller to fit.
const FIT = 1080 / VIEW[3];

export function roomLayer(scale, seed) {
  const L = layer(scale, seed);
  for (const c of [L.C, L.I]) {
    c.scale(FIT, FIT);
    c.translate(-VIEW[0], -VIEW[1]);
  }
  return L;
}

/** The finished watercolour of a layer, `scale` pixels to a unit. `view` is in page units. */
export function finish(L, scale, look, { view = VIEW, grain = 0 } = {}) {
  const [x, y, w, h] = view;
  return paintLayer(L, scale / FIT, look, { view: [(x - VIEW[0]) * FIT, (y - VIEW[1]) * FIT, w * FIT, h * FIT], grain });
}

const parts = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** Bright paint stops short of white and keeps its hue: a page beside a candle is cream, not lemon. */
const settle = (rgb) => {
  const top = Math.max(...rgb);
  if (top < 190) return rgb;
  const k = (190 + 52 * (1 - Math.exp((190 - top) / 90))) / top;
  return rgb.map((v) => v * k);
};
const inLight = (rgb, k) => settle(rgb.map((v, i) => v * k[i]));
/** The colour of paint `base` in light `k`. */
export const lit = (base, k) => "#" + inLight(parts(base), k).map((v) => Math.round(v).toString(16).padStart(2, "0")).join("");

/** Fills with candlelight worked out for every spot of a flat surface through point `p` facing `n`. */
export function lightFill(L, pts, base, { p, n }, o = {}) {
  const [x0, y0, x1, y1] = bounds(pts);
  const step = o.step ?? 7;
  const w = Math.max(2, Math.ceil((x1 - x0) / step) + 1);
  const h = Math.max(2, Math.ceil((y1 - y0) / step) + 1);
  const small = canvas(w, h);
  const c = small.getContext("2d");
  const image = c.createImageData(w, h);
  const rgb = parts(base);
  const lead = p[0] * n[0] + (p[1] - EYE) * n[1] + p[2] * n[2];
  for (let j = 0; j < h; j++) {
    for (let i = 0; i < w; i++) {
      const sx = x0 + ((i + 0.5) / w) * (x1 - x0);
      const sy = y0 + ((j + 0.5) / h) * (y1 - y0);
      const ray = [(sx - VP[0]) / F, -(sy - VP[1]) / F, 1];
      const z = lead / (ray[0] * n[0] + ray[1] * n[1] + ray[2] * n[2]);
      const k = shade([ray[0] * z, EYE + ray[1] * z, z], n, o);
      image.data.set([...inLight(rgb, k), 255], (j * w + i) * 4);
    }
  }
  c.putImageData(image, 0, 0);
  L.C.imageSmoothingEnabled = true;
  L.C.imageSmoothingQuality = "high";
  L.C.drawImage(small, x0 - 1, y0 - 1, x1 - x0 + 2, y1 - y0 + 2);
}

const TINTS = ["#8d5f58", "#56406a", "#233358", "#46594c", "#171d33", "#8a745c"];

/** Clips paint and ink to a shape, and clears the ink under it. */
export function inside(L, pts, draw) {
  L.I.fillStyle = "#000";
  trace(L.I, pts);
  L.I.fill();
  for (const c of [L.C, L.I]) {
    c.save();
    trace(c, pts);
    c.clip();
  }
  draw(bounds(pts));
  L.C.restore();
  L.I.restore();
}

/** One flat surface: candlelight, then uneven pigment dropped in while it was wet. */
export function face(L, pts, base, plane, o = {}) {
  const { R } = L;
  inside(L, pts, ([x0, y0, x1, y1]) => {
    lightFill(L, pts, base, plane, o);
    const w = x1 - x0;
    const h = y1 - y0;
    for (let i = 0; i < (o.blots ?? 5); i++) {
      const r = Math.max(7, Math.min(w, h) * R.r(0.25, 0.8));
      puddle(L, R.r(x0, x1), R.r(y0, y1), r * R.r(0.8, 2), r, mix(base, R.pick(TINTS), 0.6), R.r(0.05, 0.16) * (o.wet ?? 1), 7);
      puddle(L, R.r(x0, x1), R.r(y0, y1), r * R.r(0.8, 2), r, "#0b0d18", R.r(0.05, 0.2) * (o.wet ?? 1), 7);
    }
    o.then?.([x0, y0, x1, y1]);
  });
}

/** Paint with no light worked out: for small things whose light is known. */
export function dab(L, pts, colour, a = 1) {
  if (a === 1) {
    L.I.fillStyle = "#000";
    trace(L.I, pts);
    L.I.fill();
  }
  L.C.fillStyle = rgba(colour, a);
  trace(L.C, pts);
  L.C.fill();
}

/** A soft shadow where one thing rests on or stands before another. */
export function shadow(L, pts, a, soft = 10, dx = 0, dy = 0, colour = "#07080f") {
  const { C } = L;
  C.save();
  C.filter = `blur(${soft * C.getTransform().a}px)`;
  C.fillStyle = rgba(colour, a);
  trace(C, pts.map(([x, y]) => [x + dx, y + dy]));
  C.fill();
  C.restore();
}

export function stroke(L, pts, colour, w, a = 1) {
  const { C } = L;
  C.strokeStyle = rgba(colour, a);
  C.lineWidth = w;
  C.lineCap = "round";
  C.beginPath();
  pts.forEach((p, i) => (i ? C.lineTo(p[0], p[1]) : C.moveTo(p[0], p[1])));
  C.stroke();
}

/** Darkens the whole layer by a gradient, without painting outside what is there. */
export function dim(L, gradient, how = "source-atop") {
  const { C } = L;
  C.save();
  C.globalCompositeOperation = how;
  C.fillStyle = gradient;
  C.fillRect(VIEW[0], VIEW[1], VIEW[2], VIEW[3]);
  C.restore();
}
