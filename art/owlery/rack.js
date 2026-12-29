// The letter rack on the wall: one shelf for each question, with its letter in the pigeonhole at the left. The page stacks as many
// shelves as it needs, so they are painted under each other in one picture: the top, five different shelves, the one where you
// write a letter yourself, and the foot.

import { canvas, mix, pen, puddle, quad, rng, TAU, trace, wash } from "../castle/tools.js";
import { finish, light, loop, shadow, sheet } from "../climb/tools.js";
import { envelope, feather, scroll, straw } from "./owls.js";

const OAK = "#77593f";

/** Sizes in the page's units. `cap` and `foot` are the heights of the ends, `hole` the width of the pigeonhole. */
export const RACKS = {
  wide: { w: 690, row: 80, cap: 40, foot: 34, hole: 140 },
  tall: { w: 720, row: 148, cap: 48, foot: 40, hole: 150 },
};
export const ROWS = 6;
export const BACK = 300;

/** `bare` is a length of the rack without shelves or letters: it goes on behind an answer that lies open. `read` is the pigeonholes
    alone, with their letters opened. */
export function paintRack(scale, { w, row, cap, foot, hole }, { bare = false, read = false } = {}) {
  const high = cap + row * ROWS + foot;
  const L = sheet(scale, 961, [0, 0, w, high]);
  const { C, R } = L;
  const plank = (p, tone, o) => {
    wash(L, p, tone, { blots: 7, warm: 0.75, lit: 0.1, dark: 0.16, size: 0.7, pale: false, ...o });
    pen(L, loop(p), 1.9, { wob: 0.7 });
  };
  const grain = (x0, y0, x1, y1, n) => {
    for (let k = 0; k < n; k++) {
      const x = R.r(x0, x1 - 60);
      const y = R.r(y0, y1);
      pen(L, [[x, y], [x + R.r(30, 90), y + R.r(-1.5, 1.5)], [Math.min(x1, x + R.r(100, 220)), y + R.r(-2, 2)]], 0.9, { passes: 1, a: 0.45, gap: 0.1 });
    }
  };

  // the back of the rack, in its own shadow
  C.fillStyle = "#2b211f";
  C.fillRect(14, cap - 8, w - 28, row * ROWS + 16);
  for (let k = 0; k < 60; k++) puddle(L, R.r(20, w - 20), R.r(cap, high - foot), R.r(40, 130), R.r(12, 30), R.pick(["#17131c", "#3a2b24", "#241d26", "#43322a"]), R.r(0.2, 0.45), 6);
  if (!bare) for (let i = 0; i < ROWS; i++) {
    const top = cap + i * row;
    const g = C.createLinearGradient(0, top, 0, top + row);
    g.addColorStop(0, "rgba(6,5,12,.72)");
    g.addColorStop(0.45, "rgba(6,5,12,.2)");
    g.addColorStop(1, "rgba(120,84,54,.2)");
    C.fillStyle = g;
    C.fillRect(14, top, w - 28, row);
    grain(hole + 20, top + 16, w - 24, top + row - 22, 7);
  }

  if (!bare) for (let i = 0; i < ROWS; i++) {
    const y = cap + (i + 1) * row - 13; // the board the letters stand on
    const mid = 18 + (hole - 18) / 2;
    const h = row * 0.56;
    const m = Math.min(1.25, (hole - 10) / 130);
    // The letters have dice of their own: the wood is the same, whatever lies on it.
    const dice = L.R;
    L.R = rng(500 + i);
    const [one, two, wax] = [["#bdbcb4", "#d9c8a4", "#7a2f30"], ["#cdb58c", "#cfae94", "#2f4568"], ["#c6bd9c", "#e0d2b2", "#3f5647"], ["#d9c8a4", "#cdb58c", "#7a2f30"], ["#cfae94", "#bdbcb4", "#553f69"], ["#e0d2b2", "#c6bd9c", "#7a2f30"]][i];
    if (i === ROWS - 1) desk(L, mid, y, h, m);
    else if (read) opened(L, mid, y, h, m, i, { one, two, wax });
    else [
      () => {
        envelope(L, mid - 12, y - h * 0.46, 92 * m, h * 0.86, -0.16, { back: false, tone: one });
        envelope(L, mid + 8, y - h * 0.44, 96 * m, h * 0.84, 0.07, { tone: two, wax });
      },
      () => {
        scroll(L, mid + 6, y - 9 * m, 104 * m, 9 * m, -0.02, one, "#2f4568");
        envelope(L, mid + 2, y - h * 0.62, 94 * m, h * 0.76, 0.12, { tone: two, wax });
      },
      () => {
        envelope(L, mid + 10, y - h * 0.5, 88 * m, h * 0.9, 0.2, { back: false, tone: one });
        envelope(L, mid - 6, y - h * 0.43, 98 * m, h * 0.82, -0.06, { tone: two, wax });
        feather(L, mid + 26, y - 2, 46 * m, -1.1, "#a08a72");
      },
      () => {
        envelope(L, mid, y - h * 0.42, 100 * m, h * 0.8, 0.03, { tone: two, wax });
        scroll(L, mid - 2, y - h * 1.02, 88 * m, 8 * m, 0.1, one, "#7a2f30");
      },
      () => {
        envelope(L, mid - 14, y - h * 0.5, 90 * m, h * 0.88, -0.24, { back: false, tone: one });
        envelope(L, mid + 12, y - h * 0.42, 92 * m, h * 0.8, 0.1, { tone: two, wax });
      },
    ][i]();
    L.R = dice;
    straw(L, 24, hole - 8, y, 9, 22, { drop: 0.2, high: 4 });

    // the post between the letters and the board where the question is written
    const post = [[hole, y - row + 8], [hole + 13, y - row + 8], [hole + 13 + R.r(-1, 1), y + 2], [hole + R.r(-1, 1), y + 2]];
    shadow(L, post, 0.55, 5, 7, 2);
    plank(post, mix(OAK, "#3f3038", 0.2), { blots: 3 });
    // the shelf
    const sag = R.r(-1.5, 2.5);
    const shelf = [[10, y], ...quad([10, y], [w / 2, y + sag * 2], [w - 10, y], 10), [w - 10, y + 13], ...quad([w - 10, y + 13], [w / 2, y + 13 + sag * 2], [10, y + 13], 10)];
    shadow(L, shelf, 0.6, 7, 0, 9);
    plank(shelf, mix(OAK, R.pick(["#8d6a48", "#5d4638"]), R.r(0, 0.5)), { blots: 10 });
    C.fillStyle = "rgba(238,206,160,.2)";
    trace(C, [[10, y + 1], [w - 10, y + 1], [w - 10, y + 4.5], [10, y + 4.5]]);
    C.fill();
    grain(16, y + 5, w - 14, y + 11, 6);
  }

  // the sides, all the way down
  for (const [x0, x1] of [[2, 20], [w - 20, w - 2]]) {
    const side = [[x0, cap - 14], [x1, cap - 14], [x1, high - foot + 10], [x0, high - foot + 10]];
    shadow(L, side, 0.5, 6, x0 < 9 ? 5 : -5, 0);
    plank(side, mix(OAK, "#8d6a48", 0.25), { blots: 30, size: 2 });
    for (let k = 0; k < high / 34; k++) {
      const y = R.r(cap, high - foot - 60);
      const x = R.r(x0 + 4, x1 - 4);
      pen(L, [[x, y], [x + R.r(-1.5, 1.5), y + R.r(24, 60)]], 0.9, { passes: 1, a: 0.5 });
    }
  }
  // a crooked cornice on top
  plank([[8, 16], [w - 8, 18], [w - 10, cap - 6], [10, cap - 6]], mix(OAK, "#8d6a48", 0.3), { blots: 14 });
  plank([[0, 4], [w * 0.4, 6], [w, 3], [w - 3, 19], [w * 0.5, 21], [2, 20]], mix(OAK, "#97724c", 0.5), { blots: 14 });
  grain(12, 8, w - 12, 16, 8);
  grain(16, 24, w - 16, cap - 10, 8);
  shadow(L, [[14, cap - 6], [w - 14, cap - 6], [w - 14, cap + 8], [14, cap + 8]], 0.6, 7);
  // and its foot, on two iron hooks in the wall
  const f = high - foot;
  plank([[4, f + 1], [w - 4, f], [w - 8, f + 17], [8, f + 18]], mix(OAK, "#8d6a48", 0.2), { blots: 14 });
  grain(12, f + 4, w - 12, f + 15, 8);
  for (const x of [w * 0.16, w * 0.84]) {
    const hook = [[x - 9, f + 14], [x + 9, f + 14], [x + 7, f + 30], [x, f + 34], [x - 7, f + 30]];
    wash(L, hook, "#4a4754", { blots: 1, lit: 0.4 });
    pen(L, loop(hook), 1.7);
    pen(L, Array.from({ length: 9 }, (_, k) => [x + Math.cos((k / 8) * TAU) * 3, f + 22 + Math.sin((k / 8) * TAU) * 3]), 1.4, { passes: 1 });
  }

  const done = finish(L, scale);
  // every shelf is lit alike, because the page may put any of them anywhere
  light(done, "#8b8593", [[w * 0.1, high / 2, w * 0.3, "#ffc890", 0.42, 9], [w * 0.72, high / 2, w * 0.95, "#ffb066", 0.34, 9]]);
  if (read) {
    const out = canvas((hole + 2) * scale, high * scale);
    out.getContext("2d").drawImage(done.out, 0, 0);
    return out;
  }
  if (!bare) return done.out;
  const out = canvas(w * scale, BACK * scale);
  out.getContext("2d").drawImage(done.out, 0, -(cap + row) * scale);
  return out;
}

/** The same letter after it was read: its flap stands open, and the seal is broken. */
function opened(L, mid, y, h, m, i, { one, two, wax }) {
  const { C, R } = L;
  const [w, tall] = [90 * m, h * 0.62];
  const lean = [-0.05, 0.06, -0.07, 0.03, 0.08][i];
  const [c, s] = [Math.cos(lean), Math.sin(lean)];
  const at = (u, v) => [mid + u * w * c - v * tall * s, y - tall * 0.52 + u * w * s + v * tall * c];
  const flap = [at(-0.5, -0.5), at(R.r(-0.04, 0.04), -1.16), at(0.5, -0.5)];
  shadow(L, flap, 0.45, 5, 3, 4);
  wash(L, flap, mix(two, "#6e4c33", 0.36), { blots: 2, warm: 0.8, lit: 0.1, dark: 0.3, pale: false });
  pen(L, loop(flap), 1.3, { passes: 1, wob: 0.4 });
  const half = Array.from({ length: 10 }, (_, k) => [at(0, -1.05)[0] + Math.cos((k / 9) * Math.PI) * tall * 0.17, at(0, -1.02)[1] - Math.sin((k / 9) * Math.PI) * tall * 0.17]);
  wash(L, half, wax, { blots: 0, lit: 0.5, dark: 0.4 });
  pen(L, loop(half), 1.1, { passes: 1, wob: 0.3 });
  // a corner of the sheet that was put back
  const sheet = [at(-0.42, -0.3), at(-0.38, -0.78), at(0.3, -0.72), at(0.36, -0.3)];
  wash(L, sheet, "#efe2c4", { blots: 1, lit: 0.1, dark: 0.1, pale: false });
  for (const v of [-0.62, -0.5]) pen(L, [at(-0.28, v), at(0.22, v + 0.04)], 0.9, { passes: 1, a: 0.5, wob: 0.5 });
  pen(L, loop(sheet), 1.1, { passes: 1, wob: 0.4 });
  const front = [at(-0.5, -0.5), at(0, 0.02), at(0.5, -0.5), at(0.5, 0.5), at(-0.5, 0.5)];
  shadow(L, front, 0.4, 3, 0, -2);
  wash(L, front, mix(two, one, 0.3), { blots: 4, warm: 0.9, lit: 0.16, dark: 0.2, pale: false });
  C.fillStyle = "rgba(60,40,28,.14)";
  trace(C, [at(-0.5, 0.28), at(0.5, 0.28), at(0.5, 0.5), at(-0.5, 0.5)]);
  C.fill();
  pen(L, [at(-0.5, 0.5), at(-0.06, 0)], 0.9, { passes: 1, a: 0.6 });
  pen(L, [at(0.5, 0.5), at(0.06, 0)], 0.9, { passes: 1, a: 0.6 });
  pen(L, loop(front), 1.4, { wob: 0.5 });
}

/** Paper, ink and a quill, for whoever wants to write to us. */
function desk(L, mid, y, h, m) {
  const { C } = L;
  envelope(L, mid - 16, y - h * 0.3, 84 * m, h * 0.54, -0.03, { back: false, tone: "#e0d2b2" });
  const x = mid + 40 * m;
  const pot = [[x - 15 * m, y], [x - 17 * m, y - h * 0.36], [x - 8 * m, y - h * 0.48], [x - 8 * m, y - h * 0.6], [x + 8 * m, y - h * 0.6], [x + 8 * m, y - h * 0.48], [x + 17 * m, y - h * 0.36], [x + 15 * m, y]];
  shadow(L, pot, 0.6, 5, -4, 4);
  wash(L, pot, "#3d5578", { blots: 2, lit: 0.45, dark: 0.4 });
  C.fillStyle = "rgba(230,236,246,.55)";
  trace(C, [[x - 12 * m, y - h * 0.34], [x - 9 * m, y - h * 0.36], [x - 9 * m, y - h * 0.1], [x - 12 * m, y - h * 0.1]]);
  C.fill();
  pen(L, loop(pot), 1.5, { wob: 0.3 });
  feather(L, x - 1, y - h * 0.56, 66 * m, Math.PI + 0.42, "#d9d3c8");
}
