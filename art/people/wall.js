// The wall itself, the stair that climbs across it, and the lights: a lantern, and a candle for people without a photo.

import { canvas, hatch, layer, mix, pen, puddle, quad, rgba, rng, stones, trace, wash } from "../castle/tools.js";
import { paintLayer, pass } from "../castle/watercolour.js";
import { lift, ring } from "./frames.js";

const loop = (p) => [...p, p[0]];
const IRON = "#4a4754";
const CANDLE = "#ffce6b";

/**
 * Cuts a repeating tile out of a sheet that is painted a little too large. The extra strip fades into the opposite side,
 * so the lines meet and so does the uneven pigment.
 */
function tile(sheet, scale, w, h, extraX, extraY) {
  const fold = (from, tw, th, ex, ey) => {
    const out = canvas(tw * scale, th * scale);
    out.getContext("2d").drawImage(from, 0, 0);
    const strip = canvas((ex || tw) * scale, (ey || th) * scale);
    const c = strip.getContext("2d");
    c.drawImage(from, ex ? -tw * scale : 0, ey ? -th * scale : 0);
    c.globalCompositeOperation = "destination-in";
    const fade = c.createLinearGradient(0, 0, ex * scale, ey * scale);
    fade.addColorStop(0, "#000");
    fade.addColorStop(1, "rgba(0,0,0,0)");
    c.fillStyle = fade;
    c.fillRect(0, 0, strip.width, strip.height);
    out.getContext("2d").drawImage(strip, 0, 0);
    return out;
  };
  const wide = extraX ? fold(sheet, w, h + extraY, extraX, 0) : sheet;
  return fold(wide, w, h, 0, extraY);
}

// ---- the wall: big dressed stones, limewashed long ago. Every edge meets its opposite, so it can repeat ----

const TILE = 960;
const SPARE = 100;
const LIME = `
void main(){
  vec2 p=P;
  float s=(fbm(p*.011+3.)-.5)*.75 + (fbm(p*.045+30.)-.5)*.6 + (.5-grain(p))*.4 + (fbm(vec2(p.x*.03+fbm(p*.02),p.y*.005)+50.)-.5)*.55;
  o=vec4(pigment(vec3(.195,.180,.240), 1.-s*.6), 1.);
}`;

export function paintWall(scale) {
  const L = layer(Math.max(1.3, scale), 5);
  const { C, R } = L;
  let y = 0;
  for (const h of [128, 104, 146, 118, 92, 138, 110, 124]) {
    // where the upright joints of this course fall
    const joints = [];
    for (let x = R.r(0, 160); x < TILE - 70; x += R.r(130, 330)) joints.push(x);
    joints.forEach((x0, k) => {
      const x1 = joints[k + 1] ?? joints[0] + TILE;
      const stone = [[x0, y], [x1, y + R.r(-3, 3)], [x1 + R.r(-5, 5), y + h], [x0 + R.r(-5, 5), y + h]];
      const tone = R.pick(["#4c4152", "#141320", "#3a3a58", "#1a1826", "#54434a"]);
      const depth = R.r(0.06, 0.17);
      const seed = R() * 1e6;
      for (const dx of [0, -TILE, TILE]) for (const dy of [0, TILE]) {
        L.R = rng(seed); // the copy that comes in on the other side is the same stone
        const q = stone.map(([a, b]) => [a + dx, b + dy]);
        C.fillStyle = rgba(tone, depth);
        trace(C, q);
        C.fill();
        C.fillStyle = "rgba(9,8,16,.26)";
        trace(C, [q[3], q[2], [q[2][0], q[2][1] - 4], [q[3][0], q[3][1] - 4]]);
        C.fill();
        pen(L, [q[0], q[1]], 1.4, { a: 0.5, gap: 0.2, wob: 1.5 });
        pen(L, [q[0], q[3]], 1.2, { passes: 1, a: 0.5, gap: 0.2, wob: 1.2 });
        for (let i = 0; i < 3; i++) {
          const [a, b] = [L.R.r(q[0][0] + 16, q[1][0] - 40), L.R.r(q[0][1] + 14, q[3][1] - 14)];
          pen(L, [[a, b], [a + L.R.r(8, 24), b + L.R.r(-3, 3)]], 0.9, { passes: 1, a: 0.4 });
        }
      }
      L.R = R;
    });
    y += h;
  }
  const size = TILE + SPARE;
  const view = { view: [0, 0, size, size] };
  const sheet = canvas(size * scale, size * scale);
  const c = sheet.getContext("2d");
  c.drawImage(pass(LIME, scale, {}, {}, view), 0, 0);
  c.drawImage(paintLayer(L, scale, { edge: 0.8, loose: 0.25 }, { ...view, grain: 0.7 }), 0, 0);
  return tile(sheet, scale, TILE, TILE, SPARE, SPARE);
}

// ---- light -----------------------------------------------------------------------------------

/** Warms the paint near a flame. The light on the wall itself is a gradient in styles/people.css, which stays smooth. */
function shine(c, x, y, r, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [t, k] of [[0, 1], [0.18, 0.62], [0.42, 0.27], [0.7, 0.08], [1, 0]]) g.addColorStop(t, `rgba(226,150,84,${a * k})`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** An iron lantern standing at (x, y), y being its foot. Returns the middle of the flame. */
export function lantern(L, x, y, s) {
  const p = (u, v) => [x + u * s, y + v * s];
  const pane = [p(-17, -12), p(-20, -56), p(20, -57), p(17, -12)];
  L.C.fillStyle = "#e9a04a";
  trace(L.C, pane);
  L.C.fill();
  puddle(L, ...p(0, -32), 15 * s, 19 * s, CANDLE, 0.9, 7);
  puddle(L, ...p(0, -30), 7 * s, 12 * s, "#fff0c4", 1, 7);
  for (const part of [
    [p(-23, 0), p(-19, -13), p(19, -13), p(23, 0)],
    [p(-26, -54), p(-12, -74), p(12, -75), p(26, -56)],
    [p(-7, -74), p(-5, -84), p(6, -84), p(8, -74)],
  ]) {
    wash(L, part, IRON, { blots: 2, warm: 0.6, lit: 0.6 });
    pen(L, loop(part), 1.7, { wob: 0.4 });
  }
  for (const u of [-18.5, -6, 7, 18.5]) pen(L, [p(u * 0.92, -13), p(u * 1.06, -56)], Math.abs(u) > 10 ? 2.4 : 1.3, { passes: 1, wob: 0.3, gap: 0 });
  pen(L, ring(...p(0, -92), 9 * s, 9 * s, 16), 1.8, { wob: 0.3 });
  return p(0, -32);
}

// ---- the stair ---------------------------------------------------------------------------------

/**
 * One flight, from the bottom left to the top right of a tile `w` wide and `h` high. Tiles stack: a flight leaves
 * at the right edge at the height where the one above comes in at the left, like a stair winding up a tower.
 */
const flight = ({ w, h, steps, deep, seed, lamps }) => (scale) => {
  const L = layer(Math.max(1.3, scale), seed);
  const over = 70;
  const run = w / steps;
  const rise = h / steps;
  const flames = [];
  const one = (dy) => {
    L.R = rng(seed); // each copy is drawn exactly alike, so the tiles meet
    const { C, R } = L;
    const top = (x) => dy + h - (x / w) * h;
    // the shadow under the stair
    for (let k = 0; k < 7; k++) {
      C.fillStyle = "rgba(7,6,13,.13)";
      const d = deep + 6 + k * 9;
      trace(C, [[-20, top(-20)], [w + 20, top(w + 20)], [w + 20, top(w + 20) + d], [-20, top(-20) + d]]);
      C.fill();
    }
    // the steps
    for (let k = -1; k <= steps; k++) {
      const x = k * run;
      const y = top(x);
      const face = [[x, y - rise], [x + run, y - rise + R.r(-1, 1)], [x + run, y + 6], [x, y + 8]];
      wash(L, face, mix("#5a5a72", R.pick(["#6a6472", "#4c5068", "#66585c"]), 0.5), { blots: 3, lit: 0.36, dark: 0.3 });
      stones(L, x + 6, y - rise + 9, x + run - 14, y - 2, rise > 20 ? 2 : 1, 0.6);
      pen(L, [[x, y + 4], [x, y - rise]], 1.7, { passes: 1, wob: 0.4 });
      // a worn slab, with its front edge sticking out over the riser
      const dip = R.r(1, 3);
      const slab = [[x - 7, y - rise - 1], ...quad([x - 6, y - rise - 8], [x + run / 2, y - rise - 8 + dip * 2], [x + run + 2, y - rise - 8], 6), [x + run + 2, y - rise + 1]];
      wash(L, slab, mix("#9a9092", "#77738a", R.r(0.1, 0.8)), { blots: 2, warm: 0.6, lit: 0.5, dark: 0.3 });
      pen(L, slab, 1.9, { wob: 0.5 });
      pen(L, [slab[0], slab[slab.length - 1]], 1.3, { passes: 1, wob: 0.5 });
    }
    // the string: one long dressed-stone band that runs under the steps
    for (let k = -1; k <= steps / 4; k++) {
      const a = k * run * 4 + R.r(-9, 9);
      const b = a + run * 4;
      const block = [[a, top(a) + 3], [b, top(b) + 3], [b, top(b) + deep + R.r(-2, 3)], [a, top(a) + deep + R.r(-2, 3)]];
      wash(L, block, mix("#33364f", R.pick(["#23263a", "#4b4048", "#3a4058"]), R.r(0.2, 0.8)), { blots: 7, lit: 0.2, dark: 0.3 });
      hatch(L, block, 0.5, 5, 0.42);
      pen(L, [block[1], block[2]], 1.5, { passes: 1, over: 3 });
    }
    const edge = (d) => [[-20, top(-20) + d], [w * 0.5, top(w * 0.5) + d + 1], [w + 20, top(w + 20) + d]];
    pen(L, edge(3), 2.2);
    pen(L, edge(13), 1.1, { passes: 1, a: 0.8 });
    pen(L, edge(deep - 9), 1.1, { passes: 1, a: 0.7 });
    pen(L, edge(deep), 2.4);
    for (const [u, s] of lamps) {
      const k = Math.round(u * steps);
      flames.push([...lantern(L, (k + 0.45) * run, top(k * run) - rise - 5, s), s]);
    }
  };
  for (const k of [2, 1, 0, -1]) one(k * h - h);
  const painted = paintLayer(L, scale, { edge: 1.15, loose: 0.7 }, { view: [0, 0, w, h + over], grain: 0.7 });

  const sheet = canvas(w * scale, (h + over) * scale);
  const c = sheet.getContext("2d");
  c.scale(scale, scale);
  c.drawImage(painted, 0, 0, w, h + over);
  c.globalCompositeOperation = "source-atop";
  for (const [x, y, s] of flames) shine(c, x, y, 170 * s, 0.42);
  return tile(sheet, scale, w, h, 0, over);
};

export const paintStairWide = flight({
  w: 1920, h: 680, steps: 40, deep: 74, seed: 41,
  lamps: [[0.225, 0.8], [0.775, 0.8]],
});
export const paintStairTall = flight({
  w: 900, h: 880, steps: 18, deep: 96, seed: 43,
  lamps: [[0.52, 1.1]],
});

// ---- the lantern beside the speaker, on an iron arm -------------------------------------------

export function paintLantern(scale) {
  const L = layer(Math.max(1.4, scale), 61);
  const { C } = L;
  const bar = (line, w) => {
    C.strokeStyle = IRON;
    C.lineWidth = w;
    C.lineCap = "round";
    C.beginPath();
    line.forEach((p, i) => (i ? C.lineTo(...p) : C.moveTo(...p)));
    C.stroke();
    for (const d of [-w / 2, w / 2]) pen(L, line.map(([x, y]) => [x + d * 0.5, y + d]), 1.5, { passes: 1, wob: 0.4 });
  };
  const plate = [[318, 60], [344, 58], [346, 236], [320, 238]];
  wash(L, plate, IRON, { blots: 4, warm: 0.5, lit: 0.6 });
  pen(L, loop(plate), 2, { over: 4 });
  for (const y of [78, 218]) pen(L, ring(332, y, 5, 5, 10), 1.6, { passes: 1 });
  bar([[322, 92], [150, 84]], 9);
  bar([...quad([322, 214], [236, 206], [214, 90], 18)], 7);
  bar(quad([150, 84], [118, 82], [122, 108], 10), 7);
  bar(ring(262, 122, 18, 18, 22, -0.4, 4.6), 5);
  pen(L, [[134, 100], [135, 130]], 2.4, { passes: 1 });
  const [fx, fy] = lantern(L, 135, 282, 1.6);
  const painted = lift(paintLayer(L, scale, { edge: 1.2, loose: 0.5 }, { view: [0, 0, 380, 330], grain: 0.6 }), scale, 12, 8);
  const out = canvas(painted.width, painted.height);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  c.drawImage(painted, 0, 0, 380, 330);
  c.globalCompositeOperation = "source-atop";
  shine(c, fx, fy, 170, 0.5);
  return out;
}

// ---- the candle that stands in for a missing photo ----------------------------------------------

export function paintCandle(scale) {
  const L = layer(Math.max(1.4, scale), 71);
  const { C, R } = L;
  const [w, h] = [360, 460];
  C.fillStyle = "#1c1b2c";
  C.fillRect(-20, -20, w + 40, h + 40);
  for (let k = 0; k < 16; k++) puddle(L, R.r(0, w), R.r(0, h), R.r(50, 130), R.r(40, 110), R.pick(["#1d2746", "#2c2136", "#141320", "#2a3350"]), 0.5);
  for (const [r, a] of [[190, 0.35], [130, 0.4], [80, 0.45], [46, 0.6]]) puddle(L, 178, 150, r, r * 1.05, r > 100 ? "#7a4a3c" : "#c98a4e", a, 12);
  const table = [[-20, 392], [w + 20, 386], [w + 20, h + 20], [-20, h + 20]];
  wash(L, table, "#3d2d30", { blots: 9, warm: 0.6, lit: 0.2, dark: 0.4 });
  pen(L, [table[0], table[1]], 2.2);
  for (const y of [410, 428, 446]) pen(L, [[-10, y], [w + 10, y - 5]], 1, { passes: 1, a: 0.6, gap: 0.1 });
  puddle(L, 206, 410, 100, 15, "#07060d", 0.8, 10);
  // dish, ring and candle
  const ear = ring(262, 384, 24, 20, 24);
  C.strokeStyle = "#7a6446";
  C.lineWidth = 9;
  trace(C, ear);
  C.stroke();
  pen(L, ring(262, 384, 29, 25, 26), 1.7, { passes: 1 });
  pen(L, ring(262, 384, 18, 15, 22), 1.5, { passes: 1 });
  const dish = [...quad([96, 378], [178, 400], [260, 376], 14), ...quad([244, 404], [178, 420], [114, 406], 12)];
  wash(L, dish, "#7a6446", { blots: 7, warm: 0.7, lit: 0.5, dark: 0.6 });
  hatch(L, dish, 0.6, 5, 0.5);
  pen(L, loop(dish), 2.1);
  const cup = [[146, 384], [150, 352], [208, 351], [212, 384]];
  wash(L, cup, "#866f4c", { blots: 3, warm: 0.7, dark: 0.6 });
  hatch(L, cup, 0.6, 5, 0.5);
  pen(L, loop(cup), 1.9);
  const body = [[155, 362], [153, 286], [156, 206], [161, 196], [172, 201], [184, 194], [198, 200], [203, 214], [204, 300], [204, 362]];
  wash(L, body, "#d8c398", { blots: 6, warm: 0.9, lit: 0.2, dark: 0.42 });
  hatch(L, body, 0.72, 6, 0.4);
  pen(L, body, 1.9);
  for (const [x, y, n] of [[160, 200, 74], [196, 204, 108], [178, 200, 38]]) {
    const run = [[x - 5, y], [x - 4, y + n], [x, y + n + 9], [x + 5, y + n], [x + 5, y]];
    wash(L, run, "#e6d3aa", { blots: 1, warm: 1, lit: 0.1, dark: 0.2 });
    pen(L, run, 1.3, { passes: 1, wob: 0.5 });
  }
  pen(L, [[179, 198], [181, 178]], 2.6, { passes: 1, wob: 0.2, gap: 0 });
  const flame = [...quad([168, 172], [164, 140], [184, 104], 12), ...quad([184, 104], [202, 146], [192, 174], 12), ...quad([192, 174], [180, 184], [168, 172], 8)];
  C.fillStyle = CANDLE;
  trace(C, flame);
  C.fill();
  puddle(L, 181, 160, 8, 15, "#fff3cf", 1, 7);
  pen(L, loop(flame), 1.2, { passes: 1, a: 0.6 });
  const painted = paintLayer(L, scale, { edge: 1.1, loose: 0.7 }, { view: [0, 0, w, h], grain: 0.8 });
  const out = canvas(painted.width, painted.height);
  const d = out.getContext("2d");
  d.scale(scale, scale);
  d.drawImage(painted, 0, 0, w, h);
  shine(d, 181, 150, 210, 0.4);
  return out;
}

// ---- laid over every photo, multiplied: pooled edges, uneven pigment, paper ----------------------

const GLAZE = `
void main(){
  vec2 p=P, z=vec2(360.,460.), q=min(p,z-p); float g=grain(p);
  float d=.12+(fbm(p*.012)-.4)*.95+(fbm(p*.05+9.)-.5)*.35+bloom(p*1.6)*.6+(.5-g)*.55;
  d+=.55*exp(-max(min(q.x,q.y)+(fbm(p*.02)-.5)*40.,0.)/26.);
  o=vec4(clamp(1.-max(d,0.)*vec3(.50,.52,.44),0.,1.),1.);
}`;
export const paintGlaze = (scale) => pass(GLAZE, scale, {}, {}, { view: [0, 0, 360, 460] });
