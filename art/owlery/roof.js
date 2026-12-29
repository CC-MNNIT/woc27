// What lies between the sponsors' street and the owlery: the wall that holds up the street, the roofs of the lower village in
// the mist, and the owlery's own great roof, under which the room begins.

import { pine } from "../castle/buildings.js";
import { arc, group, hatch, mix, pen, puddle, quad, rgba, trace, wash } from "../castle/tools.js";
import { burn } from "../climb/floor.js";
import { finish, light, loop, shadow, sheet, STONES } from "../climb/tools.js";
import { flying } from "../post/post.js";
import { owl, straw } from "./owls.js";
import { ivy } from "./wall.js";
import { even, opening, space } from "./space.js";

/** `box` is what the picture covers, `tip` the top of the roof, `eave` its foot. `W` is the width of the page's picture. */
export const ROOFS = {
  wide: {
    box: [-240, -520, 2400, 580], W: 1920, eye: [960, 580], drum: 1320, turnBy: 0.36, tip: [1236, -452], bow: [[660, -30], [1600, -40]], eave: 22,
    dormers: [[560, -34, 0.95, "barn", {}], [1010, -96, 0.86, null, {}], [1560, -40, 1, "tawny", { look: -0.7, turn: -0.5 }]],
    back: [[-196, 128, -262, -0.3], [-80, 104, -346, 0.2], [60, 120, -300, 0.3], [205, 96, -205, 0], [330, 150, -330, -0.4], [505, 110, -235, 0.2], [640, 130, -350, 0.3], [800, 100, -250, 0], [1660, 126, -330, -0.3], [1790, 104, -230, 0.2], [1900, 140, -345, 0.3], [2030, 110, -258, -0.2], [2134, 126, -318, 0.3]],
    fliers: [[900, -318, 0.3, 0.14], [250, -392, 0.17, -0.12], [1600, -350, 0.21, -0.16]],
  },
  tall: {
    box: [-20, -440, 820, 500], W: 780, eye: [390, 860], drum: 640, turnBy: 0.34, tip: [500, -372], bow: [[300, -36], [610, -30]], eave: 22,
    dormers: [[236, -46, 0.92, "barn", {}], [548, -74, 0.84, null, {}]],
    back: [[40, 116, -268, 0.3], [150, 100, -205, 0], [270, 120, -290, -0.4], [690, 112, -250, 0.3], [768, 100, -190, 0]],
    fliers: [[170, -330, 0.24, 0.14], [690, -340, 0.17, -0.14]],
  },
};

function window(L, x, y, w, h, lights) {
  const { C, I } = L;
  const p = [[x - w / 2, y], [x - w / 2, y - h * 0.7], ...quad([x - w / 2, y - h * 0.7], [x, y - h * 1.3], [x + w / 2, y - h * 0.7], 8), [x + w / 2, y]];
  I.fillStyle = "#000";
  trace(I, p);
  I.fill();
  C.fillStyle = "#e0a254";
  trace(C, p);
  C.fill();
  puddle(L, x, y - h * 0.4, w * 0.4, h * 0.36, "#ffe0a0", 0.8, 5);
  pen(L, loop(p), 1.6, { passes: 1, wob: 0.3 });
  pen(L, [[x, y], [x, y - h]], 1.2, { passes: 1, wob: 0.2 });
  pen(L, [[x - w / 2, y - h * 0.45], [x + w / 2, y - h * 0.45]], 1.2, { passes: 1, wob: 0.2 });
  lights.push([x, y - h * 0.4, w]);
}

/** A little gable in the roof with an opening for the owls. (x, y) is the middle of its sill. */
function dormer(L, S, [x, y, s, kind, how], lights) {
  const { C, I } = L;
  const p = (u, v) => [x + u * s, y + v * s];
  shadow(L, [p(-70, 10), p(-62, -70), p(0, -150), p(70, -70), p(86, 16)], 0.6, 14, 6, 6);
  const front = [p(-52, 0), p(-54, -70), p(0, -128), p(54, -70), p(52, 0)];
  wash(L, front, "#8d8590", { blots: 8, warm: 0.5, lit: 0.2, dark: 0.3 });
  for (const v of [-22, -46, -70]) pen(L, [p(-53, v), p(-28, v + 1)], 1.1, { passes: 1, a: 0.7 });
  for (const v of [-34, -58]) pen(L, [p(28, v), p(53, v + 1)], 1.1, { passes: 1, a: 0.7 });
  pen(L, loop(front), 2);
  const flat = { ...S, bend: (_, v) => v };
  const hole = opening(flat, x, y - 2 * s, 56 * s, 84 * s, 16);
  const rim = opening(flat, x, y - 2 * s, 74 * s, 94 * s, 16);
  const [a, b] = [even(hole, 9), even(rim, 9)];
  for (let k = 0; k < 9; k++) {
    const q = [b[k], b[k + 1], a[k + 1], a[k]];
    wash(L, q, mix("#a39aa2", L.R.pick(STONES), 0.4), { blots: 1 });
    pen(L, loop(q), 1.2, { passes: 1, wob: 0.3 });
  }
  I.fillStyle = "#000";
  trace(I, hole);
  I.fill();
  const g = C.createLinearGradient(0, y - 84 * s, 0, y);
  g.addColorStop(0, "#6a4328");
  g.addColorStop(1, "#dc9a4e");
  C.fillStyle = g;
  trace(C, hole);
  C.fill();
  pen(L, hole, 1.9, { passes: 1, wob: 0.4 });
  const sill = [p(-60, -4), p(60, -4), p(57, 10), p(-57, 10)];
  wash(L, sill, "#a19aa2", { blots: 2 });
  pen(L, loop(sill), 1.7);
  if (kind) owl(L, x, y - 3 * s, 0.7 * s, kind, how);
  straw(L, x - 24 * s, x + 24 * s, y - 3 * s, 14, 20 * s, { drop: 0.4, high: 4 });
  // its own small roof
  for (const d of [-1, 1]) {
    const slope = [p(0, -150), p(d * 6, -122), p(d * 58, -66), p(d * 82, -52), p(d * 74, -74), p(d * 30, -120)];
    wash(L, slope, d < 0 ? "#6d6176" : "#544b62", { blots: 5, lit: 0.3, dark: 0.3 });
    for (let k = 1; k < 7; k++) pen(L, [p(d * (4 + k * 10.5), -146 + k * 11.5), p(d * (4 + k * 9), -124 + k * 9.5)], 1, { passes: 1, a: 0.7 });
    pen(L, loop(slope), 2);
  }
  pen(L, [p(0, -146), p(2, -168)], 2.4, { passes: 1, gap: 0 });
  lights.push([x, y - 46 * s, 62 * s, true]);
}

function underEave(c, S, [x0, x1], eave) {
  for (let k = 0; k < 9; k++) {
    trace(c, [...S.course(x0, x1, eave - 2 - k * 5), [x1, 200], [x0, 200]]);
    c.fillStyle = "rgba(9,9,20,.1)";
    c.fill();
  }
}

export function paintRoof(scale, { box, W, eye, drum, turnBy, tip, bow, eave, dormers, back, fliers }) {
  const S = space({ eye, drum, turnBy });
  const L = sheet(scale, 1011, box);
  const { C, R } = L;
  const [bx, by, bw, bh] = box;
  const [x0, x1] = [bx - 30, bx + bw + 30];
  const lights = [];

  // the wall that holds up the street, and the wooded slope under it, with mist between the trees
  C.fillStyle = "#59648a";
  C.fillRect(...box);
  for (let k = 0; k < bw / 14; k++) puddle(L, R.r(bx, bx + bw), R.r(by, 0), R.r(80, 240), R.r(16, 50), R.pick(["#3f4a70", "#7482a6", "#4b557a", "#5f5a7e", "#8b96b2"]), R.r(0.2, 0.42), 7);
  const slopeAt = (x, k) => by + 96 + k * 74 + Math.sin(x * 0.0047 + k * 2.3) * 22 + Math.sin(x * 0.013 + k) * 8;
  for (let k = 0; k < 4; k++) {
    const col = mix("#253050", "#66739a", k * 0.27); // mist makes the lower trees paler
    // woods, not single trees: they stand close together, tall in the middle and young at the edges, with bare ground between
    for (let x = bx - R.r(0, 200); x < bx + bw; x += R.r(150, 420)) {
      const wide = R.r(40, 150);
      const tall = R.r(70, 138);
      const trees = [];
      for (let n = 0; n < wide / 6.5; n++) {
        const u = R.r(-1, 1);
        trees.push([x + u * wide, R.r(0, 34), tall * (1 - 0.62 * u * u) * R.r(0.55, 1.08)]);
      }
      trees.sort((a, b) => a[1] - b[1]);
      for (const [tx, down, h] of trees) pine(L, tx, slopeAt(tx, k) + 26 + down, h, mix(col, "#8a94b4", R.r(0, 0.16)));
      // the mist lies between their feet
      for (let n = 0; n < wide / 22; n++) puddle(L, x + R.r(-1.2, 1.2) * wide, slopeAt(x, k) + R.r(48, 78), R.r(50, 130), R.r(8, 20), R.pick(["#7886a8", "#6b799f", "#929bb6"]), R.r(0.35, 0.6), 6);
    }
    for (let n = 0; n < bw / 60; n++) puddle(L, R.r(bx, bx + bw), slopeAt(R.r(bx, bx + bw), k) + R.r(50, 90), R.r(80, 200), R.r(9, 26), R.pick(["#7f8cab", "#6b799f", "#98a0b8"]), R.r(0.2, 0.42), 6);
  }
  for (const [y, h, n] of [[by + 30, 54, 150], [by - 26, 58, 180]]) for (let x = bx - R.r(0, n); x < bx + bw; ) {
    const w = R.r(n * 0.45, n);
    const p = [[x, y + R.r(-2, 2)], [x + w, y + R.r(-2, 2)], [x + w + R.r(-2, 2), y + h + R.r(-3, 4)], [x + R.r(-2, 2), y + h + R.r(-3, 4)]];
    wash(L, p, mix("#5c607e", R.pick(STONES), R.r(0.1, 0.5)), { blots: 4, lit: 0.1, dark: 0.2, warm: 0.3 });
    pen(L, loop(p), 1.6, { passes: 1, a: 0.85, gap: 0.08 });
    x += w;
  }
  for (let k = 0; k < 9; k++) {
    const x = R.r(bx, bx + bw);
    ivy(L, [[x, by + 40], [x + R.r(-20, 20), by + 80], [x + R.r(-26, 26), by + R.r(110, 170)]], { n: 34, size: 9, spread: 26 });
  }

  // roofs of the lower village
  for (const [x, w, top, bend] of back) {
    const foot = 30;
    const neck = top + w * 1.05;
    const body = [[x - w * 0.4, neck - 4], [x + w * 0.4, neck - 4], [x + w * 0.42, foot], [x - w * 0.42, foot]];
    wash(L, body, "#565d80", { blots: 8, lit: 0.15, dark: 0.3, warm: 0.3 });
    pen(L, body.slice(1, 3), 1.5, { passes: 1 });
    pen(L, [body[0], body[3]], 1.5, { passes: 1 });
    window(L, x + w * R.r(-0.2, 0.05), neck + 58, 17, 27, lights);
    if (R() < 0.6) window(L, x + w * 0.18, neck + 112, 15, 24, lights);
    const tx = x + bend * w * 0.4;
    const left = quad([x - w / 2 - 8, neck + 6], [x - w * 0.14, top + w * 0.5], [tx, top], 14);
    const right = quad([tx, top], [x + w * 0.16, top + w * 0.5], [x + w / 2 + 8, neck + 6], 14);
    const roof = [...left, ...right.slice(1), ...arc(x - w / 2 - 8, x + w / 2 + 8, neck + 6, -6).reverse()];
    wash(L, roof, R.pick(["#5d5472", "#4f587c", "#66546a"]), { blots: 6, lit: 0.28, dark: 0.42 });
    hatch(L, roof, 0.6, 6, 0.45, 1);
    for (let k = 1; k < 7; k++) {
      const [a, b] = [left[14 - k * 2], right[k * 2]];
      pen(L, quad(a, [(a[0] + b[0]) / 2, a[1] + 8], b, 6), 0.9, { passes: 1, a: 0.55, gap: 0.24 });
    }
    pen(L, left, 1.8);
    pen(L, right, 1.9);
    pen(L, [[tx, top + 3], [tx + 1, top - 16]], 1.5, { passes: 1, gap: 0 });
  }
  C.save();
  C.globalCompositeOperation = "source-atop";
  const low = C.createLinearGradient(0, -220, 0, 0);
  low.addColorStop(0, "rgba(98,112,150,0)");
  low.addColorStop(1, "rgba(98,112,150,.62)");
  C.fillStyle = low;
  C.fillRect(...box);
  C.restore();

  // the great roof
  const left = quad([x0, eave - 26], bow[0], tip, 40);
  const right = quad(tip, bow[1], [x1, eave - 26], 40);
  const foot = S.course(x0, x1, eave);
  const shape = [...left, ...right.slice(1), ...foot.slice().reverse()];
  shadow(L, shape, 0.5, 20, 0, -6);
  wash(L, shape, "#6a5d72", { blots: 60, lit: 0.16, dark: 0.3, warm: 0.4, size: 0.5 });
  const on = (line, t) => {
    const k = Math.min(line.length - 1.001, Math.max(0, t) * (line.length - 1));
    const [a, b] = [line[Math.floor(k)], line[Math.floor(k) + 1]];
    return [a[0] + (b[0] - a[0]) * (k % 1), a[1] + (b[1] - a[1]) * (k % 1)];
  };
  C.save();
  trace(C, shape);
  C.clip();
  L.I.save();
  trace(L.I, shape);
  L.I.clip();
  const rows = Math.round(17 - (1920 - W) / 300);
  const line = (r) => {
    // the courses of slates bend like the eave and get narrower to the tip
    const t = 1 - Math.pow(1 - r / rows, 1.35);
    const [a, b] = [on(left, t), on(right, 1 - t)];
    const sag = (eave - S.bend(x0, eave)) * (1 - t) + 16 * (1 - t) + 6;
    return (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + sag * 4 * u * (1 - u) * 0.9];
  };
  for (let r = rows - 1; r >= 0; r--) {
    const [lo, hi] = [line(r), line(r + 1)];
    const wide = Math.hypot(lo(1)[0] - lo(0)[0], 0);
    const n = Math.max(3, Math.round(wide / (40 - r * 0.9)));
    for (let k = -1; k <= n; k++) {
      const jog = (r % 2) * 0.5;
      const [u0, u1] = [(k + jog) / n, (k + 1 + jog) / n].map((v) => v + R.r(-0.06, 0.06) / n);
      const drop = R.r(0, 7) + (R() < 0.05 ? 9 : 0);
      const [a, b, c, d] = [hi(u0), hi(u1), lo(u1), lo(u0)];
      const p = [a, b, [c[0] - 1, c[1] + drop], [(c[0] + d[0]) / 2, (c[1] + d[1]) / 2 + drop + 5], [d[0] + 1, d[1] + drop]];
      const tone = R();
      C.fillStyle = rgba(tone < 0.32 ? "#8b7d8c" : tone < 0.55 ? "#453e58" : tone < 0.68 ? "#7a5b5c" : tone < 0.78 ? "#5b6b5e" : "#66607e", R.r(0.12, 0.5));
      trace(C, p);
      C.fill();
      C.fillStyle = "rgba(8,8,18,.3)";
      trace(C, [a, b, [b[0], b[1] + 7], [a[0], a[1] + 7]]);
      C.fill();
      if (R() < 0.95) pen(L, [[b[0], b[1] + 3], p[2], p[3], p[4]], 1.25, { passes: 1, a: R.r(0.5, 0.95), wob: 0.5, gap: 0.05 });
    }
  }
  // moss in the hollows and streaks of rain
  for (let k = 0; k < 40; k++) {
    const p = line(R.r(0, 9))(R());
    puddle(L, p[0], p[1], R.r(20, 80), R.r(5, 14), R.pick(["#4f6354", "#6b7558", "#2b2c44"]), R.r(0.2, 0.5), 6);
  }
  C.restore();
  L.I.restore();
  pen(L, left, 2.6);
  pen(L, right, 2.8);
  // the edge of the eave
  for (const p of [foot]) {
    shadow(L, [...p.map(([x, y]) => [x, y + 2]), ...p.slice().reverse().map(([x, y]) => [x, y + 26])], 0.8, 9);
    pen(L, p, 2.4);
  }
  // a window behind the roof gives no light in front of it
  const ridge = (x) => [...left, ...right].reduce((m, p) => (Math.abs(p[0] - x) < Math.abs(m[0] - x) ? p : m))[1];
  const seen = lights.filter(([x, y]) => y < ridge(x) - 10);
  lights.splice(0, lights.length, ...seen);
  dormers.slice().sort((a, b) => a[1] - b[1]).forEach((d) => dormer(L, S, d, lights));

  // the tip: an iron owl that turns in the wind
  const [tx, ty] = tip;
  pen(L, [[tx, ty + 8], [tx + 2, ty - 40]], 3.4, { gap: 0, wob: 0.3 });
  pen(L, [[tx - 34, ty - 22], [tx + 38, ty - 25]], 2.4, { gap: 0, wob: 0.3 });
  pen(L, [[tx + 28, ty - 33], [tx + 40, ty - 25], [tx + 29, ty - 17]], 2.2, { passes: 1, gap: 0 });

  // owls come home with letters, small and far away: they are painted large, so that their lines stay fine
  for (const [x, y, s, turn] of fliers) group(L, { px: 165, py: 260, s, dx: x - 165, dy: y - 260 }, () => {
    for (const k of [C, L.I]) {
      k.translate(165, 260);
      k.rotate(turn);
      k.translate(-165, -260);
    }
    flying(L);
  });

  const done = finish(L, scale);
  light(done, "#6f738f", [[W * 0.62, -560, W * 0.75, "#9fb2e6", 0.3, 0.8], ...lights.map(([x, y, w]) => [x, y, w * 3.2, "#ffab5c", 0.85]), ...fliers.map(([x, y, s]) => [x, y, s * 420, "#efe4d8", 1.15])]);
  for (const [x, y, w, big] of lights) if (!big) burn(done.c, [x, y], w / 72);
  const c = done.c;
  c.save();
  // the roof hangs over the room and is darkest at its edge
  c.globalCompositeOperation = "source-atop";
  underEave(c, S, [x0, x1], eave);
  // the top comes out of the dark under the street
  c.globalCompositeOperation = "destination-out";
  let g = c.createLinearGradient(0, by, 0, by + 120);
  g.addColorStop(0, "#000");
  g.addColorStop(1, "rgba(0,0,0,0)");
  c.fillStyle = g;
  c.fillRect(bx, by, bw, bh);
  // below the eave the room begins
  trace(c, [...S.course(x0, x1, eave + 9).map(([x, y]) => [x, Math.max(y, -20)]), [x1, 200], [x0, 200]]);
  c.fillStyle = "#000";
  c.fill();
  c.restore();
  return done.out;
}
