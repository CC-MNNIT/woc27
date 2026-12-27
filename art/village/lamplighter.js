// The street lamp with its light, and the man who lights it, in the poses of one walk.

import { canvas, hatch, layer, pen, quad, TAU, wash } from "../castle/tools.js";
import { ring } from "./houses.js";
import { finished, sketch, warmed } from "./tools.js";

const loop = (p) => [...p, p[0]];

// ---- the lamp: 120 x 330, its foot at y 322 and the flame at (60, 62) -----------------------------------

export const LAMP = { w: 120, h: 330 };

export const paintLamp = (part) => (scale) => {
  const L = layer(Math.max(1.5, scale), 741);
  const iron = part === "ink" ? "#46526f" : "#3d3a47";
  const x = 60;
  const post = [[x - 4.5, 104], [x + 4.5, 104], [x + 6.5, 286], [x - 6.5, 286]];
  wash(L, post, iron, { blots: 3, lit: 0.6, dark: 0.5 });
  pen(L, [post[0], post[3]], 1.8);
  pen(L, [post[1], post[2]], 2.1);
  const foot = [[x - 9, 284], [x + 9, 284], [x + 12, 304], [x + 21, 312], [x + 22, 322], [x - 22, 322], [x - 21, 312], [x - 12, 304]];
  wash(L, foot, iron, { blots: 3, lit: 0.6, dark: 0.5 });
  pen(L, loop(foot), 1.9);
  for (const y of [132, 212]) {
    const knot = ring(x, y, 9, 5, 14);
    wash(L, knot, iron, { blots: 0, lit: 0.6 });
    pen(L, loop(knot), 1.5, { passes: 1, wob: 0.3 });
  }
  // the bar for his ladder
  pen(L, [[x - 30, 122], [x + 30, 121]], 4.4, { wob: 0.5 });
  for (const d of [-1, 1]) pen(L, quad([x + d * 6, 158], [x + d * 26, 148], [x + d * 24, 124], 9), 2.2, { passes: 1, wob: 0.4 });
  const glass = [[x - 23, 38], [x + 23, 38], [x + 14, 94], [x - 14, 94]];
  wash(L, glass, part === "ink" ? "#2b3452" : "#6b5a4a", { blots: 0, lit: 0.1, dark: 0.1 });
  pen(L, loop(glass), 2.6, { wob: 0.5 });
  pen(L, [[x - 7, 38], [x - 4.5, 94]], 1.4, { passes: 1, wob: 0.3 });
  pen(L, [[x + 7, 38], [x + 4.5, 94]], 1.4, { passes: 1, wob: 0.3 });
  const cup = [[x - 17, 94], [x + 17, 94], [x + 8, 106], [x - 8, 106]];
  wash(L, cup, iron, { blots: 0, lit: 0.6 });
  pen(L, loop(cup), 1.8);
  const cap = [...quad([x - 31, 40], [x - 14, 30], [x - 6, 14], 9), ...quad([x + 6, 14], [x + 14, 30], [x + 31, 40], 9)];
  wash(L, cap, iron, { blots: 3, lit: 0.6 });
  pen(L, loop(cap), 2.2);
  pen(L, ring(x, 9, 4.4, 5, 12), 2.4, { passes: 1, wob: 0.2 });
  const look = [scale, { edge: 0.9, loose: 0.35 }, { view: [0, 0, LAMP.w, LAMP.h], grain: 0.6 }];
  if (part === "ink") return sketch(L, "#4a546c", ...look);
  const out = warmed(finished(L, ...look), scale, [x, 66], 210, 0.34);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  // the panes, then the flame
  for (const [a, b, m, n] of [[-20, -8, -12, -6], [-5.5, 5.5, -3.2, 3.2], [8, 20, 6, 12]]) {
    const g = c.createRadialGradient(x, 72, 2, x, 66, 36);
    g.addColorStop(0, "#fff0c0");
    g.addColorStop(0.4, "#ffce6b");
    g.addColorStop(1, "#e09a4a");
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(x + a, 41);
    c.lineTo(x + b, 41);
    c.lineTo(x + n, 91);
    c.lineTo(x + m, 91);
    c.fill();
  }
  return out;
};

/** The light of one street lamp: around the flame, and a pool on the cobbles below it. 720 x 620, the flame at (360, 250). */
export function paintLampLight(scale) {
  const out = canvas(720 * scale, 620 * scale);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  const glow = (x, y, rx, ry, stops) => {
    c.save();
    c.translate(x, y);
    c.scale(1, ry / rx);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
    for (const [t, col] of stops) g.addColorStop(t, col);
    c.fillStyle = g;
    c.fillRect(-rx, -rx, rx * 2, rx * 2);
    c.restore();
  };
  glow(360, 250, 250, 250, [[0, "rgba(255,206,120,.62)"], [0.12, "rgba(250,184,98,.36)"], [0.4, "rgba(236,154,78,.15)"], [1, "rgba(230,146,74,0)"]]);
  glow(360, 528, 340, 62, [[0, "rgba(255,196,112,.42)"], [0.45, "rgba(240,164,86,.2)"], [1, "rgba(230,146,74,0)"]]);
  return out;
}

// ---- the lamplighter: frames of 300 x 350, his feet at y 338 -----------------------------------------------

export const MAN = { w: 300, h: 350, steps: 6 };
const HIP = [120, 262];

/** A limb of two parts, `w` thick, from `a` by way of `b` to `c`. */
function limb(L, a, b, c, w, col) {
  const line = [...quad(a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b, 5), ...quad(b, [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2], c, 5).slice(1)];
  const side = (d) => line.map(([x, y], i) => {
    const p = line[Math.max(0, i - 1)];
    const q = line[Math.min(line.length - 1, i + 1)];
    const n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const thick = w * (1 - (i / line.length) * 0.32) * 0.5;
    return [x - ((q[1] - p[1]) / n) * thick * d, y + ((q[0] - p[0]) / n) * thick * d];
  });
  const shape = [...side(1), ...side(-1).reverse()];
  wash(L, shape, col, { blots: 2, lit: 0.3, dark: 0.4 });
  pen(L, loop(shape), 1.6, { wob: 0.35, passes: 1 });
}

/** The knee between his hip and a foot. It bends forward. */
function reach(foot, tip) {
  const [long, short] = [38, 38];
  const [dx, dy] = [foot[0] - HIP[0], foot[1] - HIP[1]];
  const d = Math.min(Math.hypot(dx, dy), long + short - 0.5);
  const bend = Math.acos((long * long + d * d - short * short) / (2 * long * d));
  const way = Math.atan2(dy, dx) - bend;
  return { knee: [HIP[0] + Math.cos(way) * long, HIP[1] + Math.sin(way) * long], foot, tip };
}

/** Where the knee and the foot are, `t` from 0 to 1 through the step of one leg. */
function leg(t) {
  // half the time the foot stands and slides back under him, half the time it swings forward
  const on = t < 0.5;
  const u = on ? t * 2 : (t - 0.5) * 2;
  const x = on ? 27 - 54 * u : -27 + 54 * (0.5 - Math.cos(u * Math.PI) / 2);
  const y = on ? 0 : -Math.sin(u * Math.PI) * 12;
  return reach([HIP[0] + x, 330 + y], on ? (u > 0.75 ? 0.5 : u < 0.12 ? -0.35 : 0) : u < 0.5 ? 0.6 : -0.2);
}

/** The same on a stair whose steps are `run` long and `rise` high, which is less than 0 if he goes up. His hip is `high` above the line
 *  through his footholds. */
function legOnStair(t, { run, rise, high }) {
  const on = t < 0.5;
  const u = on ? t * 2 : (t - 0.5) * 2;
  const along = on ? 0.5 - u : -0.5 + (0.5 - Math.cos(u * Math.PI) / 2);
  // in the air the foot goes out over the edge first, and then down. Going up it is lifted over the edge.
  const lift = on ? 0 : Math.sin(u * Math.PI) * (rise > 0 ? 13 + rise * 0.3 * (1 - u) : 10 - rise * 0.42 * (1.2 - u));
  const point = on ? (u > 0.7 ? (u - 0.7) * 1.9 : 0) : u < 0.45 ? 0.55 : 0.3;
  return reach([HIP[0] + along * run, HIP[1] + high + along * rise - lift], point);
}

function boot(L, [x, y], turn, col) {
  const c = Math.cos(turn);
  const s = Math.sin(turn);
  const p = [[-7, -9], [5, -9], [8, -2], [19, 2], [20, 8], [-8, 8]].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
  wash(L, p, col, { blots: 0, lit: 0.4 });
  pen(L, loop(p), 1.6, { passes: 1, wob: 0.3 });
}

/** `t` is how far through the walk he is, or null when he stands still and lights a lamp. `pose` can put his legs elsewhere. */
function man(L, t, pose = {}) {
  const still = t === null;
  const legs = pose.legs ?? (still ? [{ knee: [112, 298], foot: [103, 330], tip: 0 }, { knee: [128, 298], foot: [132, 330], tip: 0 }] : [leg((t + 0.5) % 1), leg(t)]);
  const bob = pose.bob ?? (still ? -2 : Math.abs(Math.sin(t * TAU)) * -4);
  const up = (p) => p.map(([x, y]) => [x, y + bob]);
  const swing = pose.swing ?? (still ? 0 : Math.sin(t * TAU));
  const [COAT, DARK] = ["#4c5d7e", "#2c3249"];
  const hand = pose.hand ?? (still ? [160, 176] : [156, 214 + bob]);
  // while he walks he holds the flame low enough to pass under the signs
  const tip = pose.tip ?? (still ? [215, 66] : [238, 158 + bob * 0.6]);

  limb(L, HIP, legs[0].knee, legs[0].foot, 15, DARK);
  boot(L, legs[0].foot, legs[0].tip, "#2a2229");
  // the far arm holds the pole higher up
  limb(L, up([[116, 192]])[0], up([[136, 206]])[0], pose.far ?? (still ? [172, 152] : [181, 200 + bob]), 13, "#2d3850");
  limb(L, HIP, legs[1].knee, legs[1].foot, 16, "#30364d");
  boot(L, legs[1].foot, legs[1].tip, "#33272c");

  // a long coat, its tails moving with the step
  const coat = up([
    ...quad([104, 178], [92, 214], [88 - swing * 3, 246], 8),
    ...quad([88 - swing * 3, 246], [82 - swing * 6, 278], [74 - swing * 9, 304], 8),
    ...quad([74 - swing * 9, 304], [104, 312 + swing * 2], [142 + swing * 5, 300], 8),
    ...quad([142 + swing * 5, 300], [144, 262], [140, 236], 8),
    ...quad([140, 236], [142, 204], [132, 178], 8),
  ]);
  wash(L, coat, COAT, { blots: 9, warm: 0.3, lit: 0.12, dark: 0.2 });
  hatch(L, up([[82, 210], [112, 206], [104, 306], [74, 304]]), 0.1, 6, 0.45, 0.5);
  pen(L, loop(coat), 2.1, { wob: 0.5 });
  pen(L, up(quad([124, 182], [130, 236], [122 + swing * 3, 306], 10)), 1.3, { passes: 1 });
  pen(L, up([[90, 236], [141, 234]]), 3, { passes: 1, wob: 0.4 });
  // a satchel with oil and wicks
  const bag = up([[84, 238], [112, 240], [111, 266], [82, 263]]);
  wash(L, bag, "#6a4a3a", { blots: 3, warm: 0.8 });
  pen(L, loop(bag), 1.7, { wob: 0.4 });
  pen(L, up([[83, 248], [112, 250]]), 1.2, { passes: 1, wob: 0.3 });
  pen(L, up(quad([98, 240], [112, 208], [130, 184], 8)), 2, { passes: 1, wob: 0.3 });

  // the head: a nose, a beard, a tall hat
  const face = up([...ring(122, 154, 15, 17, 20)]);
  wash(L, face, "#c4977a", { blots: 2, lit: 0.1, dark: 0.15 });
  pen(L, loop(face), 1.5, { passes: 1, wob: 0.3 });
  const nose = up([[134, 148], [146, 156], [135, 160]]);
  wash(L, nose, "#c98f72", { blots: 0, lit: 0.1, dark: 0.1 });
  pen(L, nose, 1.6, { passes: 1, wob: 0.2 });
  pen(L, up([[130, 148], [132, 150]]), 2.6, { passes: 1, wob: 0, gap: 0 });
  const beard = up([[108, 158], [120, 164], [136, 161], [140, 170], [130, 186], [116, 180]]);
  wash(L, beard, "#a9a4a4", { blots: 2, lit: 0.2, dark: 0.3 });
  pen(L, loop(beard), 1.4, { passes: 1, wob: 0.6 });
  const scarf = up([[102, 172], [134, 178], [137, 189], [103, 185]]);
  wash(L, scarf, "#7d3a36", { blots: 3, warm: 0.7 });
  pen(L, loop(scarf), 1.6, { wob: 0.4 });
  const end = up([[104, 176], [92 - swing * 3, 190], [72 - swing * 8, 196 + swing * 4], [70 - swing * 8, 208 + swing * 4], [96 - swing * 3, 203], [108, 188]]);
  wash(L, end, "#7d3a36", { blots: 2, warm: 0.7 });
  pen(L, loop(end), 1.6, { wob: 0.4 });
  const brim = up(ring(121, 140, 28, 6.5, 24));
  wash(L, brim, "#2b2836", { blots: 0, lit: 0.5 });
  pen(L, loop(brim), 1.8, { wob: 0.3 });
  const hat = up([[105, 139], [101, 100], [107, 96], [137, 98], [141, 103], [137, 140]]);
  wash(L, hat, "#2f2b3a", { blots: 4, lit: 0.4 });
  hatch(L, hat, 0.1, 5, 0.5, 0.4);
  pen(L, loop(hat), 2, { wob: 0.4 });
  const band = up([[105, 130], [138, 131], [137, 138], [105, 137]]);
  wash(L, band, "#7d3a36", { blots: 0 });

  // the pole, in front of him, and the near arm on it
  const [ax, ay] = hand;
  const n = Math.hypot(tip[0] - ax, tip[1] - ay);
  const butt = [ax - ((tip[0] - ax) / n) * 84, ay - ((tip[1] - ay) / n) * 84];
  const flat = [(tip[1] - butt[1]) / (n + 84), -(tip[0] - butt[0]) / (n + 84)];
  const pole = [butt, tip].flatMap((p, i) => [-1, 1].map((d) => [p[0] + flat[0] * 2.7 * (i ? d : -d), p[1] + flat[1] * 2.7 * (i ? d : -d)]));
  wash(L, pole, "#7a5a44", { blots: 0, lit: 0.3, dark: 0.2 });
  pen(L, loop(pole), 1.3, { passes: 1, wob: 0.2 });
  const near = pose.palm ?? hand; // the near hand may let go of the pole
  limb(L, up([[120, 190]])[0], pose.palm ? [(near[0] + 124) / 2, 212] : up([[132, 220]])[0], near, 15, COAT);
  const fist = ring(...near, 6.4, 6, 12);
  wash(L, fist, "#c4977a", { blots: 0, lit: 0.1, dark: 0.1 });
  pen(L, loop(fist), 1.4, { passes: 1, wob: 0.2 });
  // a wire cup for the flame
  pen(L, [[tip[0] - 7, tip[1] + 2], [tip[0] + 7, tip[1] + 2]], 2.6, { passes: 1, wob: 0.2 });
  return tip;
}

function flame(c, x, y) {
  for (const [r, col] of [[8.5, "#ffb84f"], [5, "#fff0c4"]]) {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(x, y - r * 2.1);
    c.bezierCurveTo(x + r * 1.5, y - r * 0.2, x + r, y + r, x, y + r);
    c.bezierCurveTo(x - r, y + r, x - r * 1.5, y - r * 0.2, x, y - r * 2.1);
    c.fill();
  }
}

/** All his poses in one row: the walk, then the one with the pole up. */
export function paintLamplighter(scale) {
  const out = canvas(MAN.w * (MAN.steps + 1) * scale, MAN.h * scale);
  const o = out.getContext("2d");
  for (let k = 0; k <= MAN.steps; k++) {
    const L = layer(Math.max(2, scale), 761, [MAN.w, MAN.h]);
    const tip = man(L, k < MAN.steps ? k / MAN.steps : null);
    const picture = warmed(finished(L, scale, { edge: 0.8, loose: 0.3 }, { grain: 0.5 }), scale, tip, 280, 0.6);
    const c = picture.getContext("2d");
    c.scale(scale, scale);
    // his own small light
    const [x, y] = [tip[0], tip[1] - 9];
    c.globalCompositeOperation = "destination-over";
    const g = c.createRadialGradient(x, y, 0, x, y, MAN.w - 1 - x);
    for (const [t, a] of [[0, 0.8], [0.14, 0.42], [0.45, 0.14], [1, 0]]) g.addColorStop(t, `rgba(245,176,92,${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, MAN.w, MAN.h);
    c.globalCompositeOperation = "source-over";
    flame(c, x, y);
    o.drawImage(picture, Math.round(k * MAN.w * scale), 0);
  }
  return out;
}

// ---- the same man inside the castle, on the team's stair (lib/team-walk.ts) ---------------------------------
// Every pose is a box of 200 x 280, `CLIP` from the corner of his frame above. His own point is between his feet, at (120, 338).

export const INDOORS = { w: 200, h: 280, across: 8, down: 16, land: 4, walk: 12 };
const CLIP = [54, 84];
const STAIR = { run: 67.4, rise: 37.7, high: 47 }; // the painted stair in his size
const STAND = 68; // his hip above the floor

const between = (a, b, k) => a + (b - a) * k;

/** First his steps down, then how he straightens up on the floor, then the walk, in rows of eight. */
export function paintIndoors(scale) {
  const { down, land, walk } = INDOORS;
  const poses = [];
  for (let k = 0; k < down; k++) {
    const t = (k + 0.5) / down;
    // he sinks a little each time a foot takes his weight
    poses.push([t, { legs: [legOnStair((t + 0.5) % 1, STAIR), legOnStair(t, STAIR)], bob: Math.cos(t * 2 * TAU) * 1.6, swing: Math.sin(t * TAU) * 0.8 }]);
  }
  for (let k = 1; k <= land; k++) {
    const u = k / land;
    const high = between(STAIR.high, STAND, u);
    const other = [HIP[0] - 12 * Math.sin((u * Math.PI) / 2), HIP[1] + high - Math.sin(u * Math.PI) * 14];
    poses.push([0.25, { legs: [reach(other, u < 1 ? 0.3 : 0), reach([HIP[0], HIP[1] + high], 0)], bob: 0, swing: 0.8 * (1 - u) }]);
  }
  for (let k = 0; k < walk; k++) poses.push([(k + 0.5) / walk, {}]);

  return inRows(poses.map(([t, pose]) => (L) => man(L, t, pose)), scale, INDOORS, CLIP);
}

/** Paints him once for each of `poses`, in rows. Each pose returns where the tip of the pole is. */
function inRows(poses, scale, { w, h, across }, clip) {
  const out = canvas(w * across * scale, (h * poses.length * scale) / across);
  const o = out.getContext("2d");
  poses.forEach((pose, k) => {
    const L = layer(Math.max(2, scale), 761, [MAN.w, MAN.h + 20]);
    const tip = pose(L);
    const painted = finished(L, scale, { edge: 0.8, loose: 0.3 }, { grain: 0.5 });
    const picture = canvas(painted.width, painted.height);
    const c = picture.getContext("2d");
    // This wall is lit, so he needs stronger ink and deeper colours than in the dark street.
    c.filter = "brightness(0.93) contrast(1.2) saturate(0.95)";
    c.drawImage(painted, 0, 0);
    c.filter = "none";
    warmed(picture, scale, tip, 210, 0.3);
    // Thin paint would let the wall through.
    c.globalCompositeOperation = "destination-over";
    for (let coat = 0; coat < 3; coat++) c.drawImage(picture, 0, 0);
    c.globalCompositeOperation = "source-over";
    c.scale(scale, scale);
    flame(c, tip[0], tip[1] - 9);
    o.drawImage(picture, clip[0] * scale, clip[1] * scale, w * scale, h * scale, (k % across) * w * scale, Math.floor(k / across) * h * scale, w * scale, h * scale);
  });
  return out;
}

// ---- up the stairs between the rooms (lib/climb.ts), and out of the door (lib/team-walk.ts) ----------------
// The boxes are higher here, because he lifts his pole.

export const CLIMBING = { w: 200, h: 328, across: 8, up: 16, raise: 4, push: 4, away: 8 };
const HIGHER = [54, 36];
const UP = { run: 65, rise: -47.5, high: 45 };

const mixed = (a, b, k) => a.map((v, i) => between(v, b[i], k));

/** First his steps up, then how he lifts the pole to a lamp, then how he pushes a door, then how he walks away from you. */
export function paintClimbing(scale) {
  const poses = [];
  for (let k = 0; k < CLIMBING.up; k++) {
    const t = (k + 0.5) / CLIMBING.up;
    poses.push((L) => man(L, t, { legs: [legOnStair((t + 0.5) % 1, UP), legOnStair(t, UP)], bob: Math.cos(t * 2 * TAU) * -1.6, swing: Math.sin(t * TAU) * 0.8 }));
  }
  for (let k = 1; k <= CLIMBING.raise; k++) {
    const u = k / CLIMBING.raise;
    // one foot under him, the other already on the next step
    const other = [HIP[0] + 40 * u, HIP[1] + UP.high + UP.rise * u - Math.sin(u * Math.PI) * 10];
    const legs = [reach(other, 0), reach([HIP[0], HIP[1] + UP.high], 0)];
    poses.push((L) => man(L, 0.25, { legs, bob: 0, swing: 0.8 * (1 - u), hand: mixed([156, 214], [160, 176], u), tip: mixed([238, 158], [215, 66], u), far: mixed([181, 200], [172, 152], u) }));
  }
  for (let k = 1; k <= CLIMBING.push; k++) {
    const u = k / CLIMBING.push;
    // the far hand keeps the pole upright, the near one goes to the door, and he leans after it with a step
    const legs = [reach([HIP[0] - 24 * u, 330], 0.4 * u), reach([HIP[0] + 14 * u, 330], 0)];
    poses.push((L) => man(L, 0.25, { legs, bob: 2 * u, swing: 0, hand: mixed([156, 214], [146, 196], u), far: mixed([181, 200], [146, 188], u), tip: mixed([238, 158], [166, 74], u), palm: mixed([156, 214], [190, 186], u) }));
  }
  for (let k = 0; k < CLIMBING.away; k++) poses.push((L) => behind(L, (k + 0.5) / CLIMBING.away));
  return inRows(poses, scale, CLIMBING, HIGHER);
}

/** The same man seen from behind. `t` is how far through his walk he is. */
function behind(L, t) {
  const [COAT, DARK] = ["#4c5d7e", "#2c3249"];
  const swing = Math.sin(t * TAU);
  const bob = Math.abs(swing) * -4;
  const up = (p) => p.map(([x, y]) => [x + swing * 1.5, y + bob]);
  // The foot that swings forward is lifted: from behind you see its sole.
  for (const [side, high] of [[-1, Math.max(0, swing)], [1, Math.max(0, -swing)]]) {
    const foot = [120 + side * 13, 330 - high * 17];
    limb(L, [120 + side * 11, 262], [120 + side * 13, 297 - high * 6], foot, 16, DARK);
    const boot2 = [[-9, -10], [9, -10], [11, 2 + high * 6], [8, 8 + high * 3], [-8, 8 + high * 3], [-11, 2 + high * 6]].map(([a, b]) => [foot[0] + a, foot[1] + b]);
    wash(L, boot2, "#2a2229", { blots: 0, lit: 0.4 });
    pen(L, loop(boot2), 1.6, { passes: 1, wob: 0.3 });
  }
  const tip = [178 + swing * 1.5, 92 + bob];
  const hand = [160, 198 + bob];
  // the pole over his right shoulder, the arm behind it
  const pole = [[153, 236 + bob], [159, 236 + bob], [tip[0] + 2.4, tip[1]], [tip[0] - 2.4, tip[1]]];
  wash(L, pole, "#7a5a44", { blots: 0, lit: 0.3, dark: 0.2 });
  pen(L, loop(pole), 1.3, { passes: 1, wob: 0.2 });
  limb(L, up([[142, 188]])[0], up([[158, 216]])[0], hand, 15, COAT);
  limb(L, up([[98, 188]])[0], up([[86, 218]])[0], [90 + swing * 3, 244 + bob], 15, COAT);
  const fist = ring(...hand, 6.4, 6, 12);
  wash(L, fist, "#c4977a", { blots: 0, lit: 0.1, dark: 0.1 });
  pen(L, loop(fist), 1.4, { passes: 1, wob: 0.2 });

  const coat = up([
    ...quad([97, 180], [92, 214], [90, 246], 8),
    ...quad([90, 246], [84, 280], [78 - swing * 4, 306], 8),
    ...quad([78 - swing * 4, 306], [120, 316], [162 - swing * 4, 306], 10),
    ...quad([162 - swing * 4, 306], [156, 280], [150, 246], 8),
    ...quad([150, 246], [148, 214], [143, 180], 8),
  ]);
  wash(L, coat, COAT, { blots: 9, warm: 0.3, lit: 0.12, dark: 0.2 });
  hatch(L, up([[92, 206], [112, 206], [104, 306], [80, 304]]), 0.1, 6, 0.45, 0.5);
  pen(L, loop(coat), 2.1, { wob: 0.5 });
  pen(L, up(quad([120, 236], [121, 270], [119 - swing * 3, 310], 10)), 1.5, { passes: 1 });
  pen(L, up([[91, 236], [149, 236]]), 3, { passes: 1, wob: 0.4 });
  // the strap of the satchel, and the satchel
  pen(L, up(quad([142, 184], [122, 210], [98, 240], 8)), 2, { passes: 1, wob: 0.3 });
  const bag = up([[80, 238], [102, 240], [101, 265], [78, 262]]);
  wash(L, bag, "#6a4a3a", { blots: 3, warm: 0.8 });
  pen(L, loop(bag), 1.7, { wob: 0.4 });

  const hair = up(ring(120, 158, 15, 15, 20));
  wash(L, hair, "#a9a4a4", { blots: 2, lit: 0.2, dark: 0.3 });
  pen(L, loop(hair), 1.5, { passes: 1, wob: 0.4 });
  const scarf = up([[100, 170], [140, 170], [143, 187], [97, 187]]);
  wash(L, scarf, "#7d3a36", { blots: 3, warm: 0.7 });
  pen(L, loop(scarf), 1.6, { wob: 0.4 });
  const end = up([[104, 184], [116, 184], [113 - swing * 4, 222], [99 - swing * 4, 220]]);
  wash(L, end, "#7d3a36", { blots: 2, warm: 0.7 });
  pen(L, loop(end), 1.6, { wob: 0.4 });
  const brim = up(ring(120, 142, 28, 7, 24));
  wash(L, brim, "#2b2836", { blots: 0, lit: 0.5 });
  pen(L, loop(brim), 1.8, { wob: 0.3 });
  const hat = up([[103, 140], [99, 100], [105, 96], [135, 96], [141, 100], [137, 140]]);
  wash(L, hat, "#2f2b3a", { blots: 4, lit: 0.4 });
  hatch(L, hat, 0.1, 5, 0.5, 0.4);
  pen(L, loop(hat), 2, { wob: 0.4 });
  wash(L, up([[103, 130], [137, 130], [137, 138], [103, 138]]), "#7d3a36", { blots: 0 });
  pen(L, [[tip[0] - 7, tip[1] + 2], [tip[0] + 7, tip[1] + 2]], 2.6, { passes: 1, wob: 0.2 });
  return tip;
}

/** The little man on the map, beside his lantern: 150 x 300, his own point is between his feet at (56, 290). Thin paint, as on the map. */
export function paintOnMap(scale) {
  const L = layer(Math.max(2, scale), 761, [MAN.w, MAN.h]);
  const tip = man(L, null);
  const picture = finished(L, scale, { edge: 0.8, loose: 0.3 }, { grain: 0.5 });
  const c = picture.getContext("2d");
  c.scale(scale, scale);
  flame(c, tip[0], tip[1] - 9);
  const out = canvas(170 * scale, 310 * scale);
  const o = out.getContext("2d");
  o.filter = "brightness(1.05) contrast(1.15) sepia(0.3)";
  o.drawImage(picture, -64 * scale, -36 * scale);
  return out;
}
