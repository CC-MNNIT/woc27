// Between the workshop and the duelling hall: a thick stone floor, cut open where a short stair climbs through it.
// Two layers, because the stairwell lies behind the cut and moves a little slower. Both are also painted with the lamp out.

import { hatch, mix, pen, puddle, quad, rgba, stones, trace, wash } from "../castle/tools.js";
import { lantern } from "../people/wall.js";
import { ring } from "../people/frames.js";
import { cut, dim, finish, IRON, light, loop, shadow, sheet, spot, stone, STONES, timber } from "./tools.js";

/** The slab itself lies between `top` and `foot`. Outside it there is only what sticks out, and shadow. */
export const FLOOR = { box: [0, 0, 1920, 1000], top: 60, foot: 940, well: [770, 0, 1060, 1000] };

const X0 = 880;
const X1 = 1720;
const SILL = 806;
const SPRING = 356;
const CROWN = 158;
const LAMP = [1128, 432, 1.55];

/** The arch over the opening, `d` units outside it. */
const arch = (d, n = 26) => {
  const mid = (X0 + X1) / 2;
  const half = (X1 - X0) / 2;
  const rise = SPRING - CROWN;
  const r = (half * half + rise * rise) / (2 * rise);
  const cy = CROWN + r;
  const a = Math.asin(half / r);
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = -a + (2 * a * i) / n;
    return [mid + Math.sin(t) * (r + d), cy - Math.cos(t) * (r + d)];
  });
};

export function paintFloor(scale, { lamp = true, candle: burning = true } = {}) {
  const L = sheet(scale, 311, FLOOR.box);
  const { C, R } = L;

  C.fillStyle = "#2a2838";
  C.fillRect(-10, FLOOR.top + 10, 1940, FLOOR.foot - FLOOR.top - 20);

  // the great stones of the floor
  let y = FLOOR.top + 62;
  for (const h of [104, 92, 118, 98, 112, 106, 100]) {
    let x = -R.r(10, 180);
    while (x < 1940) {
      const w = R.r(120, 300);
      const p = [[x + R.r(-3, 3), y + R.r(-2, 2)], [x + w + R.r(-3, 3), y + R.r(-2, 2)], [x + w + R.r(-3, 3), y + h], [x + R.r(-3, 3), y + h]];
      stone(L, p, mix(R.pick(STONES), R.pick(["#4f4b60", "#8b7a74", "#5c6078"]), R.r(0, 0.55)));
      x += w;
    }
    y += h;
  }

  // a round iron plate that holds the walls together, and water that found its way down from it
  for (const [px, py] of [[140, 482], [690, 482]]) {
    shadow(L, ring(px, py, 46, 46, 24), 0.5, 8, 6, 9);
    for (let k = 0; k < 9; k++) {
      C.strokeStyle = rgba(R() < 0.5 ? "#7a4636" : "#2a2733", R.r(0.12, 0.3));
      C.lineWidth = R.r(3, 9);
      C.beginPath();
      const x = px + R.r(-34, 34);
      C.moveTo(x, py + 24);
      C.lineTo(x + R.r(-3, 3), py + R.r(90, 230));
      C.stroke();
    }
    const plate = ring(px, py, 43, 43, 28);
    wash(L, plate, "#575463", { blots: 5, warm: 0.6 });
    pen(L, loop(plate), 2.2);
    pen(L, ring(px, py, 34, 34, 26), 1.1, { passes: 1 });
    for (const a of [0.4, 1.97, 3.54, 5.1]) {
      const [dx, dy] = [Math.cos(a), Math.sin(a)];
      const bar = [[px + dx * 40 - dy * 7, py + dy * 40 + dx * 7], [px + dx * 40 + dy * 7, py + dy * 40 - dx * 7], [px + dy * 9, py - dx * 9], [px - dy * 9, py + dx * 9]];
      wash(L, bar, IRON, { blots: 1 });
      pen(L, loop(bar), 1.5, { passes: 1 });
    }
    wash(L, ring(px, py, 11, 11, 14), "#6d6975", { blots: 1 });
    pen(L, loop(ring(px, py, 11, 11, 14)), 1.8);
  }

  const candle = niche(L, 414, 566, burning);

  // the opening: a ring of cut stones, two jambs and a worn sill
  const outer = arch(74);
  const inner = arch(0);
  shadow(L, [...outer, [X1 + 74, SILL], [X0 - 74, SILL]], 0.55, 16, 0, 6);
  const n = 13;
  for (let k = 0; k < n; k++) {
    const at = (line, t) => line[Math.round((t / n) * (line.length - 1))];
    const deep = k === 6 ? 24 : R.r(-6, 8);
    const far = arch(74 + deep);
    const p = [at(far, k), at(far, k + 1), at(inner, k + 1), at(inner, k)];
    stone(L, p, mix("#9a8f94", R.pick(STONES), R.r(0.2, 0.7)), { plain: true });
    stones(L, Math.min(p[0][0], p[3][0]) + 14, Math.min(p[0][1], p[1][1]) + 16, Math.max(p[1][0], p[2][0]) - 22, Math.max(p[2][1], p[3][1]) - 14, 2, 0.5);
  }
  for (const side of [-1, 1]) {
    const edge = side < 0 ? X0 : X1;
    let jy = SPRING;
    for (const [h, w] of [[92, 104], [84, 66], [98, 112], [82, 70], [94, 100]]) {
      const far = edge + side * w;
      const [a, b] = side < 0 ? [far, edge] : [edge, far];
      stone(L, [[a, jy], [b, jy + R.r(-1, 1)], [b, jy + h], [a, jy + h]], mix("#9a8f94", R.pick(STONES), R.r(0.2, 0.7)));
      jy += h;
    }
  }
  cut(L, [...inner, [X1, SILL], [X0, SILL]]);
  // how thick the wall is: the inner face of the left jamb and the underside of the arch catch the lamp
  const reveal = [[X0, SPRING - 6], [X0 + 26, SPRING + 8], [X0 + 26, SILL], [X0, SILL]];
  wash(L, reveal, "#8d8284", { blots: 5 });
  const under = [...inner, ...arch(-24).map(([x, y0]) => [x, y0 + 6]).reverse()];
  wash(L, under, "#6e6673", { blots: 8 });
  const right = [[X1 - 26, SPRING + 8], [X1, SPRING - 6], [X1, SILL], [X1 - 26, SILL]];
  wash(L, right, "#77707c", { blots: 5 });
  pen(L, [[X0 + 26, SILL], [X0 + 26, SPRING + 8], ...arch(-24).slice(2, -2).map(([x, y0]) => [x, y0 + 6]), [X1 - 26, SPRING + 8], [X1 - 26, SILL]], 1.7);
  pen(L, [[X0, SILL], ...inner, [X1, SILL]], 2.4);
  for (let k = 1; k < 5; k++) for (const [a, b] of [[X0, X0 + 26], [X1 - 26, X1]]) pen(L, [[a, SPRING + k * 88 - 6], [b, SPRING + k * 88 + 2]], 1.3, { passes: 1 });
  for (let x = X0 - 60; x < X1 + 60; ) {
    const w = Math.min(R.r(130, 230), X1 + 66 - x);
    const slab = [[x, SILL - 8 + R.r(-2, 2)], [x + w, SILL - 8 + R.r(-2, 2)], [x + w, SILL + 34], [x, SILL + 34]];
    stone(L, slab, mix("#a3979a", R.pick(STONES), R.r(0.1, 0.5)), { plain: true });
    x += w;
  }

  // the hall's flagstones, seen from the side
  for (let x = -40; x < 1940; ) {
    const w = R.r(130, 270);
    const lift = R.r(-5, 5);
    const slab = [[x, FLOOR.top - 4 + lift], [x + w - 3, FLOOR.top - 4 + lift + R.r(-2, 2)], [x + w - 5, FLOOR.top + 54], [x + 2, FLOOR.top + 54]];
    stone(L, slab, mix("#928795", R.pick(STONES), R.r(0.2, 0.8)), { plain: true });
    x += w;
  }
  shadow(L, [[-20, FLOOR.top + 54], [1940, FLOOR.top + 54], [1940, FLOOR.top + 76], [-20, FLOOR.top + 76]], 0.55, 7);

  // the workshop's ceiling: a heavy beam on knees, and the joists that rest on it
  const beam = FLOOR.foot - 82;
  shadow(L, [[-20, beam - 46], [1940, beam - 46], [1940, beam], [-20, beam]], 0.6, 12, 0, -6);
  for (let x = -20; x < 1940; x += 118) {
    const j = x + R.r(-6, 6);
    timber(L, j, beam - 44, j + 62, beam + 4, mix("#7a604d", "#54434a", R.r(0, 0.6)));
    pen(L, ring(j + 31, beam - 20, 14, 11, 12), 1, { passes: 1, a: 0.6 });
    pen(L, ring(j + 31, beam - 20, 6, 5, 9), 1, { passes: 1, a: 0.6 });
  }
  for (const x of [150, 770, 1390, 1830]) {
    const knee = [[x - 26, FLOOR.foot - 6], [x + 26, FLOOR.foot - 6], [x + 24, FLOOR.foot + 40], ...quad([x + 22, FLOOR.foot + 40], [x, FLOOR.foot + 62], [x - 20, FLOOR.foot + 38], 8)];
    wash(L, knee, "#5f493f", { blots: 4, warm: 0.7 });
    pen(L, loop(knee), 2);
  }
  timber(L, -40, beam, 1960, FLOOR.foot + 6, "#735746");
  for (const x of [330, 960, 1600]) {
    for (const dx of [0, 40]) {
      const strap = [[x + dx, beam - 2], [x + dx + 20, beam - 2], [x + dx + 20, FLOOR.foot + 9], [x + dx, FLOOR.foot + 9]];
      if (dx) continue;
      wash(L, strap, IRON, { blots: 2 });
      pen(L, loop(strap), 1.7);
      for (const v of [20, 62]) pen(L, ring(x + 10, beam + v, 4, 4, 9), 1.6, { passes: 1 });
    }
  }

  const done = finish(L, scale);
  light(done, "#454a69", [
    ...(lamp ? [[1240, 440, 820, "#ffbe7c", 1, 0.9]] : []),
    [1300, 1000, 1000, "#c98f66", 0.42, 0.35],
    ...(burning ? [[...candle, 420, "#ffb870", 0.95]] : []),
    [900, 40, 900, "#7f97c8", 0.26, 0.4],
  ]);
  if (burning) burn(done.c, candle, 0.62);
  return lamp ? done.out : dim(done.out);
}

/** Lies over the lit floor until the candle is lit: the wall around it as the lamp alone shows it. */
export const CANDLE = { box: [118, 168, 600, 600] };
export const paintCandleOut = (scale) => spot(paintFloor(scale, { candle: false }), scale, FLOOR.box, CANDLE.box, 0.5);

/** Lies over the dark stairwell when the flame catches. */
export const FLAME = { box: [988, 242, 280, 280] };

/** A hollow in the wall with a shelf: a candle, a jug, and two books somebody left. (x, y) is the middle of the shelf. */
function niche(L, x, y, lit) {
  const { C } = L;
  const hole = (d) => [[x - 104 - d, y], [x - 104 - d, y - 128], ...ring(x, y - 128, 104 + d, 104 + d, 22, Math.PI, Math.PI * 2), [x + 104 + d, y - 128], [x + 104 + d, y]];
  const n = 9;
  shadow(L, hole(40), 0.5, 12, 0, 5);
  for (let k = 0; k < n; k++) {
    const p = (r, i) => [x + Math.cos(Math.PI + (Math.PI * i) / n) * r, y - 128 + Math.sin(Math.PI + (Math.PI * i) / n) * r];
    const far = 146 + (k === 4 ? 14 : L.R.r(-4, 5));
    stone(L, [p(far, k), p(far, k + 1), p(104, k + 1), p(104, k)], mix("#9a8f94", L.R.pick(STONES), L.R.r(0.2, 0.7)), { plain: true });
  }
  for (const [a, b] of [[x - 146, x - 104], [x + 104, x + 146]]) for (const k of [0, 1]) stone(L, [[a, y - 128 + k * 64], [b, y - 128 + k * 64], [b, y - 64 + k * 64], [a, y - 64 + k * 64]], mix("#9a8f94", L.R.pick(STONES), 0.5), { plain: true });
  const inner = hole(0);
  wash(L, inner, "#5d5460", { blots: 14, warm: 0.7, lit: 0.05, dark: 0.3 });
  hatch(L, inner, 0.7, 7, 0.4);
  const side = [[x - 104, y], [x - 104, y - 128], ...ring(x, y - 128, 104, 104, 22, Math.PI, Math.PI * 1.5), ...ring(x + 10, y - 122, 92, 92, 18, Math.PI, Math.PI * 1.5).reverse(), [x - 80, y - 8]];
  C.fillStyle = "rgba(9,8,16,.5)";
  trace(C, side);
  C.fill();
  pen(L, inner, 2.2);
  const shelf = [[x - 152, y - 6], [x + 150, y - 8], [x + 152, y + 26], [x - 150, y + 26]];
  stone(L, shelf, "#a3979a", { plain: true });
  // two books, one leaning on the other
  for (const [dx, w, h, lean, tone] of [[34, 22, 92, 0, "#6b3b3a"], [60, 26, 80, -16, "#40566a"]]) {
    const b = [[x + dx + lean, y - 8 - h], [x + dx + w + lean, y - 8 - h - lean * 0.2], [x + dx + w, y - 8], [x + dx, y - 8]];
    wash(L, b, tone, { blots: 3, warm: 0.6, lit: 0.4 });
    pen(L, loop(b), 1.8);
    for (const t of [0.18, 0.8]) pen(L, [[b[0][0] + (b[3][0] - b[0][0]) * t, b[0][1] + h * t], [b[1][0] + (b[2][0] - b[1][0]) * t, b[1][1] + h * t]], 1.2, { passes: 1 });
  }
  // the jug
  const jug = [[x - 74, y - 10], ...quad([x - 74, y - 10], [x - 96, y - 44], [x - 66, y - 66], 8), [x - 68, y - 82], [x - 36, y - 82], [x - 38, y - 66], ...quad([x - 38, y - 66], [x - 8, y - 44], [x - 30, y - 10], 8)];
  C.strokeStyle = "#6e4e40";
  C.lineWidth = 7;
  C.beginPath();
  C.ellipse(x - 82, y - 54, 15, 20, 0.3, 0, 7);
  C.stroke();
  wash(L, jug, "#7f5b48", { blots: 5, warm: 0.8, lit: 0.1, dark: 0.3 });
  pen(L, loop(jug), 2);
  pen(L, [[x - 80, y - 40], [x - 24, y - 40]], 1.1, { passes: 1, a: 0.7 });
  // the candle, on its own wax
  wash(L, [[x - 12, y - 6], [x - 6, y - 14], [x - 5, y - 74], [x + 13, y - 76], [x + 14, y - 14], [x + 22, y - 6]], "#dcc9a0", { blots: 3, warm: 0.9, lit: 0.1, dark: 0.3 });
  pen(L, loop([[x - 12, y - 6], [x - 6, y - 14], [x - 5, y - 74], [x + 13, y - 76], [x + 14, y - 14], [x + 22, y - 6]]), 1.7, { wob: 0.5 });
  const fire = [...quad([x - 3, y - 88], [x - 6, y - 106], [x + 5, y - 124], 8), ...quad([x + 5, y - 124], [x + 15, y - 102], [x + 10, y - 88], 8)];
  C.fillStyle = "#ffce6b";
  trace(C, fire);
  if (lit) C.fill();
  puddle(L, x + 4, y - 94, 4, 8, "#fff3cf", lit ? 1 : 0, 7);
  pen(L, [[x + 4, y - 76], [x + 4, y - 88]], 2, { passes: 1, gap: 0, wob: 0.2 });
  return [x + 4, y - 98];
}

export function paintStairwell(scale, lit = true) {
  const L = sheet(scale, 317, FLOOR.well);
  const { C, R } = L;
  const [wx, , ww] = FLOOR.well;

  // the wall behind: small rough stones
  C.fillStyle = "#6a6474";
  C.fillRect(...FLOOR.well);
  for (let y = -10; y < 1010; ) {
    const h = R.r(38, 58);
    for (let x = wx - R.r(0, 80); x < wx + ww; ) {
      const w = R.r(56, 130);
      stone(L, [[x, y], [x + w, y + R.r(-2, 2)], [x + w + R.r(-2, 2), y + h], [x + R.r(-2, 2), y + h]], mix(R.pick(STONES), "#7f6a66", R.r(0, 0.5)), { plain: R() < 0.5, blots: 3 });
      x += w;
    }
    y += h;
  }

  // the stair
  const steps = 13;
  const run = 78;
  const rise = 57;
  const at = (k) => [806 + k * run, 890 - k * rise];
  const [ax, ay] = at(-1);
  const [bx, by] = at(steps);
  shadow(L, [[ax, ay - 60], [bx, by - 60], [bx, by - 20], [ax, ay - 20]], 0.5, 18);
  const string = [[ax, ay], [bx, by], [bx, by + 104], [ax, ay + 104]];
  const dark = [[ax, ay + 60], [bx, by + 60], [bx, 1010], [ax, 1010]];
  C.fillStyle = rgba("#14131f", 0.72);
  trace(C, dark);
  C.fill();
  shadow(L, [[ax, ay + 100], [bx, by + 100], [bx, by + 190], [ax, ay + 190]], 0.7, 22);

  // what is kept under a stair: casks
  const cask = (x, y, r) => {
    shadow(L, ring(x, y, r + 4, r + 4, 26), 0.8, 12, 6, 8);
    const rim = ring(x, y, r, r, 34);
    wash(L, rim, "#7d5b43", { blots: 6, warm: 0.8, lit: 0.35, dark: 0.5 });
    for (let k = -3; k <= 3; k++) {
      const u = (k / 4) * r;
      const v = Math.sqrt(r * r - u * u) * 0.84;
      pen(L, [[x + u, y - v], [x + u + 1, y + v]], 1.2, { passes: 1, a: 0.8 });
    }
    C.strokeStyle = "#45434f";
    C.lineWidth = r * 0.13;
    trace(C, ring(x, y, r * 0.95, r * 0.95, 34));
    C.stroke();
    pen(L, loop(rim), 2.2);
    pen(L, loop(ring(x, y, r * 0.86, r * 0.86, 30)), 1.4, { passes: 1 });
    pen(L, ring(x, y + r * 0.45, r * 0.1, r * 0.1, 10), 1.8, { passes: 1 });
  };
  const ground = 836;
  wash(L, [[1200, ground], [1840, ground - 4], [1840, 1010], [1200, 1010]], "#5f5663", { blots: 12 });
  pen(L, [[1200, ground], [1840, ground - 4]], 2);
  cask(1652, ground - 66, 66);
  cask(1520, ground - 58, 58);
  cask(1592, ground - 168, 56);
  wash(L, string, "#77707e", { blots: 26, lit: 0.1, dark: 0.12, size: 0.6 });
  hatch(L, string, 0.1, 9, 0.2);
  for (let k = -1; k < steps; k += 2) {
    const [x, y] = at(k + 0.4);
    pen(L, [[x, y + 6], [x + R.r(-3, 3), y + 104]], 1.6, { passes: 1 });
  }
  pen(L, [[ax, ay + 104], [bx, by + 104]], 2.4);
  pen(L, [[ax, ay + 88], [bx, by + 88]], 1.2, { passes: 1, a: 0.8 });
  for (let k = -1; k < steps; k++) {
    const [x, y] = at(k);
    const face = [[x, y - rise], [x + run + 1, y - rise], [x + run + 1, y + 10], [x, y + 12]];
    wash(L, face, mix("#8a8089", R.pick(["#7c7486", "#8d7a74", "#6e6d84"]), 0.6), { blots: 4, lit: 0.2, dark: 0.22 });
    stones(L, x + 10, y - rise + 20, x + run - 18, y - 4, 3, 0.6);
    pen(L, [[x, y + 2], [x, y - rise]], 1.9, { passes: 1, wob: 0.5 });
    const dip = R.r(2, 5);
    const slab = [[x - 9, y - rise - 1], ...quad([x - 8, y - rise - 13], [x + run / 2, y - rise - 13 + dip * 2], [x + run + 2, y - rise - 13], 7), [x + run + 2, y - rise + 1]];
    wash(L, slab, mix("#b8aaa6", "#9a92a0", R.r(0.1, 0.8)), { blots: 2, warm: 0.6, lit: 0.4, dark: 0.2 });
    pen(L, slab, 2, { wob: 0.5 });
    pen(L, [slab[0], slab[slab.length - 1]], 1.4, { passes: 1, wob: 0.5 });
  }

  // a rope to hold on to, through iron rings
  const hook = (k) => [at(k)[0] + 30, at(k)[1] - 230];
  for (let k = -1; k < steps; k += 3) {
    const [p, q] = [hook(k), hook(k + 3)];
    const sag = quad(p, [(p[0] + q[0]) / 2 - 8, (p[1] + q[1]) / 2 + 66], q, 22);
    C.lineCap = "round";
    for (const [colour, w, dy] of [["rgba(8,8,16,.45)", 9, 12], ["#8d6f50", 9, 0]]) {
      C.strokeStyle = colour;
      C.lineWidth = w;
      C.beginPath();
      sag.forEach(([x, y], i) => (i ? C.lineTo(x, y + dy) : C.moveTo(x, y + dy)));
      C.stroke();
    }
    for (const d of [-4.5, 4.5]) pen(L, sag.map(([x, y]) => [x, y + d]), 1.4, { passes: 1, wob: 0.4 });
    for (let i = 1; i < 21; i++) pen(L, [[sag[i][0] - 3, sag[i][1] + 4], [sag[i][0] + 4, sag[i][1] - 4]], 1, { passes: 1, gap: 0, wob: 0.2 });
    pen(L, loop(ring(p[0], p[1] + 2, 11, 13, 16)), 2.6, { gap: 0 });
  }

  // the lamp, on a chain from the vault
  const [lx, ly, ls] = LAMP;
  for (let y = -10, k = 0; y < ly - 92 * ls - 8; y += 15, k++) pen(L, loop(ring(lx, y + 9, k % 2 ? 2 : 5.5, 10, 12)), 1.9, { passes: 1, gap: 0, wob: 0.2 });
  const flame = lantern(L, lx, ly, ls, lit);

  // the cat of the house, asleep where it is warm
  cat(L, at(5)[0] + 38, at(5)[1] - rise - 9);

  const done = finish(L, scale);
  light(done, "#3c3f5c", [
    ...(lit ? [[...flame, 860, "#ffb870", 1.05], [...flame, 240, "#ffcf8c", 0.7]] : [[...flame, 760, "#6478ac", 0.26]]),
    [1790, 60, 420, "#7f97c8", 0.3],
  ]);
  if (lit) burn(done.c, flame, ls);
  return lit ? done.out : dim(done.out);
}

/** The lamplighter walks behind the cat. */
export const BEFORE = [
  [[1188, 545], [1190, 514], [1200, 521], [1216, 512], [1240, 508], [1262, 514], [1274, 530], [1276, 547]],
];

/** The lamp's own glass is brighter than anything it shines on. */
export function burn(c, [x, y], s) {
  c.save();
  c.globalCompositeOperation = "source-atop";
  for (const [r, colour, a] of [[120 * s, "#e9954a", 0.34], [46 * s, "#ffb552", 0.6], [20 * s, "#ffe3a0", 0.95]]) {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(colour, a));
    g.addColorStop(0.4, rgba(colour, a * 0.5));
    g.addColorStop(1, rgba(colour, 0));
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  c.restore();
}

/** Curled up on a step, (x, y) being the middle of where it lies. */
function cat(L, x, y) {
  const p = (u, v) => [x + u, y + v];
  puddle(L, x, y + 2, 44, 5, "#07080f", 0.7, 7);
  const body = [p(-36, 0), ...quad(p(-38, -4), p(-34, -32), p(-2, -31), 9), ...quad(p(-2, -31), p(34, -30), p(35, -4), 9), p(33, 1)];
  wash(L, body, "#2b2632", { blots: 3, lit: 0.5, dark: 0.2 });
  pen(L, loop(body), 1.8, { wob: 0.4 });
  const head = [p(-40, -4), p(-43, -13), p(-41, -27), p(-33, -20), p(-25, -21), p(-17, -28), p(-15, -13), p(-19, -3)];
  wash(L, head, "#322c38", { blots: 1, lit: 0.6, dark: 0.1 });
  pen(L, loop(head), 1.7, { wob: 0.3 });
  pen(L, [p(-37, -10), p(-33, -8)], 1.2, { passes: 1 });
  pen(L, [p(-26, -9), p(-22, -10)], 1.2, { passes: 1 });
  const tail = quad(p(33, -3), p(6, 8), p(-12, -1), 10);
  L.C.strokeStyle = "#2b2632";
  L.C.lineWidth = 8;
  L.C.lineCap = "round";
  L.C.beginPath();
  tail.forEach((q, i) => (i ? L.C.lineTo(...q) : L.C.moveTo(...q)));
  L.C.stroke();
  pen(L, tail.map(([a, b]) => [a, b - 4]), 1.5, { passes: 1, wob: 0.3 });
}
