// The wall itself, and the lights: the lantern in front of the speaker, the candles between the portraits, the candle that stands in
// for a missing photo, and the dark that leaves the team's wall.

import { canvas, hatch, layer, pen, puddle, quad, rgba, rng, trace, wash } from "../castle/tools.js";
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
  o=vec4(pigment(vec3(.47,.375,.31), 1.-s*.8), 1.);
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

/** Warms the paint near a flame. */
export function shine(c, x, y, r, a) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  for (const [t, k] of [[0, 1], [0.18, 0.62], [0.42, 0.27], [0.7, 0.08], [1, 0]]) g.addColorStop(t, `rgba(226,150,84,${a * k})`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** An iron lantern standing at (x, y), y being its foot. Returns the middle of the flame. Unlit, it takes the same strokes. */
export function lantern(L, x, y, s, lit = true) {
  const [glass, glow, heart] = lit ? ["#e9a04a", CANDLE, "#fff0c4"] : ["#46506a", "#5d6a86", "#39415a"];
  const p = (u, v) => [x + u * s, y + v * s];
  const pane = [p(-17, -12), p(-20, -56), p(20, -57), p(17, -12)];
  L.C.fillStyle = glass;
  trace(L.C, pane);
  L.C.fill();
  puddle(L, ...p(0, -32), 15 * s, 19 * s, glow, 0.9, 7);
  puddle(L, ...p(0, -30), 7 * s, 12 * s, heart, 1, 7);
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

// ---- the lantern that finds the speaker, on a crooked staff. Two pictures, so the lantern can swing ----

const WOOD = "#8a6448";

/** The staff. It comes up from below the screen, and the lantern's ring goes over the tip of the crook at (70, 62). */
export function paintStaff(scale) {
  const L = layer(Math.max(1.4, scale), 63);
  const { R } = L;
  const spine = [...quad([70, 62], [74, 14], [128, 16], 14), ...quad([128, 16], [180, 20], [176, 92], 14), ...quad([176, 92], [172, 220], [196, 560], 22)];
  const side = (d) => spine.map(([x, y], i) => {
    const [a, b] = [spine[Math.max(0, i - 1)], spine[Math.min(spine.length - 1, i + 1)]];
    const n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const w = (5 + 6 * Math.min(1, i / 26) + Math.sin(i * 0.9) * 0.9) * d;
    return [x - ((b[1] - a[1]) / n) * w, y + ((b[0] - a[0]) / n) * w];
  });
  const shape = [...side(1), ...side(-1).reverse()];
  wash(L, shape, WOOD, { blots: 22, warm: 0.8, lit: 0.5, dark: 0.5, size: 0.3 });
  hatch(L, [...side(-0.1), ...side(-1).reverse()], 0, 6, 0.4);
  for (const d of [0.4, -0.2]) pen(L, side(d).slice(8), 0.9, { passes: 1, a: 0.6, gap: 0.12 });
  for (const [x, y] of [[176, 150], [182, 330]]) {
    pen(L, ring(x, y, 5, 8, 12), 1.2, { passes: 1, wob: 0.4 });
    puddle(L, x, y, 5, 8, "#2c1f22", 0.7, 4);
  }
  // a leather grip, wound round
  for (let k = 0; k < 9; k++) {
    const y = 392 + k * 13;
    const x = 183 + k * 0.9;
    const turn = [[x - 14, y], [x + 13, y - 7], [x + 14, y + 5], [x - 13, y + 12]];
    wash(L, turn, R.pick(["#4a2a2c", "#5a3432", "#3c2329"]), { blots: 1, lit: 0.5 });
    pen(L, loop(turn), 1.3, { passes: 1, wob: 0.3 });
  }
  pen(L, side(1), 2.2);
  pen(L, side(-1), 2.2);
  const painted = paintLayer(L, scale, { edge: 1.2, loose: 0.5 }, { view: [0, 0, 240, 560], grain: 0.6 });
  const out = canvas(painted.width, painted.height);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  c.drawImage(painted, 0, 0, 240, 560);
  c.globalCompositeOperation = "source-atop";
  shine(c, 78, 190, 190, 0.62);
  return out;
}

/** The lantern. Its ring is at the top middle, (90, 14). */
export function paintHandLantern(scale) {
  const L = layer(Math.max(1.6, scale), 65);
  const [x, y] = lantern(L, 90, 226, 2.12);
  const painted = paintLayer(L, scale, { edge: 1.2, loose: 0.45 }, { view: [0, 0, 180, 236], grain: 0.6 });
  const out = canvas(painted.width, painted.height);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  c.drawImage(painted, 0, 0, 180, 236);
  c.globalCompositeOperation = "source-atop";
  shine(c, x, y, 130, 0.5);
  return out;
}

// ---- the candles between the portraits --------------------

export function paintSconce(scale) {
  const L = layer(Math.max(1.8, scale), 67);
  const { C } = L;
  const [w, h] = [80, 170];
  const plate = [[32, 74], [40, 60], [48, 74], [50, 132], [40, 150], [30, 132]];
  wash(L, plate, IRON, { blots: 2, lit: 0.6 });
  pen(L, loop(plate), 1.6, { wob: 0.4 });
  const arm = quad([40, 128], [38, 146], [40, 116], 8);
  C.strokeStyle = IRON;
  C.lineWidth = 5;
  C.beginPath();
  arm.forEach((p, i) => (i ? C.lineTo(...p) : C.moveTo(...p)));
  C.stroke();
  const candle = [[33, 104], [33, 62], [36, 58], [44, 58], [47, 62], [47, 104]];
  wash(L, candle, "#e2cb9c", { blots: 2, warm: 0.9, lit: 0.2, dark: 0.4 });
  pen(L, loop(candle), 1.6, { wob: 0.4 });
  pen(L, [[37, 60], [36, 80]], 1, { passes: 1 });
  const dish = [...quad([20, 104], [40, 112], [60, 103], 10), ...quad([54, 114], [40, 121], [26, 115], 8)];
  wash(L, dish, "#6e5b44", { blots: 2, lit: 0.6, warm: 0.7 });
  pen(L, loop(dish), 1.7, { wob: 0.4 });
  pen(L, [[40, 58], [40.6, 49]], 2.1, { passes: 1, wob: 0.1, gap: 0 });
  puddle(L, 40, 38, 15, 20, "#d8913f", 0.4, 7);
  const flame = [...quad([34, 45], [31, 30], [41, 12], 10), ...quad([41, 12], [51, 32], [46, 46], 10), ...quad([46, 46], [40, 52], [34, 45], 6)];
  C.fillStyle = CANDLE;
  trace(C, flame);
  C.fill();
  puddle(L, 40, 40, 4, 8, "#fff3cf", 1, 6);
  pen(L, loop(flame), 1.1, { passes: 1, a: 0.6 });
  const painted = lift(paintLayer(L, scale, { edge: 1.2, loose: 0.35 }, { view: [0, 0, w, h], grain: 0.6 }), scale, 6, 5);
  const out = canvas(painted.width, painted.height);
  const c = out.getContext("2d");
  c.scale(scale, scale);
  c.drawImage(painted, 0, 0, w, h);
  c.globalCompositeOperation = "source-atop";
  shine(c, 40, 42, 90, 0.5);
  return out;
}

// ---- the brass plate with a name. The page stretches it to fit the name ------------------------------

export function paintPlate(scale) {
  const L = layer(Math.max(2, scale), 73);
  const [w, h] = [240, 64];
  const q = [[7, 8], [w - 6, 6], [w - 8, h - 8], [6, h - 6]];
  wash(L, q, "#b89c69", { blots: 9, warm: 0.7, lit: 0.3, dark: 0.16, size: 1.2 });
  pen(L, loop(q), 2.1, { wob: 0.6, gap: 0.01 });
  const e = [[12, 13], [w - 11, 11], [w - 13, h - 13], [11, h - 11]];
  pen(L, loop(e), 0.9, { passes: 1, a: 0.6, wob: 0.4 });
  return lift(paintLayer(L, scale, { edge: 0.9, loose: 0.3 }, { view: [0, 0, w, h], grain: 0.7 }), scale, 4, 3);
}

// ---- the dark over the team's wall. It slides away down the stair: a tongue of light runs ahead along the steps, and the wall
// follows. It is one big soft picture, so it can be small. The box is in units of the team's wall: styles/people.css ---------------

export const DARK = [-1050, -1200, 2940, 2340];
const LEAVE = `
void main(){
  vec2 p=P-vec2(-60., 368.); vec2 along=vec2(.8725,.4886);
  float s=dot(p,along), t=dot(p,vec2(-along.y,along.x))+30.;
  float wet=(fbm(p*.0042)-.5)*230.+(fbm(p*.016+5.)-.5)*60.;
  float behind=430.*(1.-exp(-t*t/26000.));
  float d=s+behind+wet;
  float a=smoothstep(-250.,10.,d)*.55+smoothstep(-120.,240.,d)*.33;
  // the edge of the light is warm, the way a flame is before it is near
  float warm=exp(-pow((d+150.)/130.,2.))*.17;
  vec3 col=vec3(.043,.039,.078)*a+vec3(.89,.55,.27)*warm*(1.-a);
  o=vec4(col, a+warm*(1.-a));
}`;
export const paintDark = (scale) => pass(LEAVE, scale, {}, {}, { view: DARK });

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
