// The owl of the owl post, with the letter in its beak. The place where it lives is in art/owlery/.

import { bounds, group, layer, mix, pen, puddle, quad, rgba, TAU, trace, wash } from "../castle/tools.js";
import { paintLayer } from "../castle/watercolour.js";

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

function shadow(L, pts, dx, dy, a) {
  const { C } = L;
  for (let k = 5; k > 0; k--) {
    C.fillStyle = `rgba(7,9,18,${a / 5})`;
    trace(C, pts.map(([x, y]) => [x + dx * (k / 5), y + dy * (k / 5)]));
    C.fill();
  }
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

// ---- the owl ----------------------------------------------------------------------------------
// It is painted in parts, so the page can turn its head and move its eyes.
// All parts share one sheet of 330 x 490 units, where its feet stand at (170, 404).

const BROWN = "#5e4a40";
const BUFF = "#a88d70";
const EYES = [-1, 1].map((s) => ({ s, cx: 164 + s * 33, cy: 142 }));

const ring = (x, y, r, n = 18) => Array.from({ length: n }, (_, k) => [x + Math.cos((k / (n - 1)) * TAU) * r, y + Math.sin((k / (n - 1)) * TAU) * r]);

function dot(c, x, y, r, colour) {
  c.fillStyle = colour;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}

/** One small feather of its coat. */
function plume(L, x, y, w, h, tilt, a = 0.7) {
  const at = (u, v) => [x + u * w * Math.cos(tilt) - v * h * Math.sin(tilt), y + u * w * Math.sin(tilt) + v * h * Math.cos(tilt)];
  pen(L, [at(-0.5, 0), at(-0.42, 0.55), at(0, 1), at(0.42, 0.55), at(0.5, 0)], 1.1, { passes: 1, a, wob: 0.4, gap: 0.05 });
}

/** `bare` has its right side painted too, which a folded wing hides. */
function trunk(L, bare = false) {
  const { C, R } = L;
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
  const body = [...quad([104, 196], [66, 300], [122, 388], 14), ...quad([122, 388], [168, 418], [214, 386], 8), ...quad([214, 386], [262, 290], [226, 192], 14)];
  wash(L, body, BUFF, { blots: 9, warm: 0.7, lit: 0.34, dark: 0.5 });
  for (let r = 0; r < 9; r++) {
    for (let k = 0; k < (bare ? 8 : 6); k++) {
      const x = 108 + k * 19 + (r % 2) * 9 + R.r(-3, 3);
      const y = 212 + r * 19 + R.r(-3, 3);
      if (x > (bare ? 232 - Math.max(0, r - 5) * 8 : 206) || (x < 112 && r > 6)) continue;
      plume(L, x, y, 13, 12, R.r(-0.15, 0.15), 0.6);
      if (R() < 0.7) {
        C.fillStyle = rgba(BROWN, R.r(0.35, 0.7));
        C.beginPath();
        C.ellipse(x, y + 6, 2.6, 6, 0, 0, TAU);
        C.fill();
      }
    }
  }
  if (bare) pen(L, body, 2);
}

function foldedWings(L) {
  const { C, I } = L;
  // the near wing
  const wing = [...quad([206, 184], [268, 226], [262, 320], 12), ...quad([262, 320], [256, 384], [234, 432], 10), ...quad([234, 432], [204, 372], [196, 312], 10), ...quad([196, 312], [186, 244], [206, 184], 10)];
  wash(L, wing, BROWN, { blots: 8, warm: 0.6, lit: 0.36, dark: 0.55 });
  I.save();
  trace(I, wing);
  I.clip();
  for (let r = 0; r < 5; r++) for (let k = 0; k < 4; k++) plume(L, 208 + k * 14 + r * 1.5, 214 + r * 20 + k * 5, 14, 15, -0.16, 0.8);
  I.restore();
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
}

/** The head without its face: round, with two ragged tufts. */
function skull(L) {
  const { R } = L;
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
}

/** One of the two dished discs that meet over the beak. */
function disc(L, { s, cx, cy }) {
  const { R } = L;
  const edge = Array.from({ length: 26 }, (_, k) => {
    const t = (k / 26) * TAU;
    return [cx + Math.cos(t) * (36 + (Math.cos(t) * s > 0 ? 3 : -3)), cy + Math.sin(t) * 40 + (Math.sin(t) > 0 ? 4 : 0)];
  });
  wash(L, edge, "#bda585", { blots: 4, warm: 0.7, lit: s < 0 ? 0.3 : 0.12, dark: s < 0 ? 0.2 : 0.4 });
  for (let k = 0; k < 24; k++) {
    const t = (k / 24) * TAU + R.r(-0.06, 0.06);
    pen(L, [[cx + Math.cos(t) * R.r(18, 23), cy + Math.sin(t) * R.r(19, 24)], [cx + Math.cos(t) * R.r(30, 35), cy + Math.sin(t) * R.r(32, 38)]], 0.95, { passes: 1, a: 0.6, wob: 0.3 });
  }
  pen(L, [...edge, edge[0]], 1.6);
}

/** The eye is bare paper round a wide pupil, half under its lid. */
function iris(L, { s, cx, cy }) {
  dot(L.C, cx - s * 3, cy, 15, "#d9b985");
  dot(L.I, cx - s * 3, cy, 15, "#000");
}

const rim = (L, { s, cx, cy }) => pen(L, ring(cx - s * 3, cy, 15), 1.9, { passes: 1, wob: 0.3, gap: 0 });

function pupil(L, { s, cx, cy }) {
  dot(L.I, cx - s * 2, cy + 1, 8.6, "#fff");
  dot(L.I, cx - s * 2 - 3, cy - 3, 2.3, "#000");
}

function lid(L, { s, cx, cy }) {
  const skin = [[cx - s * 21, cy + 2], ...quad([cx - s * 19, cy - 2], [cx - s * 4, cy - 14], [cx + s * 15, cy - 13], 8), [cx + s * 12, cy - 20], [cx - s * 16, cy - 15]];
  wash(L, skin, mix(BROWN, "#bda585", 0.25), { blots: 1 });
  pen(L, skin.slice(0, 10), 2.6, { wob: 0.4, gap: 0 });
}

/** The same eye, shut: the lid comes down to a dark, tired line. */
function shutEye(L, { s, cx, cy }) {
  const x = cx - s * 3;
  const skin = ring(x, cy, 16.4, 24);
  wash(L, skin, mix(BROWN, "#bda585", 0.72), { blots: 1, warm: 0.8, lit: 0.3, dark: 0.2 });
  pen(L, skin.slice(12, 24), 1.4, { passes: 1, wob: 0.3 });
  pen(L, quad([x - 16, cy + 2], [x, cy + 17], [x + 16, cy + 2], 10), 2.6, { wob: 0.4, gap: 0 });
  for (const d of [-9, -3, 3, 9]) pen(L, [[x + d, cy + 9 - Math.abs(d) * 0.25], [x + d * 1.25, cy + 14.5 - Math.abs(d) * 0.3]], 1.2, { passes: 1, wob: 0.2, gap: 0 });
  pen(L, quad([x - 12, cy - 4], [x, cy + 4], [x + 12, cy - 4], 8), 1, { passes: 1, a: 0.5 });
}

/** Comes down between the eyes. */
function brow(L) {
  wash(L, [[164, 96], [178, 120], [170, 146], [164, 152], [158, 146], [150, 120]], BROWN, { blots: 2, warm: 0.6 });
  pen(L, [[150, 118], [158, 146]], 1.3, { passes: 1 });
  pen(L, [[178, 118], [170, 146]], 1.3, { passes: 1 });
}

/** Closed over the edge of the letter it still has to deliver. */
function beak(L) {
  const horn = [[153, 150], [164, 144], [175, 150], [173, 172], [165, 190], [156, 172]];
  wash(L, horn, "#4b4650", { blots: 2, lit: 0.6 });
  pen(L, [...horn, horn[0]], 1.9, { wob: 0.4 });
}

function feet(L) {
  for (const x of [140, 184]) {
    for (const d of [-13, 0, 13]) {
      const toe = [[x + d * 0.5 - 5, 396], [x + d * 0.5 + 5, 396], [x + d * 1.25 + 5, 410], [x + d * 1.3, 415], [x + d * 1.2 - 5, 410]];
      wash(L, toe, "#7b6552", { blots: 1, lit: 0.5 });
      pen(L, [...toe, toe[0]], 1.4, { passes: 1, wob: 0.4 });
      pen(L, [[x + d * 1.25, 411], [x + d * 1.5, 420]], 2.6, { passes: 1, wob: 0.2, gap: 0 });
    }
  }
}

/** The whole owl at once, with or without a letter in its beak. The great hall has one too. */
export function owl(L, post = true) {
  trunk(L);
  foldedWings(L);
  skull(L);
  for (const eye of EYES) for (const part of [disc, iris, pupil, rim, lid]) part(L, eye);
  brow(L);
  if (post) parcel(L);
  beak(L);
  feet(L);
}

/** The letters it brings, tied with string and held in its claws. */
function bundle(L) {
  const sheets = [
    [[96, 424], [226, 416], [231, 478], [101, 487], "#cfb096", "#855a48"],
    [[104, 418], [232, 424], [229, 484], [100, 477], "#b9bab5", "#656b78"],
    [[100, 414], [228, 413], [230, 473], [101, 475], "#d6c49f", "#94714c"],
  ];
  for (const [a, b, c, d, base, stain] of sheets) {
    const p = [a, b, c, d];
    shadow(L, p, 2, 5, 0.5);
    paper(L, p, base, stain, { spots: 6 });
    pen(L, [...p, a], 1.8);
  }
  pen(L, [[100, 414], [164, 450], [228, 413]], 1.3, { passes: 1, a: 0.7 });
  pen(L, [[162, 412], [165, 475]], 2.6, { passes: 1, wob: 0.4, gap: 0 });
  pen(L, [[99, 445], [231, 443]], 2.6, { passes: 1, wob: 0.4, gap: 0 });
  for (const d of [-1, 1]) pen(L, quad([164, 444], [164 + d * 20, 428], [164 + d * 17, 446], 8), 1.9, { passes: 1, wob: 0.3, gap: 0 });
}

/** One long flight feather, barred. It grows from (x, y) towards `turn`. */
function quill(L, x, y, turn, long, wide, base) {
  const { C, R } = L;
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const at = (u, v) => [x + u * long * c - v * wide * s, y + u * long * s + v * wide * c];
  const vane = [at(0, -0.25), at(0.3, -0.48), at(0.72, -0.5), at(0.93, -0.3), at(1, 0.02), at(0.93, 0.32), at(0.7, 0.5), at(0.3, 0.46), at(0, 0.25)];
  wash(L, vane, base, { blots: 3, warm: 0.6, lit: 0.3, dark: 0.4 });
  C.save();
  trace(C, vane);
  C.clip();
  C.lineWidth = long * 0.07;
  for (let u = 0.3 + R.r(-0.03, 0.03); u < 0.95; u += 0.2) {
    C.strokeStyle = rgba("#c8b08f", R.r(0.28, 0.45));
    trace(C, [at(u, -0.6), at(u + 0.05, 0), at(u, 0.6), at(u + 0.05, 0)]);
    C.stroke();
  }
  C.restore();
  pen(L, [at(0.05, 0), at(0.97, 0.02)], 1.1, { passes: 1, a: 0.8, wob: 0.5 });
  pen(L, vane, 1.7, { wob: 0.6 });
}

// An open wing, in two parts that bend at the wrist. Sheet of 360 x 270 units: the shoulder is at (330, 84) and the
// wrist at (176, 58). `flip` paints the owl's other wing, so the light still comes from the left.
const OPEN = [360, 270];

function openWing(L, hand, flip) {
  const { C, R } = L;
  const x = (v) => (flip ? OPEN[0] - v : v);
  const feather = (px, py, turn, long, wide, base) => quill(L, x(px), py, flip ? Math.PI - turn : turn, long, wide, base);
  const rad = (deg) => (deg * Math.PI) / 180;
  const dark = mix(BROWN, "#1c2033", 0.22);
  const down = (from, to, n, draw) => Array.from({ length: n }, (_, k) => draw(from + ((to - from) * k) / (n - 1), k / (n - 1)));
  if (hand) {
    down(98, 176, 8, (deg, t) => feather(176 - t * 34, 66 - t * 6, rad(deg), 128 + Math.sin(t * 2.4) * 38, 31 - t * 5, mix(dark, BROWN, t)));
    down(108, 172, 6, (deg, t) => feather(178 - t * 26, 62 - t * 6, rad(deg), 76 + t * 14, 27, mix(BROWN, BUFF, 0.18)));
  } else {
    down(84, 100, 7, (deg, t) => feather(322 - t * 142, 92 - t * 26, rad(deg), 112 + t * 24, 33, mix(dark, BROWN, 1 - t * 0.5)));
    down(86, 104, 7, (deg, t) => feather(324 - t * 144, 86 - t * 26, rad(deg), 70 + t * 6, 29, mix(BROWN, BUFF, 0.16)));
  }
  // the arm under its short feathers
  const top = hand ? [...quad([190, 42], [132, 34], [74, 66], 10), [66, 74], ...quad([84, 84], [140, 84], [188, 96], 8)] : [...quad([338, 62], [262, 68], [178, 40], 12), [164, 48], [168, 86], ...quad([180, 96], [262, 104], [338, 122], 12)];
  const arm = top.map(([a, b]) => [x(a), b]);
  wash(L, arm, mix(BROWN, BUFF, 0.1), { blots: 6, warm: 0.6, lit: 0.36, dark: 0.45 });
  for (let k = 0; k < (hand ? 12 : 22); k++) {
    const t = R();
    const [px, py] = hand ? [92 + t * 92, 64 + (1 - t) * 6 + R.r(-8, 16) * (0.4 + t * 0.6)] : [186 + t * 142, 60 + t * 18 + R.r(-6, 26)];
    plume(L, x(px), py, 13, 11, 0.1, 0.75);
  }
  C.fillStyle = rgba("#c8b08f", 0.35);
  for (let k = 0; k < 5; k++) {
    C.beginPath();
    C.ellipse(x(hand ? 100 + k * 18 : 200 + k * 26), hand ? 72 : 78 + k * 5, 5, 3, 0.4, 0, TAU);
    C.fill();
  }
  pen(L, arm, 2.1);
}

/** The whole owl in the air with a letter, its wings open. The owlery's roof has some, far away. */
export function flying(L) {
  const shoulder = (dx, draw) => group(L, { px: 0, py: 0, s: 1, dx, dy: 122 }, draw);
  for (const [dx, flip] of [[-248, false], [192, true]]) shoulder(dx, () => (openWing(L, true, flip), openWing(L, false, flip)));
  trunk(L, true);
  skull(L);
  for (const eye of EYES) for (const part of [disc, iris, pupil, rim, lid]) part(L, eye);
  brow(L);
  beak(L);
  feet(L);
  bundle(L);
}

const SHEET = [330, 490];
const face = (L) => {
  for (const eye of EYES) for (const part of [disc, iris, rim]) part(L, eye);
  brow(L);
  parcel(L);
  beak(L);
};
const both = (part) => (L) => EYES.forEach((eye) => part(L, eye));

// `view` is the piece of the sheet that is kept: x, y, width, height. components/Owl.tsx puts each part back by these numbers.
const parts = {
  "owl-body": { view: [70, 180, 210, 310], draw: (L) => (trunk(L, true), feet(L)) },
  "owl-wings": { view: [60, 176, 216, 264], draw: foldedWings },
  "owl-head": { view: [72, 44, 180, 184], draw: skull },
  "owl-face": { view: [82, 90, 164, 170], draw: face },
  "owl-pupils": { view: [120, 126, 88, 32], draw: both(pupil) },
  "owl-lids": { view: [106, 114, 116, 36], draw: both(lid) },
  "owl-shut": { view: [112, 120, 104, 44], draw: both(shutEye) },
};

export const names = Object.keys(parts);

export function postPicture(scale, name) {
  const { view, draw } = parts[name];
  const L = layer(scale, 23, SHEET);
  draw(L);
  return paintLayer(L, scale, { edge: 1.1, loose: 0.4 }, { view });
}
