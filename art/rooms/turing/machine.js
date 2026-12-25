// The thinking machine: a wooden cabinet, three columns of number wheels, a train of gears, a crank and a paper tape.

import { arc, hatch, mix, pen, puddle, quad, TAU, trace } from "../../castle/tools.js";
import { dab, face, inside, lit, shadow, stroke } from "./brush.js";
import { atDepth, MACHINE, shade, VP } from "./space.js";

const WOOD = "#6e5243";
const BRASS = "#94794f";
const FRONT = { p: [0, 0, MACHINE.z], n: [0, 0, -1] };
const OWN = { skip: ["machine"], cool: 0.68, power: 1.15 };
const light = (x, y, n = [0, 0, -1]) => shade(atDepth(x, y, MACHINE.z), n, OWN);

// ---- gears ------------------------------------------------------------------------------------

const TOOTH = 7.6; // the same for every wheel, or they could not mesh

/** Each wheel meshes with an earlier one, `on`, in the direction `to` from its middle. */
const TRAIN = [
  { n: 28, x: 1584, y: 474, spokes: 6, start: 0.05 },
  { n: 17, on: 0, to: -1.24, spokes: 5 },
  { n: 11, on: 0, to: -2.5, spokes: 0 },
  { n: 18, on: 0, to: 1.1, spokes: 5 },
];

/** Teeth of a pair pass through the same point at the same moment, one's tooth in the other's gap. */
export const gears = [];
for (const g of TRAIN) {
  const r = (g.n * TOOTH) / 2;
  if (g.on === undefined) {
    gears.push({ ...g, r, speed: 0.16 });
    continue;
  }
  const a = gears[g.on];
  const x = a.x + Math.cos(g.to) * (a.r + r);
  const y = a.y + Math.sin(g.to) * (a.r + r);
  const u = ((g.to - a.start) * a.n) / TAU;
  gears.push({ ...g, r, x, y, speed: (-a.speed * a.n) / g.n, start: g.to + Math.PI - ((0.5 - u) * TAU) / g.n });
}

const polar = (x, y, r, a) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
const circle = (x, y, r, n = 40) => Array.from({ length: n + 1 }, (_, i) => polar(x, y, r, (i / n) * TAU));

export function paintGear(L, g, k = light(g.x, g.y)) {
  const { C, I, R } = L;
  const { x, y, r, n, start } = g;
  const tip = r + TOOTH * 0.85;
  const root = r - TOOTH * 1.05;
  const step = TAU / n;
  const rim = [];
  for (let i = 0; i < n; i++) {
    const a = start + i * step + R.r(-0.02, 0.02) * step;
    const top = tip + R.r(-0.7, 0.5);
    for (const [rr, off] of [[root, -0.3], [top, -0.16], [top, 0.16], [root, 0.3]]) rim.push(polar(x, y, rr, a + off * step));
  }
  const base = mix(BRASS, R.pick(["#8a6a50", "#a08a5a", "#7d6a5a"]), 0.3);
  const holes = [];
  const inner = root - r * 0.17 - 3;
  const hub = Math.max(11, r * 0.24);
  if (g.spokes) {
    for (let i = 0; i < g.spokes; i++) {
      const a0 = start + (i / g.spokes) * TAU;
      const half = (rr) => (r * 0.05 + 3.4) / rr;
      const a1 = a0 + TAU / g.spokes;
      const h = [];
      for (let q = 0; q <= 8; q++) h.push(polar(x, y, inner, a0 + half(inner) + ((a1 - a0 - 2 * half(inner)) * q) / 8));
      for (let q = 4; q >= 0; q--) h.push(polar(x, y, hub + 5, a0 + half(hub + 5) + ((a1 - a0 - 2 * half(hub + 5)) * q) / 4));
      holes.push(h);
    }
  }
  inside(L, rim, () => {
    C.fillStyle = lit(base, k);
    C.fillRect(x - tip - 2, y - tip - 2, tip * 2 + 4, tip * 2 + 4);
    // turned metal: rings of light and dark, the same all the way round because the wheel turns
    const g0 = C.createRadialGradient(x, y, 0, x, y, tip);
    g0.addColorStop(0, "rgba(20,14,20,.5)");
    g0.addColorStop(hub / tip, "rgba(240,205,150,.12)");
    g0.addColorStop(hub / tip + 0.05, "rgba(20,14,20,.42)");
    g0.addColorStop(inner / tip, "rgba(20,14,20,.1)");
    g0.addColorStop(inner / tip + 0.02, "rgba(250,214,150,.3)");
    g0.addColorStop(root / tip - 0.03, "rgba(250,214,150,.12)");
    g0.addColorStop(root / tip, "rgba(20,14,20,.34)");
    g0.addColorStop(1, "rgba(255,220,160,.24)");
    C.fillStyle = g0;
    C.fillRect(x - tip - 2, y - tip - 2, tip * 2 + 4, tip * 2 + 4);
    for (let i = 0; i < 9; i++) puddle(L, ...polar(x, y, R.r(0, r), R() * TAU), r * R.r(0.15, 0.4), r * R.r(0.15, 0.4), lit(R.pick(["#4d5a4c", "#5b3f3a", "#c9a878", "#2a2430"]), k), 0.24, 6);
  });
  for (const h of holes) {
    I.fillStyle = "#000";
    trace(I, h);
    I.fill();
    C.save();
    C.globalCompositeOperation = "destination-out";
    trace(C, h);
    C.fill();
    C.restore();
    pen(L, [...h, h[0]], 1.5, { passes: 1, wob: 0.35, gap: 0.02 });
  }
  pen(L, [...rim, rim[0]], 1.7, { passes: 1, wob: 0.25, gap: 0.015 });
  pen(L, circle(x, y, root - 3.5), 1, { passes: 1, wob: 0.3, a: 0.75, gap: 0.1 });
  if (g.spokes) pen(L, circle(x, y, hub), 1.4, { passes: 1, wob: 0.3 });
  else for (let i = 0; i < 3; i++) {
    const [hx, hy] = polar(x, y, r * 0.55, start + (i / 3) * TAU);
    dab(L, circle(hx, hy, r * 0.13, 10), "#120e16");
    pen(L, circle(hx, hy, r * 0.13, 10), 1.1, { passes: 1, wob: 0.2 });
  }
  // the axle, with a pin through it so the turning can be seen
  const a = Math.max(5, r * 0.1);
  dab(L, circle(x, y, a, 16), lit("#5a4636", k));
  pen(L, circle(x, y, a, 16), 1.6, { passes: 1, wob: 0.2 });
  pen(L, [polar(x, y, a, start + 0.4), polar(x, y, a, start + 0.4 + Math.PI)], 1.5, { passes: 1, wob: 0.1 });
}

export const CRANK = { long: 82 };
/** The crank arm, reaching from the middle of its wheel to a wooden grip. */
export function paintCrank(L, g, k = light(g.x, g.y)) {
  const { R } = L;
  const dir = 0.5;
  const at = (d, s) => [g.x + Math.cos(dir) * d - Math.sin(dir) * s, g.y + Math.sin(dir) * d + Math.cos(dir) * s];
  const arm = [at(-10, -10), at(6, -11), at(CRANK.long - 8, -6), at(CRANK.long + 6, -7), at(CRANK.long + 7, 7), at(CRANK.long - 8, 6), at(6, 11), at(-10, 10), at(-14, 0)];
  inside(L, arm, () => {
    dab(L, arm, lit("#6d6a74", k));
    dab(L, [at(-14, -12), at(CRANK.long + 8, -9), at(CRANK.long + 8, -1), at(-14, -2)], lit("#c0b098", k), 0.5);
    dab(L, [at(-14, 5), at(CRANK.long + 8, 3), at(CRANK.long + 8, 10), at(-14, 12)], "#14101a", 0.45);
  });
  pen(L, [...arm, arm[0]], 1.9, { wob: 0.4, gap: 0.01 });
  const nut = circle(g.x, g.y, 7.5, 6);
  dab(L, nut, lit(BRASS, k));
  pen(L, nut, 1.5, { passes: 1, wob: 0.2 });
  const [hx, hy] = at(CRANK.long, 0);
  const grip = circle(hx, hy, 14, 20);
  inside(L, grip, () => {
    dab(L, grip, lit("#7a3f35", k));
    dab(L, circle(hx - 4, hy - 4, 6, 12), lit("#c98a68", k), 0.5);
    for (let i = 0; i < 3; i++) puddle(L, hx + R.r(-9, 9), hy + R.r(-9, 9), 6, 6, "#2a1418", 0.3);
  });
  pen(L, grip, 1.9, { wob: 0.4, gap: 0.01 });
  pen(L, circle(hx, hy, 5, 10), 1.2, { passes: 1, wob: 0.2 });
}

// ---- the cabinet ------------------------------------------------------------------------------

/** The cabinet has sunk a little to the right, more towards its top. */
const lean = (x, y) => [x + Math.pow((MACHINE.foot - y) / 760, 2) * 9, y + (x - 1470) * 0.012];
const box = (x0, y0, x1, y1) => [lean(x0, y0), lean((x0 + x1) / 2, y0), lean(x1, y0), lean(x1, y1), lean((x0 + x1) / 2, y1), lean(x0, y1)];

/** A piece of joinery: lit edge above and on the left, dark edge below. */
function timber(L, x0, y0, x1, y1, o = {}) {
  const { R } = L;
  const p = box(x0, y0, x1, y1);
  face(L, p, o.col ?? mix(WOOD, "#5b4a4a", R.r(0, 0.25)), FRONT, {
    ...OWN,
    blots: 4,
    wet: o.wet ?? 1,
    then: () => {
      const k = light((x0 + x1) / 2, (y0 + y1) / 2);
      stroke(L, [p[5], p[0], p[1], p[2]], lit("#d0a076", k), 5, 0.4);
      stroke(L, [p[2], p[3], p[4], p[5]], "#0b0a14", 6, 0.45);
      const flat = x1 - x0 > y1 - y0;
      for (let i = 0; i < 7; i++) {
        const v = R.r(0.1, 0.9);
        const line = flat
          ? quad(lean(x0, y0 + (y1 - y0) * v), lean((x0 + x1) / 2, y0 + (y1 - y0) * (v + R.r(-0.3, 0.3))), lean(x1, y0 + (y1 - y0) * v))
          : quad(lean(x0 + (x1 - x0) * v, y0), lean(x0 + (x1 - x0) * (v + R.r(-0.3, 0.3)), (y0 + y1) / 2), lean(x0 + (x1 - x0) * v, y1));
        stroke(L, line, "#1a1018", R.r(0.8, 2.4), R.r(0.1, 0.3));
      }
    },
  });
  if (o.line !== false) {
    pen(L, [p[5], p[0]], 1.8, { over: 5, wob: 0.8 });
    pen(L, [p[0], p[1], p[2]], 1.9, { over: 5, wob: 0.8 });
    pen(L, [p[2], p[3]], 2.4, { over: 5, wob: 0.8 });
    pen(L, [p[3], p[4], p[5]], 2.1, { over: 5, wob: 0.8 });
  }
}

/** A sunk panel with a bevel. */
function panel(L, x0, y0, x1, y1) {
  timber(L, x0, y0, x1, y1, { col: mix(WOOD, "#3a2a30", 0.3), wet: 0.5 });
  const i = 13;
  const p = box(x0 + i, y0 + i, x1 - i, y1 - i);
  dab(L, box(x0 + 2, y0 + 2, x1 - 2, y0 + i), "#0a0912", 0.45);
  dab(L, box(x0 + 2, y0 + 2, x0 + i, y1 - 2), "#0a0912", 0.35);
  pen(L, [...p, p[0]], 1.4, { passes: 1, wob: 0.7 });
  pen(L, [lean(x0, y0), p[0]], 1, { passes: 1 });
  pen(L, [lean(x1, y1), p[3]], 1, { passes: 1 });
}

/** A spindle of number wheels with a thin cog between each. Seen from below above the eye, and from above below it. */
function column(L, x, y0, y1, w, count) {
  const { C, R } = L;
  const pitch = (y1 - y0) / count;
  const rod = [lean(x - 5, y0 - 16), lean(x + 5, y0 - 16), lean(x + 5, y1 + 14), lean(x - 5, y1 + 14)];
  dab(L, rod, lit("#6d6a74", light(x, (y0 + y1) / 2)));
  pen(L, [rod[0], rod[3]], 1.4, { passes: 1 });
  pen(L, [rod[1], rod[2]], 1.6, { passes: 1 });
  const wheels = [];
  for (let i = 0; i < count; i++) {
    const cog = i % 3 === 1;
    wheels.push({ y: y0 + (i + 0.4) * pitch, w: w * (cog ? 0.84 : R.r(0.93, 1)), h: pitch * 0.56, col: mix(BRASS, R.pick(["#7d5140", "#8b8b86", "#8f8158", "#5f5550"]), R.r(0.1, 0.5)) });
    wheels.push({ y: y0 + (i + 0.87) * pitch, w: w * (cog ? 1.14 : 0.8), h: pitch * (cog ? 0.2 : 0.14), col: mix(BRASS, "#6c6a70", cog ? 0.25 : 0.6), cog });
  }
  // the wheel nearest the eye's level hides its neighbours
  wheels.sort((a, b) => Math.abs(b.y - VP[1]) - Math.abs(a.y - VP[1]));
  for (const wheel of wheels) {
    const { h, w: ww, col, cog } = wheel;
    const bow = (wheel.y - VP[1]) * 0.05;
    const [cx, cy] = lean(x + R.r(-1.2, 1.2), wheel.y);
    const l = cx - ww / 2;
    const r = cx + ww / 2;
    const k = light(cx, cy, [-0.35, 0, -0.94]);
    // the flat top or underside
    if (Math.abs(bow) > 1.5) {
      const s = Math.sign(bow);
      const ey = cy - (s * h) / 2;
      const oval = Array.from({ length: 25 }, (_, q) => [cx + (Math.cos((q / 24) * TAU) * ww) / 2, ey + Math.sin((q / 24) * TAU) * Math.abs(bow) * 0.9]);
      dab(L, oval, lit(mix(col, "#1a141c", s > 0 ? 0.25 : 0.66), k));
      pen(L, oval, 1.2, { passes: 1, wob: 0.3 });
    }
    const band = [...arc(l, r, cy - h / 2, -bow * 0.9), ...arc(l, r, cy + h / 2, -bow * 0.9).reverse()];
    inside(L, band, ([bx, by, ex, ey]) => {
      C.fillStyle = lit(col, k);
      C.fillRect(bx, by, ex - bx, ey - by);
      // polished: a hard bright stripe, a dark turn, and a little cold light from the window on the left edge
      const g = C.createLinearGradient(l, 0, r, 0);
      g.addColorStop(0, "rgba(120,140,180,.35)");
      g.addColorStop(0.08, "rgba(16,11,18,.62)");
      g.addColorStop(0.3, "rgba(16,11,18,.12)");
      g.addColorStop(0.46, "rgba(255,226,168,.2)");
      g.addColorStop(0.54, "rgba(255,232,184,.72)");
      g.addColorStop(0.62, "rgba(255,226,168,.18)");
      g.addColorStop(0.78, "rgba(16,11,18,.34)");
      g.addColorStop(1, "rgba(16,11,18,.8)");
      C.fillStyle = g;
      C.fillRect(bx, by, ex - bx, ey - by);
      if (h > 10) {
        puddle(L, R.r(l, r), cy, 13, 8, R.pick(["#3c4a44", "#3a2028", "#59606c"]), 0.26, 6);
        stroke(L, arc(l + 1, r - 1, cy + h / 2 - 2, -bow * 0.9), "#140e16", 3, 0.35);
      }
    });
    // teeth or digits around the rim, closer together where the wheel turns away
    const turn = R() * 0.5;
    const marks = cog ? 13 : h > 10 ? 7 : 0;
    for (let q = 0; q < marks; q++) {
      const a = -1.45 + ((q + turn) / marks) * 2.9;
      const nx = cx + (Math.sin(a) * ww) / 2;
      const dip = bow * 0.9 * Math.cos(a);
      if (cog) pen(L, [[nx, cy - h / 2 + dip - 1], [nx, cy + h / 2 + dip + 1]], 1.9, { passes: 1, wob: 0.1, gap: 0 });
      else pen(L, [[nx, cy - h * 0.22 + dip], [nx + R.r(-1, 1), cy + h * 0.18 + dip]], 1.5, { passes: 1, wob: 0.3, gap: 0, a: 0.8 });
    }
    pen(L, [...band, band[0]], 1.6, { passes: 1, wob: 0.4 });
  }
}

/** A drum on the front with a brass rim and one mark, like a letter that has been turned to. */
function drum(L, x, y, r, col, turn) {
  const { R } = L;
  const [cx, cy] = lean(x, y);
  const k = light(cx, cy);
  shadow(L, circle(cx, cy, r + 3), 0.6, 6, 8, -4);
  // its side shows underneath, because we look down on it
  dab(L, [...circle(cx, cy + 6, r + 2)], lit(mix(BRASS, "#2a2026", 0.5), k));
  pen(L, circle(cx, cy + 6, r + 2), 1.6, { passes: 1, wob: 0.4 });
  inside(L, circle(cx, cy, r + 2), () => {
    dab(L, circle(cx, cy, r + 4), lit(BRASS, k));
    puddle(L, cx - r * 0.5, cy + r * 0.4, r * 0.7, r * 0.6, lit("#e0b884", k), 0.4, 6);
    dab(L, circle(cx, cy, r - 5), lit(col, k), 0.95);
    for (let i = 0; i < 5; i++) puddle(L, cx + R.r(-r, r), cy + R.r(-r, r), r * 0.5, r * 0.4, R.pick(["#1a141e", "#8f7a6a", "#2b3550"]), 0.24, 6);
  });
  pen(L, circle(cx, cy, r + 2), 2, { wob: 0.4 });
  pen(L, circle(cx, cy, r - 5), 1.2, { passes: 1, wob: 0.4 });
  for (let i = 0; i < 16; i++) pen(L, [polar(cx, cy, r - 5, (i / 16) * TAU + turn), polar(cx, cy, r - (i ? 9 : 16), (i / 16) * TAU + turn)], i ? 1 : 2.6, { passes: 1, wob: 0.1, gap: 0 });
  dab(L, circle(cx, cy, r * 0.22, 14), lit(BRASS, k));
  pen(L, circle(cx, cy, r * 0.22, 14), 1.4, { passes: 1, wob: 0.2 });
}

function knob(L, x, y, r) {
  const [cx, cy] = lean(x, y);
  const k = light(cx, cy);
  dab(L, circle(cx, cy, r, 16), lit(BRASS, k));
  dab(L, circle(cx - r * 0.3, cy + r * 0.2, r * 0.45, 10), lit("#f0c890", k), 0.6);
  pen(L, circle(cx, cy, r, 16), 1.5, { passes: 1, wob: 0.2 });
}

export function paintMachine(L) {
  const { C } = L;
  const { x0, x1, z, back, top, step, split } = MACHINE;
  const deep = z / back;
  const rear = ([x, y]) => [VP[0] + (x - VP[0]) * deep, VP[1] + (y - VP[1]) * deep];

  // it stands on the floor, and its shadow runs away from the candle
  shadow(L, [lean(x0 - 20, 940), lean(x1 + 16, 940), [x1 + 60, 1040], [x0 - 10, 1040]], 0.8, 16);

  // left side, turned a little towards us
  const side = [rear(lean(x0, top)), lean(x0, top), lean(x0, 960), rear(lean(x0, 960))];
  face(L, side, WOOD, { p: atDepth(x0, 500, z), n: [-1, 0, 0] }, { ...OWN, blots: 5, cool: 0.9 });
  // the window lays a little cold light along it
  const cold = C.createLinearGradient(side[0][0], 0, side[1][0], 0);
  cold.addColorStop(0, "rgba(104,126,172,.3)");
  cold.addColorStop(1, "rgba(60,74,110,0)");
  C.fillStyle = cold;
  trace(C, side);
  C.fill();
  pen(L, [side[0], side[3]], 1.8);
  for (const y of [330, 640]) pen(L, [rear(lean(x0, y)), lean(x0, y)], 1.2, { passes: 1 });

  // the low half, for the gears
  const plate = box(split, step, x1, 660);
  face(L, plate, "#4f4540", { p: [0, 0, z + 0.1], n: [0, 0, -1] }, { ...OWN, blots: 12, wet: 1.5 });
  hatch(L, plate, 0.5, 5, 0.4, 0.8);
  for (const [px, py] of [[split + 26, step + 46], [x1 - 40, step + 250], [split + 26, 610]]) knob(L, px, py, 4.5);

  // the tall half: dark inside, with the number wheels standing in it
  const bay = box(x0 + 20, top + 24, split, 650);
  face(L, bay, "#332a33", { p: [0, 0, z + 0.25], n: [0, 0, -1] }, { ...OWN, blots: 12, power: 0.8 });
  dab(L, box(x0 + 20, top + 24, split, top + 60), "#07070f", 0.6);
  dab(L, box(x0 + 20, top + 24, x0 + 38, 650), "#07070f", 0.5);
  const spindles = [x0 + 57, x0 + 118, x0 + 179];
  for (const x of spindles) shadow(L, box(x - 22, top + 60, x + 42, 630), 0.45, 8, 6, 0);
  spindles.forEach((x) => column(L, x, top + 50, 630, 55, 12));

  timber(L, x0, top, x0 + 26, 960);
  timber(L, split - 26, top, split, 960);
  timber(L, x1 - 26, step, x1, 960);
  timber(L, x0, 632, x1, 664);
  timber(L, x0, top, split, top + 34);
  timber(L, split - 4, step, x1, step + 30);

  // below: three drums in a row, then a drawer and doors
  panel(L, x0 + 28, 666, split - 28, 780);
  panel(L, x0 + 28, 784, split - 28, 930);
  panel(L, split, 666, x1 - 28, 930);
  drum(L, x0 + 66, 722, 25, "#5a3433", 0.7);
  drum(L, x0 + 122, 722, 25, "#46506c", -0.9);
  drum(L, x0 + 178, 722, 25, "#5b5a4a", 2.4);
  knob(L, split + 13, 830, 6);
  timber(L, x0 - 14, 926, x1 + 14, 966);

  // a heavy moulding on each half
  timber(L, split - 6, step - 10, x1 + 13, step + 6);
  timber(L, x0 - 12, top - 4, split + 12, top + 14);
  timber(L, x0 - 24, top - 26, split + 24, top - 2);
  dab(L, box(x0, top + 14, split, top + 26), "#07070f", 0.5);
  // the spindles come out through the top, each with a cap
  spindles.forEach((x, i) => {
    const [cx, cy] = lean(x, top - 26);
    const k = light(cx, cy);
    const tall = [20, 27, 17][i];
    const rod = [[cx - 5, cy + 1], [cx - 5, cy - tall], [cx + 5, cy - tall], [cx + 5, cy + 1]];
    dab(L, rod, lit("#77706c", k));
    dab(L, [[cx, cy + 1], [cx, cy - tall], [cx + 5, cy - tall], [cx + 5, cy + 1]], "#0c0a14", 0.5);
    pen(L, rod, 1.5, { passes: 1, wob: 0.3 });
    const cap = [[cx - 13, cy - tall], [cx - 11, cy - tall - 9], [cx, cy - tall - 14], [cx + 11, cy - tall - 9], [cx + 13, cy - tall]];
    dab(L, cap, lit(BRASS, k));
    dab(L, [cap[2], cap[3], cap[4], [cx + 1, cy - tall]], "#0c0a14", 0.4);
    pen(L, [...cap, cap[0]], 1.7, { passes: 1, wob: 0.4 });
  });

  // the upper wheel stands above the low half, held by a bracket
  const [, b] = gears;
  const arm = [[b.x - 13, b.y], [b.x + 13, b.y], [b.x + 20, step + 10], [b.x - 20, step + 10]];
  if (b.y < step) {
    dab(L, arm, lit("#4d4648", light(b.x, b.y)));
    pen(L, arm, 1.6);
  }
  // where each wheel will turn, its shadow falls up and to the right, away from the candle
  C.save();
  C.globalCompositeOperation = "source-atop";
  for (const g of gears) {
    shadow(L, circle(g.x, g.y, g.r + 5), 0.55, 7, 10, -6);
    dab(L, circle(g.x, g.y, 6, 12), "#120e16", 0.8);
  }
  C.restore();
}
