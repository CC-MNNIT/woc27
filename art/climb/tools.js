// What the pieces between the rooms share. Paint goes on in plain daylight, and the lamp is laid over it at the end.

import { canvas, hatch, layer, mix, pen, puddle, rgba, stones, trace, wash } from "../castle/tools.js";
import { paintLayer } from "../castle/watercolour.js";

export const loop = (p) => [...p, p[0]];
export const IRON = "#4a4754";

/** A layer that covers `box` (x, y, width, height), so it can be painted in the coordinates of the whole piece. */
export function sheet(scale, seed, box) {
  const L = layer(Math.max(1.4, scale), seed, [box[2], box[3]]);
  for (const c of [L.C, L.I]) c.translate(-box[0], -box[1]);
  L.box = box;
  return L;
}

/** Paper grain is baked in, a little weaker than on the castle: nothing adds it later. */
export function finish(L, scale, look = {}) {
  const painted = paintLayer(L, scale, { edge: 1.15, loose: 0.6, ...look }, { view: [0, 0, L.box[2], L.box[3]], grain: 0.55 });
  const out = canvas(painted.width, painted.height);
  const c = out.getContext("2d");
  c.drawImage(painted, 0, 0);
  c.scale(scale, scale);
  c.translate(-L.box[0], -L.box[1]);
  return { out, c, box: L.box };
}

/** Multiplies the paint by the light that falls on it: `dark` everywhere, and each lamp [x, y, reach, colour, strength, flat]. */
export function light({ c, box }, dark, lamps) {
  const map = canvas(box[2] / 4, box[3] / 4);
  const m = map.getContext("2d");
  m.scale(0.25, 0.25);
  m.translate(-box[0], -box[1]);
  m.fillStyle = dark;
  m.fillRect(...box);
  m.globalCompositeOperation = "lighter";
  for (const [x, y, r, colour, k, flat = 1] of lamps) {
    m.save();
    m.translate(x, y);
    m.scale(1, flat);
    const g = m.createRadialGradient(0, 0, 0, 0, 0, r);
    for (const [t, a] of [[0, 1], [0.12, 0.8], [0.28, 0.5], [0.5, 0.23], [0.75, 0.07], [1, 0]]) g.addColorStop(t, rgba(colour, a * k));
    m.fillStyle = g;
    m.fillRect(-r, -r, r * 2, r * 2);
    m.restore();
  }
  // multiplying would also paint where there is nothing, so keep the shape
  const shape = canvas(c.canvas.width, c.canvas.height);
  shape.getContext("2d").drawImage(c.canvas, 0, 0);
  c.save();
  c.imageSmoothingQuality = "high";
  c.globalCompositeOperation = "multiply";
  c.drawImage(map, ...box);
  c.globalCompositeOperation = "destination-in";
  c.drawImage(shape, ...box);
  c.restore();
}

/** The picture with its lamp out lies over the lit one. Ink goes under its soft edges, or the lit stone would shine through them. */
export function dim(picture) {
  const ink = canvas(picture.width, picture.height);
  const i = ink.getContext("2d");
  i.drawImage(picture, 0, 0);
  i.globalCompositeOperation = "source-in";
  i.fillStyle = "#0d0c15";
  i.fillRect(0, 0, ink.width, ink.height);
  const c = picture.getContext("2d");
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "destination-over";
  for (let k = 0; k < 3; k++) c.drawImage(ink, 0, 0);
  return picture;
}

/** A round piece of a picture that covers `whole`: `box` of it, solid in the middle and gone at its rim from `hold` (0 to 1) on. */
export function spot(picture, scale, whole, [x, y, w, h], hold) {
  const out = canvas(w * scale, h * scale);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  c.drawImage(picture, whole[0] - x, whole[1] - y, whole[2], whole[3]);
  c.globalCompositeOperation = "destination-in";
  const g = c.createRadialGradient(w / 2, h / 2, (w / 2) * hold, w / 2, h / 2, w / 2);
  for (const [t, a] of [[0, 1], [0.25, 0.84], [0.5, 0.5], [0.75, 0.16], [1, 0]]) g.addColorStop(t, `rgba(0,0,0,${a})`);
  c.fillStyle = g;
  c.fillRect(0, 0, w, h);
  return out;
}

/** Only what lies inside `shapes` of a picture that covers `whole`. */
export function piece(picture, scale, whole, shapes) {
  const out = canvas(whole[2] * scale, whole[3] * scale);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  c.translate(-whole[0], -whole[1]);
  for (const shape of shapes) {
    trace(c, shape);
    c.fill();
  }
  c.globalCompositeOperation = "source-in";
  c.drawImage(picture, ...whole);
  return out;
}

/** Clears a shape out of both the paint and the ink. */
export function cut(L, path) {
  for (const c of [L.C, L.I]) {
    c.save();
    trace(c, path);
    c.globalCompositeOperation = c === L.C ? "destination-out" : "source-over";
    c.fillStyle = "#000";
    c.fill();
    c.restore();
  }
}

/** One dressed stone: its own tone, a lit top edge, a dark lower one, and chisel marks. */
export function stone(L, p, tone, o = {}) {
  const { C, R } = L;
  wash(L, p, tone, { blots: 5, lit: 0.16, dark: 0.22, warm: 0.45, ...o });
  const [a, b, c, d] = p;
  C.fillStyle = "rgba(228,214,196,.13)";
  trace(C, [a, b, [b[0], b[1] + 5], [a[0], a[1] + 5]]);
  C.fill();
  C.fillStyle = "rgba(10,9,18,.34)";
  trace(C, [d, c, [c[0], c[1] - 6], [d[0], d[1] - 6]]);
  C.fill();
  pen(L, loop(p), 1.7, { gap: 0.06, wob: 0.9, over: 3 });
  const w = Math.min(b[0] - a[0], 260);
  if (w > 60 && !o.plain) {
    stones(L, a[0] + 12, a[1] + 12, b[0] - 22, d[1] - 12, Math.round(w / 44), 0.5);
    if (R() < 0.45) hatch(L, p, 0.72, 6, 0.32);
  }
}

export const STONES = ["#7d7785", "#6d6a80", "#8a7d7c", "#746a74", "#666a84", "#857a86"];

/** A soft shadow, blurred. */
export function shadow(L, pts, a, soft, dx = 0, dy = 0) {
  const { C } = L;
  C.save();
  C.filter = `blur(${soft * C.getTransform().a}px)`;
  C.fillStyle = rgba("#07080f", a);
  trace(C, pts.map(([x, y]) => [x + dx, y + dy]));
  C.fill();
  C.restore();
}

/** A squared timber from (x0, y0) to (x1, y1), with its grain running along it. */
export function timber(L, x0, y0, x1, y1, tone = "#6d5344") {
  const { R } = L;
  const p = [[x0, y0 + R.r(-2, 2)], [(x0 + x1) / 2, y0 + R.r(-3, 3)], [x1, y0 + R.r(-2, 2)], [x1, y1 + R.r(-2, 2)], [(x0 + x1) / 2, y1 + R.r(-3, 3)], [x0, y1 + R.r(-2, 2)]];
  wash(L, p, tone, { blots: 12, warm: 0.7, lit: 0.12, dark: 0.2 });
  for (let i = 0, n = Math.round(((x1 - x0) * (y1 - y0)) / 5200); i < n; i++) {
    const x = R.r(x0, x1 - 60);
    const y = R.r(y0 + 8, y1 - 8);
    pen(L, [[x, y], [x + R.r(40, 130), y + R.r(-2, 2)], [x + R.r(140, 220), y + R.r(-3, 3)]].filter((q) => q[0] < x1 - 6), 0.9, { passes: 1, a: 0.5, gap: 0.1 });
  }
  pen(L, loop(p), 2.1, { wob: 0.9 });
  return p;
}

export { mix, puddle };
