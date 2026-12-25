// The street is painted twice: as an ink sketch on night paper, and finished. Both come from the same lines, so they
// lie exactly on top of each other, and the page only has to fade the finished one in.

import { canvas, rng, TAU, trace } from "../castle/tools.js";
import { paintLayer } from "../castle/watercolour.js";

export const copy = (picture) => {
  const out = canvas(picture.width, picture.height);
  out.getContext("2d").drawImage(picture, 0, 0);
  return out;
};

export const finished = (L, ...look) => copy(paintLayer(L, ...look));

/** Only the lines, on paper of one dark colour. A little of the shading stays, so that shapes can be told apart.
    `keep` is a part whose own colour stays, such as the board behind a logo. */
export function sketch(L, paper, scale, look, view, keep) {
  const { color } = L;
  const before = copy(color);
  const c = color.getContext("2d");
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "source-atop";
  c.globalAlpha = 0.86;
  c.fillStyle = paper;
  c.fillRect(0, 0, color.width, color.height);
  c.restore();
  if (keep) {
    c.save();
    trace(c, keep);
    c.clip();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(before, 0, 0);
    c.restore();
  }
  const out = copy(paintLayer(L, scale, { ...look, edge: 0.3, ink: 1.45 }, view));
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.globalCompositeOperation = "copy";
  c.drawImage(before, 0, 0);
  c.restore();
  return out;
}

/** Lamplight from one side, laid over a finished picture. */
export function warmed(picture, scale, [x, y], r, k) {
  const c = picture.getContext("2d");
  c.save();
  c.scale(scale, scale);
  c.globalCompositeOperation = "source-atop";
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,190,104,${k})`);
  g.addColorStop(0.35, `rgba(240,160,84,${k * 0.55})`);
  g.addColorStop(1, "rgba(240,160,84,0)");
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
  c.restore();
  return picture;
}

/** The part of a finished picture that is within `r` of the lamp. Its edge runs like wet paint. */
export function reached(picture, scale, [x, y], r, seed) {
  const R = rng(900 + seed);
  const out = canvas(picture.width, picture.height);
  const c = out.getContext("2d");
  const soft = r * 0.1;
  c.filter = `blur(${soft * scale}px)`;
  c.scale(scale, scale);
  const waves = Array.from({ length: 5 }, (_, i) => [3 + i * 3, R() * TAU, 0.1 / (1 + i * 0.6)]);
  trace(c, Array.from({ length: 180 }, (_, i) => {
    const t = (i / 180) * TAU;
    const at = (r - soft) * waves.reduce((sum, [n, turn, a]) => sum + Math.sin(t * n + turn) * a, 1);
    return [x + Math.cos(t) * at, y + Math.sin(t) * at];
  }));
  c.fill();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.filter = "none";
  c.globalCompositeOperation = "source-in";
  c.drawImage(picture, 0, 0);
  return out;
}
