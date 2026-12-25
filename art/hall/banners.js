// The three banners, blank: the page writes the team on each, so the cloth stays dark enough for pale letters. The top is cut straight, because it hangs behind its pole.

import { hatch, layer, mix, pen, puddle, quad, rgba, trace, wash } from "../castle/tools.js";
import { paintLayer } from "../castle/watercolour.js";

const size = [330, 640];
const cloths = {
  first: { base: "#5c2a2b", seed: 11, tail: 58, lean: 5 },
  second: { base: "#26385a", seed: 22, tail: 44, lean: -6 },
  third: { base: "#3f2f52", seed: 33, tail: 50, lean: 4 },
};

export function bannerPicture(scale, name) {
  const { base, seed, tail, lean } = cloths[name];
  const [w, h] = size;
  const L = layer(scale, seed, size);
  const { C, R } = L;
  const x0 = 12;
  const x1 = w - 12;
  const foot = h - 18;
  const left = quad([x0 + 4, -20], [x0 - 5, h * 0.5], [x0 + lean, foot], 18);
  const right = quad([x1 - 4, -20], [x1 + 5, h * 0.5], [x1 + lean, foot - 8], 18);
  const mid = [w / 2 + lean, foot - tail];
  const hem = [...quad([x0 + lean, foot], [w * 0.28, foot - tail * 0.35], mid, 8), ...quad(mid, [w * 0.72, foot - tail * 0.45], [x1 + lean, foot - 8], 8).slice(1)];
  const cloth = [...left, ...hem.slice(1), ...right.slice().reverse()];
  wash(L, cloth, base, { blots: 3, size: 0.5, warm: 0.5, lit: 0.1, dark: 0.3 });
  C.save();
  trace(C, cloth);
  C.clip();
  for (let k = 0; k < 16; k++) puddle(L, R.r(x0, x1), R.r(0, h), R.r(40, 90), R.r(50, 120), R.pick([mix(base, "#0f1020", 0.45), mix(base, "#d9a58a", 0.12), mix(base, "#3a2a4a", 0.4)]), 0.2);
  // folds: long soft gutters, each with a lit lip
  for (const [u, s] of [[0.07, 1], [0.2, 0.5], [0.8, 0.55], [0.93, 1]]) {
    const x = x0 + (x1 - x0) * u;
    const run = (dx, wide, col, a) => {
      for (let g = 0; g < 5; g++) {
        const half = wide * (0.4 + g * 0.2);
        C.fillStyle = rgba(col, a / 5);
        trace(C, [[x + dx - half, -10], [x + dx + half, -10], ...quad([x + dx + half, 0], [x + dx + half * R.r(0.6, 1.5), h * 0.5], [x + dx + lean + half * R.r(0.4, 1), h], 8), [x + dx + lean - half * R.r(0.4, 1), h], ...quad([x + dx + lean - half, h], [x + dx - half * R.r(0.6, 1.5), h * 0.5], [x + dx - half, 0], 8)]);
        C.fill();
      }
    };
    run(0, 13 * s + 5, "#0d0e1c", 0.85 * s);
    run(17, 9, mix(base, "#e6b99c", 0.4), 0.3 * s);
    pen(L, quad([x, -10], [x + R.r(-4, 4), h * 0.4], [x + lean + R.r(-4, 4), h * R.r(0.6, 0.94)], 12), 1.2, { passes: 1, a: 0.7 * Math.min(1, s + 0.2), gap: 0.12 });
  }
  C.restore();
  hatch(L, cloth, 0.86, 7, 0.4, 1);
  // a woven border, worn away in places
  const inset = (d) => [...left.map(([x, y]) => [x + d, y]), ...hem.slice(1, -1).map(([x, y]) => [x, y - d * 1.15]), ...right.slice().reverse().map(([x, y]) => [x - d, y])];
  C.strokeStyle = rgba(mix(base, "#e9dcc0", 0.5), 0.75);
  C.lineWidth = 4.5;
  C.beginPath();
  inset(17).forEach((p, i) => (i ? C.lineTo(...p) : C.moveTo(...p)));
  C.stroke();
  for (const d of [13, 21]) pen(L, inset(d), 1, { passes: 1, a: 0.75, gap: 0.06, wob: 0.6 });
  // the border thread
  const thread = inset(17);
  for (let k = 1; k < thread.length - 1; k++) {
    const [p, q] = [thread[k], thread[k + 1]];
    for (let t = 0; t < 1; t += 0.34) {
      const [x, y] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      pen(L, [[x - 3, y - 3], [x + 3, y + 3]], 0.9, { passes: 1, a: 0.6, wob: 0.2, gap: 0 });
    }
  }
  pen(L, left, 2);
  pen(L, right, 2.5);
  pen(L, hem, 2.3);
  // frayed threads at the two points
  for (const [x, y] of [hem[0], hem[hem.length - 1]]) for (let k = 0; k < 5; k++) pen(L, [[x + R.r(-5, 5), y - 3], [x + R.r(-8, 8), y + R.r(5, 14)]], 1, { passes: 1, gap: 0 });
  return paintLayer(L, scale, { edge: 1.3, loose: 0.5 });
}
