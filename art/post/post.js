// Owl post: old envelopes, the strap and wax that close them, the letter inside, and the owl that brought them.
// Everything is blank. The page writes the questions and answers.

import { bounds, hatch, layer, mix, pen, puddle, quad, rgba, TAU, trace, wash } from "../castle/tools.js";
import { paintLayer } from "../castle/watercolour.js";

const papers = {
  "envelope-1": { base: "#d6c49f", seed: 3, stain: "#94714c", mark: "wave" },
  "envelope-2": { base: "#b9bab5", seed: 14, stain: "#656b78", mark: "round" },
  "envelope-3": { base: "#cfb096", seed: 27, stain: "#855a48", mark: "none" },
  "envelope-4": { base: "#c2b999", seed: 31, stain: "#736c50", mark: "wave" },
};
const waxes = { "seal-1": ["#7a2f30", 5], "seal-2": ["#2f4568", 8], "seal-3": ["#3f5647", 12], "seal-4": ["#553f69", 19] };

/** One sheet of old paper: stained unevenly, darker where hands have held it. */
function paper(L, pts, base, stain, o = {}) {
  const { C, R } = L;
  const { spots = 16, rim = 0.4 } = o;
  const [x0, y0, x1, y1] = bounds(pts);
  const s = Math.min(x1 - x0, y1 - y0);
  L.I.fillStyle = "#000";
  trace(L.I, pts);
  L.I.fill();
  C.save();
  trace(C, pts);
  C.clip();
  C.fillStyle = base;
  C.fillRect(x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8);
  for (let k = 0; k < spots; k++) puddle(L, R.r(x0, x1), R.r(y0, y1), s * R.r(0.2, 0.7), s * R.r(0.15, 0.5), R.pick([stain, mix(base, "#fff3d8", 0.6), mix(base, stain, 0.6)]), R.r(0.05, 0.15));
  C.lineJoin = "round";
  for (const w of [70, 52, 36, 24, 14, 7]) {
    C.strokeStyle = rgba(mix(stain, "#3a2a22", 0.3), rim * 0.24);
    C.lineWidth = w * Math.min(1, s / 190);
    trace(C, pts.map(([x, y]) => [x + R.r(-3, 3), y + R.r(-3, 3)]));
    C.stroke();
  }
  C.restore();
}

/** A sheet edge that was cut by hand. */
function rough(L, corners, step = 46, by = 1.6) {
  const { R } = L;
  return corners.flatMap(([x, y], k) => {
    const [bx, by_] = corners[(k + 1) % corners.length];
    const n = Math.max(1, Math.round(Math.hypot(bx - x, by_ - y) / step));
    return Array.from({ length: n }, (_, i) => [x + ((bx - x) * i) / n + (i ? R.r(-by, by) : 0), y + ((by_ - y) * i) / n + (i ? R.r(-by, by) : 0)]);
  });
}

function shadow(L, pts, dx, dy, a) {
  const { C } = L;
  for (let k = 5; k > 0; k--) {
    C.fillStyle = `rgba(7,9,18,${a / 5})`;
    trace(C, pts.map(([x, y]) => [x + dx * (k / 5), y + dy * (k / 5)]));
    C.fill();
  }
}

function envelope(scale, { base, seed, stain, mark }) {
  const size = [620, 216];
  const L = layer(scale, seed, size);
  const { C, I, R } = L;
  const e = rough(L, [[9, 8 + R.r(-3, 3)], [609, 7 + R.r(-3, 3)], [607 + R.r(-3, 3), 199], [11 + R.r(-3, 3), 200]]);
  shadow(L, e, 4, 13, 0.75);
  paper(L, e, base, stain);
  // the folds of the back press through the front
  const faint = { passes: 1, a: 0.24, gap: 0.2 };
  pen(L, [[12, 12], [250, 132], [330, 134]], 1, faint);
  pen(L, [[606, 12], [400, 128], [330, 134]], 1, faint);
  pen(L, [[14, 188], [606, 187]], 1, { ...faint, a: 0.34 });
  // a soft crease and a turned corner
  const d = R.r(20, 32);
  const [cx, cy] = [11, 200];
  const fold = [[cx - 2, cy - d], [cx + d * 1.2, cy + 2], [cx + d * 0.9, cy - d * 0.8]];
  C.fillStyle = mix(base, stain, 0.45);
  trace(C, fold);
  C.fill();
  pen(L, [fold[1], fold[2], fold[0]], 1.2, { passes: 1 });
  // where it was franked, in tired ink
  const stamp = (draw) => {
    I.save();
    I.globalAlpha = 0.36;
    draw();
    I.restore();
  };
  if (mark === "wave") {
    stamp(() => {
      for (let k = 0; k < 5; k++) pen(L, Array.from({ length: 13 }, (_, i) => [356 + i * 10, 62 + k * 9 + Math.sin(i * 1.05 + k * 0.2) * 3.4]), 1.7, { passes: 1, gap: 0.12, wob: 0.4 });
    });
  }
  if (mark === "round") {
    stamp(() => {
      const ring = (r) => pen(L, Array.from({ length: 30 }, (_, k) => [424 + Math.cos((k / 29) * TAU) * r, 88 + Math.sin((k / 29) * TAU) * r * 0.96]), 1.9, { passes: 1, gap: 0.1, wob: 0.5 });
      ring(38);
      ring(27);
      pen(L, [[402, 82], [446, 80]], 1.8, { passes: 1, gap: 0.1 });
      pen(L, [[402, 95], [446, 93]], 1.8, { passes: 1, gap: 0.1 });
    });
  }
  for (let k = 0; k < 9; k++) {
    I.fillStyle = `rgba(255,255,255,${R.r(0.2, 0.7)})`;
    I.beginPath();
    I.arc(R.r(30, 560), R.r(20, 190), R.r(0.6, 1.9), 0, TAU);
    I.fill();
  }
  pen(L, [...e, e[0]], 1.7, { wob: 0.8 });
  pen(L, [[24, 201], [600, 200]], 1.8, { passes: 1, a: 0.8 });
  return paintLayer(L, scale, { edge: 0.7, loose: 0.35 });
}

/** The paper strap that comes up over the lower edge. */
function strap(scale) {
  const L = layer(scale, 6, [100, 130]);
  const p = rough(L, [[15, 24], [30, 9], [70, 8], [85, 23], [87, 122], [13, 123]], 30, 1.2);
  shadow(L, p, 4, 4, 0.4);
  paper(L, p, "#b3966a", "#6e4c33", { spots: 8 });
  pen(L, [[26, 26], [25, 121]], 1, { passes: 1, a: 0.5 });
  pen(L, [[75, 25], [76, 121]], 1, { passes: 1, a: 0.5 });
  pen(L, [...p, p[0]], 1.7);
  hatch(L, p, 0.72, 6, 0.32);
  return paintLayer(L, scale, { edge: 0.9, loose: 0.35 });
}

/** Wax, poured by hand and pressed with a little tower. */
function seal(scale, [wax, seed]) {
  const L = layer(scale, seed, [110, 110]);
  const { C, I, R } = L;
  const ph = R() * 9;
  const blob = (r, wild) => Array.from({ length: 40 }, (_, k) => {
    const t = (k / 40) * TAU;
    const q = r + (Math.sin(t * 3 + ph) * 2.6 + Math.sin(t * 5 + ph * 2) * 1.9 + Math.sin(t * 2 + ph * 3) * 2) * wild;
    return [54 + Math.cos(t) * q, 53 + Math.sin(t) * q];
  });
  const out = blob(41, 1.2);
  shadow(L, out, 4, 7, 0.7);
  wash(L, out, wax, { blots: 3, lit: 0.3, dark: 0.5, warm: 0.6 });
  const dish = blob(28, 0.25);
  C.fillStyle = rgba("#0c0a14", 0.28);
  trace(C, dish);
  C.fill();
  C.lineWidth = 3;
  C.strokeStyle = rgba(mix(wax, "#f0c9ae", 0.6), 0.7);
  C.beginPath();
  C.arc(54, 53, 35, 3.3, 4.9);
  C.stroke();
  C.lineWidth = 2;
  C.strokeStyle = rgba(mix(wax, "#f0c9ae", 0.5), 0.6);
  C.beginPath();
  C.arc(54, 53, 28, 0.2, 1.7);
  C.stroke();
  const tower = [[43, 70], [45, 50], [41, 48], [41, 41], [46, 42], [46, 45], [51, 45], [51, 41], [57, 41], [57, 45], [62, 45], [62, 42], [67, 41], [67, 48], [63, 50], [65, 70]];
  C.fillStyle = rgba(mix(wax, "#f0c9ae", 0.42), 0.85);
  trace(C, tower.map(([x, y]) => [x, y - 2]));
  C.fill();
  pen(L, [...tower.map(([x, y]) => [x, y - 2]), [43, 68]], 1.2, { passes: 1, wob: 0.3, gap: 0.02 });
  I.fillStyle = "#fff";
  I.beginPath();
  I.ellipse(54, 61, 3, 6, 0, 0, TAU);
  I.fill();
  pen(L, [...dish, dish[0]], 1.2, { passes: 1, wob: 0.4 });
  pen(L, [...out, out[0]], 1.9, { wob: 0.5 });
  hatch(L, out, 0.78, 5, 0.42);
  return paintLayer(L, scale, { edge: 1.2, loose: 0.3 });
}

/** The answer's sheet. Only its foot is ever fully seen: the top stays under the envelope. */
function letter(scale) {
  const L = layer(scale, 41, [580, 560]);
  const p = rough(L, [[10, 4], [570, 3], [573, 541], [8, 544]], 40, 2.2);
  shadow(L, p, 4, 10, 0.7);
  paper(L, p, "#e9dcc0", "#b58f60", { spots: 22, rim: 0.3 });
  for (const y of [186, 366]) {
    pen(L, [[12, y], [568, y - 3]], 1, { passes: 1, a: 0.26, gap: 0.2 });
    L.C.fillStyle = "rgba(120,92,60,.1)";
    L.C.fillRect(10, y, 560, 16);
  }
  pen(L, [...p, p[0]], 1.6);
  return paintLayer(L, scale, { edge: 0.6, loose: 0.35 });
}

/** What the owl carries. */
function parcel(L) {
  const { C } = L;
  const sheet = [[112, 190], [206, 172], [216, 226], [122, 245]];
  shadow(L, sheet, 3, 6, 0.6);
  paper(L, sheet, "#dccba6", "#a57f52", { spots: 7 });
  pen(L, [...sheet, sheet[0]], 1.8);
  pen(L, [sheet[0], [165, 214], sheet[1]], 1.3, { passes: 1 });
  C.fillStyle = "#7a2f30";
  C.beginPath();
  C.ellipse(166, 214, 8.5, 8, 0, 0, TAU);
  C.fill();
  pen(L, Array.from({ length: 12 }, (_, k) => [166 + Math.cos((k / 11) * TAU) * 8.5, 214 + Math.sin((k / 11) * TAU) * 8]), 1.4, { passes: 1, wob: 0.3, gap: 0 });
}

/** The owl, standing with its feet at (170, 404), with or without a letter in its beak. */
export function owl(L, post = true) {
  const { C, I, R } = L;
  const BROWN = "#5e4a40";
  const BUFF = "#a88d70";
  const feather = (x, y, w, h, tilt, a = 0.7) => {
    const at = (u, v) => [x + u * w * Math.cos(tilt) - v * h * Math.sin(tilt), y + u * w * Math.sin(tilt) + v * h * Math.cos(tilt)];
    pen(L, [at(-0.5, 0), at(-0.42, 0.55), at(0, 1), at(0.42, 0.55), at(0.5, 0)], 1.1, { passes: 1, a, wob: 0.4, gap: 0.05 });
  };
  // tail
  const tail = [[196, 340], [250, 420], [262, 470], [236, 478], [206, 462], [168, 380]];
  wash(L, tail, BROWN, { blots: 5, warm: 0.6 });
  for (const d of [0, 14, 28]) pen(L, [[190 + d * 0.4, 360], [222 + d, 466 - d * 0.2]], 1.1, { passes: 1 });
  pen(L, tail, 2);
  for (const x of [140, 184]) {
    const leg = [[x - 13, 380], [x + 14, 380], [x + 10, 404], [x - 10, 404]];
    wash(L, leg, mix(BUFF, BROWN, 0.4), { blots: 1 });
    pen(L, [leg[0], leg[3]], 1.4, { passes: 1 });
    pen(L, [leg[1], leg[2]], 1.6, { passes: 1 });
  }
  // body
  const body = [...quad([104, 196], [66, 300], [122, 388], 14), ...quad([122, 388], [168, 418], [214, 386], 8), ...quad([214, 386], [262, 290], [226, 192], 14)];
  wash(L, body, BUFF, { blots: 9, warm: 0.7, lit: 0.34, dark: 0.5 });
  for (let r = 0; r < 9; r++) {
    for (let k = 0; k < 6; k++) {
      const x = 108 + k * 19 + (r % 2) * 9 + R.r(-3, 3);
      const y = 212 + r * 19 + R.r(-3, 3);
      if (x > 206 || (x < 112 && r > 6)) continue;
      feather(x, y, 13, 12, R.r(-0.15, 0.15), 0.6);
      if (R() < 0.7) {
        C.fillStyle = rgba(BROWN, R.r(0.35, 0.7));
        C.beginPath();
        C.ellipse(x, y + 6, 2.6, 6, 0, 0, TAU);
        C.fill();
      }
    }
  }
  // the near wing, folded
  const wing = [...quad([206, 184], [268, 226], [262, 320], 12), ...quad([262, 320], [256, 384], [234, 432], 10), ...quad([234, 432], [204, 372], [196, 312], 10), ...quad([196, 312], [186, 244], [206, 184], 10)];
  wash(L, wing, BROWN, { blots: 8, warm: 0.6, lit: 0.36, dark: 0.55 });
  for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) feather(208 + k * 14 + r * 1.5, 214 + r * 20 + k * 5, 14, 15, -0.16, 0.8);
  for (let k = 0; k < 6; k++) pen(L, quad([204 + k * 9, 318 + k * 3], [212 + k * 9, 366], [230 + k * 3, 424 - k * 13], 8), 1.4, { passes: 1, a: 0.85 });
  for (let k = 0; k < 5; k++) {
    C.fillStyle = rgba("#c8b08f", 0.4);
    C.beginPath();
    C.ellipse(222 + k * 7, 330 + (k % 3) * 18, 5, 3, 0.5, 0, TAU);
    C.fill();
  }
  pen(L, wing, 2.2);
  // the far wing, only its edge
  const far = [...quad([108, 196], [64, 262], [84, 372], 14), ...quad([84, 372], [102, 330], [112, 230], 10)];
  wash(L, far, mix(BROWN, "#1c2033", 0.2), { blots: 4, warm: 0.5, lit: 0.5 });
  for (let k = 0; k < 4; k++) pen(L, quad([104 - k * 5, 236 + k * 26], [92 - k * 2, 270 + k * 24], [86, 330 + k * 9], 6), 1.1, { passes: 1, a: 0.8 });
  pen(L, far, 2);
  // head, turned a little towards us, with two ragged tufts
  const head = [[98, 176], [84, 140], [90, 104], [88, 64], [116, 84], [152, 76], [192, 78], [226, 54], [230, 98], [240, 136], [230, 176], [204, 206], [164, 218], [122, 206]];
  const round = head.flatMap((p, k) => {
    const n = head[(k + 1) % head.length];
    const tuft = k === 3 || k === 7;
    return tuft ? [p] : [p, [(p[0] + n[0]) / 2 + (((p[0] + n[0]) / 2 - 164) * 0.035), (p[1] + n[1]) / 2 + (((p[1] + n[1]) / 2 - 140) * 0.035)]];
  });
  wash(L, round, BROWN, { blots: 8, warm: 0.6, lit: 0.36, dark: 0.5 });
  pen(L, [...round, round[0]], 2.1);
  for (let k = 0; k < 26; k++) {
    const x = R.r(100, 226);
    pen(L, [[x, R.r(84, 104)], [x + (x - 164) * 0.05, R.r(106, 118)]], 1, { passes: 1, a: 0.65 });
  }
  // the face: two dished discs that meet over the beak
  for (const s of [-1, 1]) {
    const [cx, cy] = [164 + s * 33, 142];
    const disc = Array.from({ length: 26 }, (_, k) => {
      const t = (k / 26) * TAU;
      return [cx + Math.cos(t) * (36 + (Math.cos(t) * s > 0 ? 3 : -3)), cy + Math.sin(t) * 40 + (Math.sin(t) > 0 ? 4 : 0)];
    });
    wash(L, disc, "#bda585", { blots: 4, warm: 0.7, lit: s < 0 ? 0.3 : 0.12, dark: s < 0 ? 0.2 : 0.4 });
    for (let k = 0; k < 24; k++) {
      const t = (k / 24) * TAU + R.r(-0.06, 0.06);
      pen(L, [[cx + Math.cos(t) * R.r(18, 23), cy + Math.sin(t) * R.r(19, 24)], [cx + Math.cos(t) * R.r(30, 35), cy + Math.sin(t) * R.r(32, 38)]], 0.95, { passes: 1, a: 0.6, wob: 0.3 });
    }
    pen(L, [...disc, disc[0]], 1.6);
    // the eye: bare paper round a wide pupil, half under its lid
    C.fillStyle = "#d9b985";
    C.beginPath();
    C.arc(cx - s * 3, cy, 15, 0, TAU);
    C.fill();
    I.fillStyle = "#000";
    I.beginPath();
    I.arc(cx - s * 3, cy, 15, 0, TAU);
    I.fill();
    I.fillStyle = "#fff";
    I.beginPath();
    I.arc(cx - s * 2, cy + 1, 8.6, 0, TAU);
    I.fill();
    I.fillStyle = "#000";
    I.beginPath();
    I.arc(cx - s * 2 - 3, cy - 3, 2.3, 0, TAU);
    I.fill();
    pen(L, Array.from({ length: 18 }, (_, k) => [cx - s * 3 + Math.cos((k / 17) * TAU) * 15, cy + Math.sin((k / 17) * TAU) * 15]), 1.9, { passes: 1, wob: 0.3, gap: 0 });
    const lid = [[cx - s * 21, cy + 2], ...quad([cx - s * 19, cy - 2], [cx - s * 4, cy - 14], [cx + s * 15, cy - 13], 8), [cx + s * 12, cy - 20], [cx - s * 16, cy - 15]];
    wash(L, lid, mix(BROWN, "#bda585", 0.25), { blots: 1 });
    pen(L, lid.slice(0, 10), 2.6, { wob: 0.4, gap: 0 });
  }
  // the brow comes down between the eyes
  const brow = [[164, 96], [178, 120], [170, 146], [164, 152], [158, 146], [150, 120]];
  wash(L, brow, BROWN, { blots: 2, warm: 0.6 });
  pen(L, [[150, 118], [158, 146]], 1.3, { passes: 1 });
  pen(L, [[178, 118], [170, 146]], 1.3, { passes: 1 });
  // the letter it still has to deliver
  if (post) parcel(L);
  // beak, closed over the edge of it
  const beak = [[153, 150], [164, 144], [175, 150], [173, 172], [165, 190], [156, 172]];
  wash(L, beak, "#4b4650", { blots: 2, lit: 0.6 });
  pen(L, [...beak, beak[0]], 1.9, { wob: 0.4 });
  // feet
  for (const x of [140, 184]) {
    for (const d of [-13, 0, 13]) {
      const toe = [[x + d * 0.5 - 5, 396], [x + d * 0.5 + 5, 396], [x + d * 1.25 + 5, 410], [x + d * 1.3, 415], [x + d * 1.2 - 5, 410]];
      wash(L, toe, "#7b6552", { blots: 1, lit: 0.5 });
      pen(L, [...toe, toe[0]], 1.4, { passes: 1, wob: 0.4 });
      pen(L, [[x + d * 1.25, 411], [x + d * 1.5, 420]], 2.6, { passes: 1, wob: 0.2, gap: 0 });
    }
  }
}

function owlPicture(scale) {
  const L = layer(scale, 23, [330, 490]);
  owl(L);
  return paintLayer(L, scale, { edge: 1.1, loose: 0.4 });
}

export const names = [...Object.keys(papers), "strap", ...Object.keys(waxes), "letter", "owl"];

export function postPicture(scale, name) {
  if (name in papers) return envelope(scale, papers[name]);
  if (name in waxes) return seal(scale, waxes[name]);
  return { strap, letter, owl: owlPicture }[name](scale);
}
