// The door at the foot of the stair, in parts that lie on each other: the street at night, the light that comes on in it, the door
// itself, which turns on its hinges, and the stone arch in front. styles/people.css moves them.
// They share one page of 700 x 760. The box each picture is cut from is in PARTS, and in the CSS as parts of the arch.

import { canvas, hatch, layer, mix, pen, puddle, quad, rng, trace, wash } from "../castle/tools.js";
import { paintLayer } from "../castle/watercolour.js";
import { lift, ring } from "./frames.js";
import { lantern } from "./wall.js";

const loop = (p) => [...p, p[0]];
const FLOOR = 716;
const [CX, R0, SPRING] = [414, 150, 296]; // the arch in the face of the wall
const [IX, R1, SPRING1] = [401.5, 137.5, 302]; // and at the back of it, where the door hangs

/** left, top, width, height on the page */
export const PARTS = { arch: [184, 50, 460, 690], hole: [254, 146, 296, 574], leaf: [264, 152, 276, 562], crack: [244, 136, 316, 600] };

const outer = (d) => [[CX - R0 - d, FLOOR], [CX - R0 - d, SPRING], ...ring(CX, SPRING, R0 + d, (R0 + d) * 1.05, 28, Math.PI, Math.PI * 2), [CX + R0 + d, SPRING], [CX + R0 + d, FLOOR]];
const inner = (d) => [[IX - R1 - d, FLOOR], [IX - R1 - d, SPRING1], ...ring(IX, SPRING1, R1 + d, (R1 + d) * 1.05, 28, Math.PI, Math.PI * 2), [IX + R1 + d, SPRING1], [IX + R1 + d, FLOOR]];

const [x0, x1] = [262, 566];
const LAMP = [446, 420];

/** Every window of the street: left, top, width, height. The page lights them in groups: styles/people.css */
const WINDOWS = [
  [404, 470, 7, 10], [436, 478, 7, 10], [386, 492, 7, 10],
  [284, 424, 26, 44], [284, 326, 22, 34], [318, 428, 14, 38],
  [496, 424, 22, 42], [524, 420, 18, 46], [498, 516, 24, 40],
];

function pane(L, [x, y, w, h]) {
  L.I.fillStyle = "#000";
  L.I.fillRect(x, y, w, h);
  pen(L, loop([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]), 1.4, { passes: 1, wob: 0.3 });
  pen(L, [[x + w / 2, y], [x + w / 2, y + h]], 1, { passes: 1, wob: 0.2 });
  pen(L, [[x, y + h * 0.45], [x + w, y + h * 0.45]], 1, { passes: 1, wob: 0.2 });
}

const finish = (L, scale, box, loose = 0.6) => paintLayer(L, scale, { edge: 1.15, loose }, { view: box, grain: 0.7 });

/** Cuts a view of the street to the shape of the opening, a little larger, so its corners stay behind the arch. */
function cut(picture, scale) {
  const c = picture.getContext("2d") ?? canvas(picture.width, picture.height).getContext("2d");
  if (c.canvas !== picture) c.drawImage(picture, 0, 0);
  c.scale(scale, scale);
  c.translate(-PARTS.hole[0], -PARTS.hole[1]);
  c.globalCompositeOperation = "destination-in";
  trace(c, inner(6).map(([x, y]) => [x, y === FLOOR ? FLOOR + 10 : y]));
  c.fill();
  return c.canvas;
}

/** What you see through the door before anything is lit: the street at night, going up between the houses. */
export function paintStreet(scale) {
  const L = layer(Math.max(1.4, scale), 83);
  const { C, R } = L;
  const sky = C.createLinearGradient(0, 130, 0, 520);
  for (const [t, c] of [[0, "#16203f"], [0.5, "#26375f"], [0.85, "#465276"], [1, "#5d5f78"]]) sky.addColorStop(t, c);
  C.fillStyle = sky;
  C.fillRect(x0 - 20, 100, x1 - x0 + 40, FLOOR - 80);
  for (let k = 0; k < 14; k++) puddle(L, R.r(x0, x1), R.r(140, 470), R.r(40, 90), R.r(16, 40), R.pick(["#1d2746", "#3a5273", "#4c5a80", "#141a33"]), 0.4);
  for (let k = 0; k < 26; k++) {
    C.fillStyle = `rgba(240,228,200,${R.r(0.4, 0.95)})`;
    C.beginPath();
    C.arc(R.r(x0, x1), R.r(150, 360), R.r(0.7, 1.9), 0, 7);
    C.fill();
  }
  // far roofs, then the houses on both sides
  const far = [[x0, 640], [x0, 470], [330, 440], [352, 398], [376, 440], [392, 446], [398, 380], [408, 350], [418, 380], [424, 448], [452, 430], [474, 452], [x1, 440], [x1, 640]];
  wash(L, far, "#2e3957", { blots: 5, lit: 0.1, dark: 0.3 });
  pen(L, far.slice(1, -1), 1.3, { passes: 1, a: 0.8 });
  const dark = (w) => {
    C.fillStyle = "#1a2140";
    C.fillRect(...w);
    puddle(L, w[0] + w[2] * 0.4, w[1] + w[3] * 0.4, w[2] * 0.4, w[3] * 0.4, "#3f5075", 0.6, 4);
    pane(L, w);
  };
  WINDOWS.slice(0, 3).forEach(dark);
  const houseA = [[x0 - 20, 650], [x0 - 20, 270], [292, 236], [346, 338], [342, 350], [342, 612]];
  wash(L, houseA, "#2f2e48", { blots: 9, lit: 0.08, dark: 0.35, warm: 0.3 });
  const roofA = [[x0 - 20, 292], [x0 - 20, 214], [290, 214], [354, 344], [338, 352]];
  wash(L, roofA, "#432b38", { blots: 4, lit: 0.14, dark: 0.4 });
  hatch(L, roofA, 0.1, 7, 0.5);
  pen(L, loop(roofA), 1.9);
  pen(L, [[342, 350], [342, 612]], 1.8);
  for (const y of [404, 500]) pen(L, [[x0 - 20, y - 6], [342, y]], 1.6, { passes: 1 });
  const houseB = [[x1 + 20, 660], [x1 + 20, 330], [522, 300], [478, 384], [480, 604]];
  wash(L, houseB, "#37344c", { blots: 9, lit: 0.14, dark: 0.3, warm: 0.4 });
  const roofB = [[x1 + 20, 350], [x1 + 20, 268], [520, 278], [468, 382], [486, 392]];
  wash(L, roofB, "#2e3650", { blots: 4, lit: 0.24, dark: 0.3 });
  hatch(L, roofB, 0.3, 7, 0.45);
  pen(L, loop(roofB), 1.9);
  pen(L, [[480, 390], [480, 604]], 1.8);
  WINDOWS.slice(3).forEach(dark);
  // cobbles, running up the street
  const road = [[x0 - 20, FLOOR + 30], [x0 - 20, 640], [342, 606], [398, 566], [426, 566], [480, 598], [x1 + 20, 650], [x1 + 20, FLOOR + 30]];
  wash(L, road, "#3a3e5a", { blots: 14, lit: 0.06, dark: 0.12, warm: 0.2 });
  for (let row = 0; row < 15; row++) {
    const t = row / 14;
    const y = 572 + (FLOOR + 14 - 572) * t ** 1.5;
    const s = 5 + 24 * t ** 1.3;
    for (let x = 408 - (30 + 210 * t); x < 408 + 30 + 210 * t; x += s * 2.1) {
      const cx = x + (row % 2) * s + R.r(-2, 2);
      pen(L, ring(cx, y, s * 0.92, s * 0.36, 9, Math.PI * 0.95, Math.PI * 2.05), 0.9 + t * 0.6, { passes: 1, a: 0.4 + t * 0.4, wob: 0.3 });
    }
  }
  post(L, false);
  return cut(finish(L, scale, PARTS.hole), scale);
}

function post(L, lit) {
  const { C } = L;
  const [x, y] = LAMP;
  C.strokeStyle = "#2c2b3a";
  C.lineWidth = 7;
  C.beginPath();
  C.moveTo(x, 650);
  C.lineTo(x, y);
  C.stroke();
  for (const d of [-3.5, 3.5]) pen(L, [[x + d, 650], [x + d, y]], 1.5, { passes: 1, wob: 0.4 });
  const foot = [[x - 12, 656], [x - 7, 624], [x + 7, 624], [x + 12, 656]];
  wash(L, foot, "#34323f", { blots: 1 });
  pen(L, loop(foot), 1.6);
  pen(L, [[x - 16, y + 12], [x + 16, y + 12]], 3, { passes: 1, wob: 0.3 });
  lantern(L, x, y, 0.86, lit);
}

/** The lamp once it burns, and its light on the houses and the stones. */
export function paintLamp(scale) {
  const L = layer(Math.max(1.4, scale), 84);
  const [x, y] = LAMP;
  puddle(L, x, y - 32, 100, 112, "#a87456", 0.26, 16);
  puddle(L, x, y - 36, 74, 84, "#c98a4e", 0.3, 16);
  puddle(L, x, y - 40, 50, 56, "#e9a552", 0.6, 12);
  puddle(L, x - 6, 662, 124, 44, "#c98a4e", 0.3, 18);
  puddle(L, x - 8, 660, 84, 28, "#e0a259", 0.34, 16);
  puddle(L, x - 8, 658, 44, 13, "#f2bd6e", 0.5, 12);
  post(L, true);
  return cut(finish(L, scale, PARTS.hole), scale);
}

/** Every window of the street with someone at home, on nothing. */
export function paintWindows(scale) {
  const L = layer(Math.max(1.4, scale), 85);
  for (const w of WINDOWS) {
    const [x, y, wide, tall] = w;
    puddle(L, x + wide / 2, y + tall / 2, wide * 0.95, tall * 0.75, "#b8743f", 0.3, 9);
    L.C.fillStyle = "#f0ac50";
    L.C.fillRect(...w);
    puddle(L, x + wide / 2, y + tall / 2, wide * 0.5, tall * 0.5, "#ffe09a", 0.9, 5);
    pane(L, w);
  }
  return finish(L, scale, PARTS.hole);
}

/** The light that comes in around the shut door: a thin line, and a little of it on the stones and the sill. */
export function paintCrack(scale) {
  const L = layer(Math.max(1.6, scale), 93);
  const { C, R } = L;
  const line = inner(-2.4).map(([x, y]) => [x, Math.min(y, FLOOR - 9)]);
  for (const [w, a] of [[17, 0.07], [11, 0.1], [6.5, 0.2]]) {
    C.strokeStyle = `rgba(226,150,84,${a})`;
    C.lineWidth = w;
    trace(C, line);
    C.stroke();
  }
  puddle(L, IX, FLOOR - 1, 128, 7, "#e29654", 0.4, 12);
  C.lineCap = "round";
  const all = loop(line).flatMap((p, i, a) => (i ? Array.from({ length: 12 }, (_, k) => [a[i - 1][0] + ((p[0] - a[i - 1][0]) * k) / 12, a[i - 1][1] + ((p[1] - a[i - 1][1]) * k) / 12]) : []));
  for (let i = 1; i < all.length; i++) {
    C.strokeStyle = R.pick(["#f0ac50", "#ffce6b", "#ffce6b", "#ffe09a"]);
    C.lineWidth = 2.1 + Math.sin(i * 0.21) * 0.8 + R.r(-0.3, 0.3);
    C.beginPath();
    C.moveTo(...all[i - 1]);
    C.lineTo(...all[i]);
    C.stroke();
  }
  return finish(L, scale, PARTS.crack, 0.2);
}

/** The door, shut, seen from inside. Its hinges are on the left. */
export function paintLeaf(scale) {
  const L = layer(Math.max(1.5, scale), 87);
  const { C, I, R } = L;
  const low = FLOOR - 6;
  const gap = -4; // the light of the street comes in around it
  const shape = inner(gap).map(([x, y]) => [x, Math.min(y, low)]);
  const [a, b] = [IX - R1 - gap, IX + R1 + gap];
  wash(L, shape, "#6e4a38", { blots: 20, warm: 0.85, lit: 0.34, dark: 0.3, size: 0.5 });
  for (const s of [C, I]) { s.save(); trace(s, shape); s.clip(); }
  for (let k = 0; k < 6; k++) {
    const [p, q] = [a + ((b - a) * k) / 6, a + ((b - a) * (k + 1)) / 6];
    const plank = [[p, 140], [q, 140], [q, low], [p, low]];
    C.fillStyle = R.pick(["rgba(20,14,24,.2)", "rgba(184,132,99,.16)", "rgba(86,64,72,.2)", "rgba(20,14,24,.06)"]);
    trace(C, plank);
    C.fill();
    C.fillStyle = "rgba(12,9,18,.5)";
    C.fillRect(q - 2.4, 140, 3, low - 140);
    if (k) pen(L, [[p, 140], [p, low]], 1.9, { wob: 0.7 });
    for (let j = 0; j < 7; j++) {
      const x = p + R.r(8, q - p - 8);
      const y = R.r(160, low - 90);
      pen(L, quad([x, y], [x + R.r(-6, 6), y + 40], [x + R.r(-3, 3), y + R.r(60, 130)], 9), 0.9, { passes: 1, a: 0.5, gap: 0.1 });
    }
    if (k % 2) pen(L, ring((p + q) / 2, R.r(240, 600), 4.5, 8, 14), 1.1, { passes: 1, wob: 0.4 });
  }
  // two long hinges that end in a leaf, and studs on both
  for (const y of [SPRING1 + 34, 606]) {
    const strap = [[a - 4, y - 13], [a + 150, y - 8], ...quad([a + 150, y - 8], [a + 176, y - 30], [a + 206, y], 9), ...quad([a + 206, y], [a + 176, y + 30], [a + 150, y + 8], 9), [a - 4, y + 13]];
    C.fillStyle = "rgba(7,6,13,.45)";
    trace(C, strap.map(([u, v]) => [u + 5, v + 7]));
    C.fill();
    wash(L, strap, "#4a4754", { blots: 5, lit: 0.6, warm: 0.5 });
    pen(L, loop(strap), 1.9);
    for (const u of [16, 58, 100, 142, 182]) {
      const s = ring(a + u, y, 4.4, 4.4, 12);
      wash(L, s, "#77707a", { blots: 1, lit: 0.8 });
      pen(L, loop(s), 1.3, { passes: 1, wob: 0.2 });
    }
  }
  // the lock and the ring you pull
  const plate = [[b - 46, 452], [b - 16, 450], [b - 15, 520], [b - 31, 534], [b - 47, 521]];
  C.fillStyle = "rgba(7,6,13,.45)";
  trace(C, plate.map(([u, v]) => [u + 4, v + 6]));
  C.fill();
  wash(L, plate, "#4a4754", { blots: 3, lit: 0.6 });
  pen(L, loop(plate), 1.7);
  C.strokeStyle = "#a08a5c";
  C.lineWidth = 6;
  trace(C, ring(b - 31, 492, 13, 17, 24));
  C.stroke();
  pen(L, ring(b - 31, 492, 16.5, 20.5, 24), 1.5, { passes: 1 });
  pen(L, ring(b - 31, 492, 9.5, 13.5, 22), 1.3, { passes: 1 });
  for (const s of [C, I]) s.restore();
  pen(L, loop(shape), 2.4, { wob: 0.7, gap: 0.01 });
  return finish(L, scale, PARTS.leaf, 0.35);
}

/** The stones around the door, the thickness of the wall and the worn sill, with nothing in the opening. */
export function paintArch(scale) {
  const L = layer(Math.max(1.4, scale), 89);
  const { C, I, R } = L;
  const n = 13;
  const block = (q) => {
    wash(L, q, mix("#85786f", R.pick(["#6b6674", "#94806c", "#77707e"]), R.r(0.2, 0.9)), { blots: 4, warm: 0.6, lit: 0.42, dark: 0.36 });
    hatch(L, q, 0.65, 5, 0.4);
    pen(L, loop(q), 1.9, { over: 4, wob: 0.8 });
  };
  for (const s of [-1, 1]) {
    let y = FLOOR;
    while (y > SPRING + 6) {
      const tall = y - R.r(58, 82);
      const next = tall < SPRING + 30 ? SPRING : tall;
      const out = R.r(42, 62);
      block([[CX + s * R0, y], [CX + s * (R0 + out), y], [CX + s * (R0 + out), next], [CX + s * R0, next]]);
      y = next;
    }
  }
  for (let k = 0; k < n; k++) {
    const [a, b] = [Math.PI + (k / n) * Math.PI, Math.PI + ((k + 1) / n) * Math.PI];
    const out = k === 6 ? 74 : R.r(48, 56);
    const p = (t, d) => [CX + Math.cos(t) * (R0 + d), SPRING + Math.sin(t) * (R0 + d)];
    block([p(a, 0), p(a, out), p((a + b) / 2, out + 2), p(b, out), p(b, 0)]);
  }
  // the thickness of the wall, seen on the right and above
  wash(L, outer(0), "#7d6858", { blots: 16, warm: 0.8, lit: 0.2, dark: 0.3 });
  hatch(L, outer(0), 0.86, 6, 0.4);
  pen(L, outer(0), 2.2, { passes: 1 });
  for (let y = SPRING + 60; y < FLOOR - 20; y += 74) pen(L, [[CX + R0, y], [IX + R1, y - 5]], 1.3, { passes: 1 });
  for (let k = 1; k < 7; k++) {
    const t = -Math.PI * (k / 7.6);
    pen(L, [[CX + Math.cos(t) * R0, SPRING + Math.sin(t) * R0 * 1.05], [IX + Math.cos(t) * R1, SPRING1 + Math.sin(t) * R1 * 1.05]], 1.3, { passes: 1 });
  }
  const hole = inner(0).map(([x, y]) => [x, y === FLOOR ? FLOOR + 40 : y]);
  C.save();
  C.globalCompositeOperation = "destination-out";
  C.fillStyle = "#000";
  trace(C, hole);
  C.fill();
  C.restore();
  I.fillStyle = "#000";
  trace(I, hole);
  I.fill();
  pen(L, inner(0), 2, { passes: 1, wob: 0.5 });
  const sill = [[CX - R0 - 14, FLOOR + 13], [CX - R0 + 6, FLOOR - 9], [CX + R0 - 18, FLOOR - 12], [CX + R0 + 14, FLOOR + 11]];
  wash(L, sill, "#a08a74", { blots: 4, warm: 0.8, lit: 0.4 });
  pen(L, loop(sill), 2);
  return lift(finish(L, scale, PARTS.arch), scale, 10, 9);
}

/** The light that falls in over the floor and the last steps. 700 x 130, its top at the sill. */
export function paintSpill(scale) {
  const [w, h] = [760, 150];
  const L = layer(Math.max(1.4, scale), 91);
  const { C } = L;
  L.R = rng(912);
  const beam = (a, b, y, col, k) => {
    for (let g = 0; g < 6; g++) {
      C.fillStyle = col.replace("$", String(k / 6));
      trace(C, [[a[0] - g * 5, 4], [a[1] + g * 5, 4], [b[1] + g * 13, y + g * 5], [b[0] - g * 13, y + g * 5]]);
      C.fill();
    }
  };
  beam([300, 560], [190, 610], 30, "rgba(236,170,96,$)", 0.6);
  beam([330, 520], [250, 560], 96, "rgba(226,150,84,$)", 0.42);
  puddle(L, 410, 16, 170, 10, "#ffdc96", 0.4, 14);
  puddle(L, 190, 20, 130, 14, "#e29654", 0.22, 14);
  puddle(L, 620, 20, 90, 14, "#e29654", 0.2, 14);
  const painted = paintLayer(L, scale, { edge: 0.7, loose: 1 }, { view: [0, 0, w, h], grain: 0.8 });
  const c = canvas(painted.width, painted.height);
  const d = c.getContext("2d");
  d.drawImage(painted, 0, 0);
  // it thins out down the edge of the floor
  d.globalCompositeOperation = "destination-in";
  const fade = d.createLinearGradient(0, 0, 0, c.height);
  for (const [t, a] of [[0, 1], [0.2, 0.9], [0.5, 0.35], [0.95, 0]]) fade.addColorStop(t, `rgba(0,0,0,${a})`);
  d.fillStyle = fade;
  d.fillRect(0, 0, c.width, c.height);
  return c;
}
