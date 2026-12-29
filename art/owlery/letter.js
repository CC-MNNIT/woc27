// The open letter on the slope. Blank: the page writes the question and its answer.

import { mix, pen, puddle, quad, rgba, TAU, trace, wash } from "../castle/tools.js";
import { finish, light, loop, shadow, sheet } from "../climb/tools.js";
import { ring } from "../people/frames.js";

export const LETTERS = { wide: [800, 480], tall: [720, 860] };

export function paintLetter(scale, [w, h], even = false) {
  const L = sheet(scale, 981, [0, 0, w, h]);
  const { C, R } = L;
  const m = 22;
  const edge = (a, b, n, by) => Array.from({ length: n }, (_, i) => [a[0] + ((b[0] - a[0]) * i) / n + R.r(-by, by), a[1] + ((b[1] - a[1]) * i) / n + R.r(-by, by)]);
  const p = [...edge([m, m + 5], [w - m, m - 3], 18, 1.6), ...edge([w - m, m - 3], [w - m + 4, h - m - 30], 12, 1.8), [w - m - 1, h - m - 14], [w - m - 20, h - m + 1], ...edge([w - m - 26, h - m + 2], [m - 3, h - m - 1], 18, 1.8), ...edge([m - 3, h - m - 1], [m, m + 5], 12, 1.6)];
  shadow(L, p, 0.85, 12, -6, 9);
  shadow(L, p, 0.6, 4, -2, 3);
  L.I.fillStyle = "#000";
  trace(L.I, p);
  L.I.fill();
  C.save();
  trace(C, p);
  C.clip();
  C.fillStyle = "#efe2c4";
  C.fillRect(0, 0, w, h);
  for (let k = 0; k < 34; k++) puddle(L, R.r(0, w), R.r(0, h), R.r(60, 170), R.r(40, 110), R.pick(["#c9a876", "#fff4da", "#dcc497", "#f6e8c8"]), R.r(0.05, 0.15), 7);
  // brown where it was held, and at the edges
  C.lineJoin = "round";
  C.filter = `blur(${7 * scale}px)`;
  for (const wide of [80, 54, 34, 20, 9]) {
    C.strokeStyle = "rgba(142,98,56,.13)";
    C.lineWidth = wide;
    trace(C, p.map(([x, y]) => [x + R.r(-3, 3), y + R.r(-3, 3)]));
    C.stroke();
  }
  C.filter = "none";
  // it was folded in three
  for (const t of [0.35, 0.675]) {
    const y = m + (h - 2 * m) * t;
    const g = C.createLinearGradient(0, y - 26, 0, y + 30);
    g.addColorStop(0, "rgba(255,248,226,0)");
    g.addColorStop(0.44, "rgba(255,248,226,.5)");
    g.addColorStop(0.47, "rgba(110,78,48,.3)");
    g.addColorStop(0.6, "rgba(110,78,48,.12)");
    g.addColorStop(1, "rgba(110,78,48,0)");
    C.fillStyle = g;
    C.fillRect(0, y - 26, w, 56);
  }
  C.restore();
  for (const t of [0.35, 0.675]) {
    const y = m + (h - 2 * m) * t;
    pen(L, [[m + 4, y], [w * 0.4, y - 2], [w - m - 4, y + 1]], 0.9, { passes: 1, a: 0.3, gap: 0.24 });
  }
  pen(L, loop(p), 1.7, { wob: 0.7 });
  if (!even) {
    // where it was franked, in tired ink: a tower in a ring
    const [x, y] = [w - m - 92, m + 62];
    const faint = { passes: 1, gap: 0.12, wob: 0.5, a: 0.34 };
    for (const r of [39, 28]) pen(L, loop(ring(x, y, r, r * 0.97, 34)), 1.9, faint);
    pen(L, [[-10, 17], [-8, -3], [-13, -5], [-13, -15], [-7, -15], [-7, -10], [-3, -10], [-3, -15], [3, -15], [3, -10], [7, -10], [7, -15], [13, -15], [13, -5], [8, -3], [10, 17], [-10, 17]].map(([u, v]) => [x + u, y + v]), 1.6, { ...faint, wob: 0.25, gap: 0.05 });
    pen(L, [[x - 3, y + 16], [x - 3, y + 8], [x, y + 4], [x + 3, y + 8], [x + 3, y + 16]], 1.5, { ...faint, wob: 0.1 });
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * TAU;
      pen(L, [[x + Math.cos(a) * 31, y + Math.sin(a) * 30.5], [x + Math.cos(a + 0.12) * 35.5, y + Math.sin(a + 0.12) * 35]], 1.8, faint);
    }
    for (let k = 0; k < 4; k++) pen(L, Array.from({ length: 11 }, (_, i) => [x - 146 + i * 10, y - 16 + k * 10 + Math.sin(i * 1.05 + k * 0.2) * 3]), 1.6, faint);
  }
  // a corner that will not lie flat
  const fold = [[w - m + 3, h - m - 32], ...quad([w - m + 3, h - m - 32], [w - m - 20, h - m - 26], [w - m - 27, h - m + 1], 8)];
  wash(L, [...fold, [w - m - 9, h - m - 7]], mix("#efe2c4", "#a57f52", 0.35), { blots: 1, lit: 0.1, dark: 0.25, pale: false });
  pen(L, fold, 1.5, { passes: 1 });
  // the broken seal: one half stayed on each end of the sheet
  const wax = (x, y, from, to, turn) => {
    const [c, s] = [Math.cos(turn), Math.sin(turn)];
    const at = (u, v) => [x + u * c - v * s, y + u * s + v * c];
    const round = Array.from({ length: 16 }, (_, k) => {
      const a = from + ((to - from) * k) / 15;
      const r = 25 + Math.sin(a * 3 + 1) * 2.4 + Math.sin(a * 5) * 1.6;
      return at(Math.cos(a) * r, Math.sin(a) * r);
    });
    const crack = [at(9, 1), at(2, -5), at(-7, 3)];
    const q = [...round, ...crack];
    shadow(L, q, 0.6, 4, -2, 4);
    wash(L, q, "#83302f", { blots: 3, lit: 0.45, dark: 0.45, warm: 0.7 });
    pen(L, loop(q), 1.7, { wob: 0.3 });
    pen(L, Array.from({ length: 12 }, (_, k) => {
      const a = from + 0.25 + ((to - from - 0.5) * k) / 11;
      return at(Math.cos(a) * 16, Math.sin(a) * 16);
    }), 1.2, { passes: 1, a: 0.8, wob: 0.3 });
    C.strokeStyle = rgba("#e8b49a", 0.55);
    C.lineWidth = 2;
    C.beginPath();
    round.slice(4, 11).forEach(([a, b], i) => (i ? C.lineTo(x + (a - x) * 0.84, y + (b - y) * 0.84) : C.moveTo(x + (a - x) * 0.84, y + (b - y) * 0.84)));
    C.stroke();
  };
  wax(w / 2, h - m - 6, 0, Math.PI, 0.05);
  // two pins hold it on the board
  for (const [x, y] of [[m + 20, m + 20], [w - m - 20, m + 15]]) {
    shadow(L, ring(x, y, 7, 7, 14), 0.6, 3, -3, 4);
    wash(L, ring(x, y, 7, 7, 14), "#b08a4a", { blots: 0, lit: 0.6, dark: 0.5 });
    pen(L, loop(ring(x, y, 7, 7, 14)), 1.5, { passes: 1, wob: 0.2 });
  }
  const done = finish(L, scale, { edge: 0.8, loose: 0.4 });
  light(done, even ? "#ecdcc6" : "#b3a48f", even ? [] : [[w * 0.74, -30, w * 1.05, "#ffb98e", 0.42]]);
  return done.out;
}
