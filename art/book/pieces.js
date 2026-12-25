// The painted pieces of the PS book: desk, candle, quill, title-page tower, sample picture, rules and yellow markers.
// Each is drawn with the castle's pen and brush on a 1920 x 1080 sheet, then cropped.

import { lancet, bars, rock, tower, windows } from "../castle/buildings.js";
import { arc, bounds, H, hatch, layer, mix, pen, puddle, quad, rgba, TAU, trace, W, wash } from "../castle/tools.js";
import { paintLayer } from "../castle/watercolour.js";
import { crop } from "./surfaces.js";

const CANDLE = "#ffce6b";
const ring = (x, y, rx, ry = rx, n = 40, from = 0, to = TAU) =>
  Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(from + ((to - from) * i) / n) * rx, y + Math.sin(from + ((to - from) * i) / n) * ry]);

// ---- the desk -------------------------------------------------------------------------------

export function paintDesk(scale) {
  const L = layer(scale, 31);
  const { R } = L;
  const boards = 6;
  const h = H / boards;
  for (let b = 0; b < boards; b++) {
    const y = b * h;
    const col = mix(R.pick(["#2b2127", "#2f2428", "#29202b"]), "#16131d", R.r(0.05, 0.35));
    wash(L, [[-20, y], [W + 20, y], [W + 20, y + h], [-20, y + h]], col, { lit: 0.06, dark: 0.18, blots: 0 });
    L.C.save();
    L.C.beginPath();
    L.C.rect(0, y, W, h);
    L.C.clip();
    for (let i = 0; i < 16; i++) puddle(L, R.r(0, W), y + R.r(0, h), R.r(160, 420), R.r(20, 60), R.pick(["#3d2c2e", "#191521", "#36282f", "#1d1a2b", "#432f2c"]), R.r(0.2, 0.42));
    L.C.restore();
    // the grain of the wood, bending round a knot
    const kx = R.r(200, W - 200);
    const ky = y + h * R.r(0.35, 0.65);
    const knot = R() < 0.6;
    for (let g = 1; g < 15; g++) {
      const gy = y + (h * g) / 15 + R.r(-3, 3);
      let x = R.r(-200, 100);
      while (x < W) {
        const to = x + R.r(180, 760);
        const pts = [];
        for (let u = x; u < to; u += 24) {
          const away = gy - ky || 1;
          const push = knot ? Math.sign(away) * 24 * Math.exp(-(((u - kx) / 95) ** 2)) * Math.exp(-Math.abs(away) / 42) : 0;
          pts.push([u, gy + push + Math.sin(u * 0.006 + b) * 3]);
        }
        if (pts.length > 1) pen(L, pts, R.r(0.7, 1.5), { passes: 1, a: R.r(0.3, 0.75), gap: 0.05 });
        x = to + R.r(30, 260);
      }
    }
    if (knot) for (const r of [5, 10, 16]) pen(L, ring(kx, ky, r * 1.7, r * 0.8, 22), 1.1, { passes: 1, a: 0.8 });
    // where two boards of the same row meet
    const jx = R.r(300, W - 300);
    pen(L, [[jx, y], [jx + R.r(-2, 2), y + h]], 2.4, { over: 4 });
    for (const dx of [-16, 16]) for (const dy of [0.2, 0.8]) pen(L, ring(jx + dx, y + h * dy, 3, 3, 9), 1.6, { passes: 1 });
  }
  for (let b = 0; b <= boards; b++) pen(L, [[-20, b * h], [W + 20, b * h + R.r(-1, 1)]], 4.2, { passes: 3, gap: 0.004 });
  return paintLayer(L, scale, { edge: 1, loose: 0.5, ink: 0.95 });
}

// ---- things on the desk, seen from above ----------------------------------------------------

export function paintCandle(scale) {
  const L = layer(scale, 12);
  const { C, R } = L;
  const x = 200;
  const y = 200;
  puddle(L, x + 16, y + 18, 132, 124, "#07060d", 0.75, 12);
  const handle = [...ring(x - 128, y + 44, 40, 34, 26)];
  wash(L, handle, "#4b4652", { blots: 4 });
  pen(L, handle, 2);
  const hole = ring(x - 134, y + 47, 21, 17, 20);
  wash(L, hole, "#17131b", { blots: 1, lit: 0 });
  pen(L, hole, 1.6);
  const dish = ring(x, y, 120, 116);
  wash(L, dish, "#5a5358", { blots: 12, warm: 0.5, lit: 0.6 });
  hatch(L, dish, 0.72, 6, 0.5);
  pen(L, dish, 2.4);
  pen(L, ring(x, y, 104, 100), 1.2, { passes: 1 });
  const well = ring(x, y, 78, 74);
  wash(L, well, "#3f3a45", { blots: 8, warm: 0.5 });
  pen(L, well, 1.6);
  // wax that ran down and set
  const wax = Array.from({ length: 46 }, (_, i) => {
    const t = (i / 46) * TAU;
    const r = 49 + 4 * Math.sin(t * 2 + 1) + 3 * Math.sin(t * 5) + R.r(-1, 1);
    return [x + Math.cos(t) * r, y + Math.sin(t) * r];
  });
  wash(L, wax, "#cbb591", { blots: 5, warm: 0.8, lit: 0.3, dark: 0.3 });
  pen(L, [...wax, wax[0]], 1.7);
  const stick = ring(x, y, 31, 30, 30);
  wash(L, stick, "#e6d3aa", { blots: 3, warm: 1, lit: 0.2, dark: 0.12 });
  pen(L, stick, 1.6);
  for (const [r, c, a] of [[25, "#ffdf9a", 0.9], [17, CANDLE, 0.95]]) puddle(L, x, y, r, r, c, a, 7);
  const flame = [...quad([x - 9, y + 5], [x - 7, y - 16], [x + 5, y - 30]), ...quad([x + 5, y - 30], [x + 15, y - 7], [x + 7, y + 7]), ...quad([x + 7, y + 7], [x, y + 14], [x - 9, y + 5])];
  C.fillStyle = "#fff0c4";
  trace(C, flame);
  C.fill();
  pen(L, flame, 1.1, { passes: 1, a: 0.55 });
  return crop(paintLayer(L, scale, { edge: 1.2, loose: 0.5 }), scale, 0, 20, 380, 360);
}

export function paintQuill(scale) {
  const L = layer(scale, 8);
  const { I, R } = L;
  // the shaft runs from the cut nib, bottom left, to the tip of the feather
  const shaft = quad([60, 640], [190, 420], [300, 60], 60);
  const at = (t) => shaft[Math.round(t * 60)];
  const width = (t) => (t < 0.3 ? 0 : 54 * Math.sin(Math.min(1, (t - 0.3) / 0.7) * Math.PI) ** 0.62);
  const side = (sign, k) => {
    const pts = [];
    for (let i = 18; i <= 60; i++) {
      const t = i / 60;
      const [px, py] = at(t);
      const [qx, qy] = at(Math.min(1, t + 0.02));
      const [ox, oy] = at(Math.max(0, t - 0.02));
      const d = Math.hypot(qx - ox, qy - oy) || 1;
      const w = Math.max(0, width(t)) * k + (i % 11 === 6 && i < 54 ? -8 : R.r(-1, 1));
      pts.push([px + (-(qy - oy) / d) * w * sign, py + ((qx - ox) / d) * w * sign - w * 0.32]);
    }
    return pts;
  };
  for (const c of [L.C]) {
    c.save();
    c.translate(16, 20);
    c.fillStyle = rgba("#07060d", 0.5);
    trace(c, [...side(1, 1), ...side(-1, 0.72).reverse()]);
    c.fill();
    c.strokeStyle = rgba("#07060d", 0.5);
    c.lineWidth = 6;
    c.beginPath();
    shaft.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
    c.stroke();
    c.restore();
  }
  for (const [sign, k, col] of [[1, 1, "#69707f"], [-1, 0.72, "#565c70"]]) {
    const out = side(sign, k);
    const vane = [...shaft.slice(18), ...out.slice().reverse()];
    wash(L, vane, col, { blots: 14, warm: 0.35, lit: 0.55, dark: 0.55, size: 0.5 });
    pen(L, out, 1.8);
    for (let i = 0; i < out.length - 3; i++) {
      for (const f of [0, 0.5]) {
        const [sx, sy] = at((i + 18 - 2.2 + f) / 60);
        pen(L, quad([sx, sy], [(sx + out[i][0]) / 2, (sy + out[i][1]) / 2 + 5], out[i], 6), 0.8, { passes: 1, a: R.r(0.3, 0.7), gap: 0.12, wob: 0.4 });
      }
    }
  }
  L.C.strokeStyle = "#d9c9a4";
  L.C.lineWidth = 5;
  L.C.beginPath();
  shaft.forEach((p, i) => (i ? L.C.lineTo(...p) : L.C.moveTo(...p)));
  L.C.stroke();
  I.strokeStyle = "#000";
  I.lineWidth = 4;
  I.beginPath();
  shaft.slice(0, 54).forEach((p, i) => (i ? I.lineTo(...p) : I.moveTo(...p)));
  I.stroke();
  pen(L, shaft.map(([a, b]) => [a - 2.6, b - 1]), 1.3, { passes: 1, wob: 0.3 });
  pen(L, shaft.map(([a, b]) => [a + 2.6, b + 1]), 1.6, { passes: 1, wob: 0.3 });
  I.fillStyle = "#fff";
  trace(I, [[46, 664], [57, 634], [66, 640]]);
  I.fill();
  // the ink pot, open, with a ring it left earlier
  const px = 250;
  const py = 700;
  pen(L, ring(px - 118, py + 52, 48, 46, 34, 0.4, 5.2), 2.6, { passes: 3, a: 0.4, gap: 0.12 });
  puddle(L, px + 12, py + 14, 74, 70, "#07060d", 0.7, 10);
  const pot = ring(px, py, 64, 62);
  wash(L, pot, "#33506a", { blots: 9, lit: 0.55, dark: 0.7 });
  hatch(L, pot, 0.66, 5, 0.55);
  pen(L, pot, 2.4);
  const lip = ring(px, py, 38, 37, 30);
  wash(L, lip, "#7d8894", { blots: 4, lit: 0.6 });
  pen(L, lip, 1.8);
  const mouth = ring(px, py, 28, 27, 26);
  wash(L, mouth, "#0b0a13", { blots: 0, lit: 0, dark: 0 });
  pen(L, mouth, 1.5);
  L.C.fillStyle = rgba("#8fa0b8", 0.6);
  L.C.beginPath();
  L.C.ellipse(px - 9, py - 11, 9, 4, -0.7, 0, TAU);
  L.C.fill();
  return crop(paintLayer(L, scale, { edge: 1.3, loose: 0.5 }), scale, 20, 20, 370, 780);
}

// ---- the title page: the library tower at night, fading out into bare paper -------------------

export function paintTower(scale) {
  const air = layer(scale, 77);
  const L = layer(scale, 78);
  const { C, R } = air;
  const x = 380;
  // sky first, in one wet ragged puddle
  const sky = Array.from({ length: 90 }, (_, i) => {
    const t = (i / 90) * TAU;
    const r = 1 + 0.045 * Math.sin(t * 3 + 1) + 0.03 * Math.sin(t * 7 + 2) + 0.02 * Math.sin(t * 13) + R.r(-0.012, 0.012);
    return [x + Math.sign(Math.cos(t)) * Math.abs(Math.cos(t)) ** 0.8 * 330 * r, 330 + Math.sign(Math.sin(t)) * Math.abs(Math.sin(t)) ** 0.8 * 285 * r];
  });
  C.save();
  trace(C, sky);
  C.clip();
  const g = C.createLinearGradient(0, 40, 0, 640);
  for (const [at, c] of [[0, "#1d2746"], [0.32, "#2b3d60"], [0.58, "#5c6681"], [0.76, "#a98284"], [0.93, "#d8a777"], [1, "#dfb88b"]]) g.addColorStop(at, c);
  C.fillStyle = g;
  C.fillRect(0, 0, 800, 700);
  for (let i = 0; i < 26; i++) {
    const y = R.r(60, 560);
    puddle(air, R.r(40, 720), y, R.r(60, 170), R.r(14, 46), y < 300 ? R.pick(["#141b36", "#3f587c", "#26365c"]) : R.pick(["#7a6178", "#4c5a7a", "#c08f7c"]), R.r(0.18, 0.4));
  }
  C.globalCompositeOperation = "destination-out";
  C.fillStyle = "#000";
  for (let i = 0; i < 26; i++) {
    C.beginPath();
    C.arc(R.r(90, 680), R.r(70, 300), R.r(0.7, 1.9), 0, TAU);
    C.fill();
  }
  C.restore();
  // far hills, inside the same puddle
  const hills = [[-20, 700], [-20, 520]];
  for (let u = 0; u <= 790; u += 12) hills.push([u, 505 - 46 * Math.abs(Math.sin(u * 0.011 + 0.6)) - 16 * Math.abs(Math.sin(u * 0.037)) + R.r(-3, 3)]);
  hills.push([790, 700]);
  for (const c of [C, air.I]) {
    c.save();
    trace(c, sky);
    c.clip();
  }
  wash(air, hills, "#66718d", { lit: 0.25, dark: 0.25, blots: 14, fade: 110 });
  pen(air, hills.slice(1, -1), 1.1, { passes: 1, a: 0.6, gap: 0.12 });
  C.restore();
  air.I.restore();

  windows.length = 0;
  const STONE = "#474e6b";
  tower(L, { x: 296, y: 590, w: 58, top: 372, lean: -8, col: "#4d5170", head: [72, 34], roof: [128, "#29404f", -16], wins: [[0, 420, 13, 30, "lit"], [4, 500, 9, 20], [0, 350, 9, 18, "lit"]] });
  tower(L, { x: 486, y: 600, w: 46, top: 420, lean: 9, col: "#40466a", roof: [104, "#40325a", 14], wins: [[0, 470, 10, 24, "lit"], [-3, 545, 8, 18]] });
  tower(L, { x, y: 600, w: 128, top: 292, lean: 6, sway: -4, col: STONE, head: [152, 62], roof: [196, "#6b3433", 30], bands: 1, wins: [[-32, 410, 24, 74, "lit"], [4, 404, 28, 86, "lit"], [40, 410, 24, 74, "lit"], [-46, 278, 17, 36, "lit"], [-10, 280, 19, 40, "lit"], [28, 278, 17, 36, "lit"], [-34, 505, 11, 26], [34, 520, 11, 26, "lit"]] });
  rock(L, [[196, 604], [262, 588], [330, 594], [420, 590], [520, 594], [590, 612]], 720, "#3a3f55");
  // the foot of the rock is only begun: a damp brush lifts it back to paper
  const lift = (c) => {
    c.save();
    c.translate(392, 560);
    c.scale(1, 0.72);
    const g = c.createRadialGradient(0, 0, 118, 0, 0, 214);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,1)");
    c.fillStyle = g;
    c.fillRect(-500, 60, 1000, 400);
    c.restore();
  };
  L.C.globalCompositeOperation = "destination-out";
  lift(L.C);
  L.C.globalCompositeOperation = "source-over";
  lift(L.I);

  const sheet = paintLayer(air, scale, { edge: 0.75, loose: 3 });
  const front = paintLayer(L, scale, { edge: 1.2, loose: 0.6 });
  const out = crop(sheet, scale, 20, 0, 720, 740);
  const c = out.getContext("2d");
  // the moon is bare paper
  c.save();
  c.scale(scale, scale);
  c.translate(-20, 0);
  c.globalCompositeOperation = "destination-out";
  trace(c, ring(560, 178, 45, 45, 60).map(([a, b]) => [a + R.r(-0.6, 0.6), b + R.r(-0.6, 0.6)]));
  c.fill();
  c.globalCompositeOperation = "source-over";
  for (const [a, b, r] of [[546, 190, 13], [574, 164, 9], [572, 194, 5]]) {
    c.fillStyle = "rgba(120,112,124,.2)";
    trace(c, ring(a, b, r, r * 0.7, 14).map(([u, v]) => [u + R.r(-1.5, 1.5), v + R.r(-1.5, 1.5)]));
    c.fill();
  }
  c.restore();
  c.drawImage(front, -20 * scale, 0);
  c.scale(scale, scale);
  c.translate(-20, 0);
  // light in the windows
  for (const w of windows.filter((v) => v.room)) {
    const glow = c.createRadialGradient(w.x, w.y - w.h / 2, 0, w.x, w.y - w.h / 2, w.h * 0.95);
    glow.addColorStop(0, "rgba(255,196,96,.34)");
    glow.addColorStop(1, "rgba(255,196,96,0)");
    c.globalCompositeOperation = "source-atop";
    c.fillStyle = glow;
    c.fillRect(w.x - w.h, w.y - w.h * 1.5, w.h * 2, w.h * 2);
    const light = c.createLinearGradient(0, w.y, 0, w.y - w.h);
    light.addColorStop(0, "#ffd987");
    light.addColorStop(0.55, "#f8b956");
    light.addColorStop(1, "#d98a3c");
    c.fillStyle = light;
    lancet(c, w.x, w.y, w.w - 1, w.h - 1, w.tilt);
    c.fill();
    c.strokeStyle = "rgba(38,26,34,.85)";
    c.lineWidth = w.w > 20 ? 1.5 : 1;
    if (w.w > 9) for (const [a, b] of bars(w.x, w.y, w.w, w.h, w.tilt)) {
      c.beginPath();
      c.moveTo(...a);
      c.lineTo(...b);
      c.stroke();
    }
  }
  return out;
}

// ---- a sample picture: the wheels of a stopped machine ----------------------------------------

function wheel(L, x, y, r, teeth, col, turn, spokes) {
  const { C, I } = L;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    for (const [f, k] of [[0.06, 0.88], [0.2, 1.03], [0.48, 1.03], [0.62, 0.88]]) {
      const t = turn + ((i + f) / teeth) * TAU;
      pts.push([x + Math.cos(t) * r * k, y + Math.sin(t) * r * k]);
    }
  }
  wash(L, pts, col, { blots: 14, warm: 0.6, lit: 0.6, dark: 0.5 });
  hatch(L, pts, 0.68, 5.5, 0.5);
  pen(L, [...pts, pts[0]], 2);
  pen(L, ring(x, y, r * 0.8), 1.2, { passes: 1 });
  for (let s = 0; s < spokes; s++) {
    const a = turn + ((s + 0.14) / spokes) * TAU;
    const b = turn + ((s + 0.86) / spokes) * TAU;
    const hole = [...ring(x, y, r * 0.7, r * 0.7, 9, a, b), ...ring(x, y, r * 0.27, r * 0.27, 4, b - 0.1, a + 0.1)];
    C.save();
    C.globalCompositeOperation = "destination-out";
    C.fillStyle = "#000";
    trace(C, hole);
    C.fill();
    C.restore();
    I.fillStyle = "#000";
    trace(I, hole);
    I.fill();
    pen(L, [...hole, hole[0]], 1.6);
  }
  const hub = ring(x, y, r * 0.13, r * 0.13, 16);
  wash(L, hub, "#2b2a3a", { blots: 2 });
  pen(L, hub, 1.6);
}

export function paintWheels(scale) {
  const L = layer(scale, 19);
  for (const [x, y, rx, ry, c, a] of [[330, 250, 250, 170, "#8d93a3", 0.3], [470, 300, 170, 110, "#d8a777", 0.36], [210, 330, 150, 90, "#6f7f95", 0.3]]) puddle(L, x, y, rx, ry, c, a, 14);
  wheel(L, 478, 182, 92, 15, "#7d6552", 0.1, 5);
  wheel(L, 268, 262, 156, 24, "#8a5f4e", 0.02, 6);
  wheel(L, 494, 350, 74, 12, "#56657c", 0.2, 4);
  return crop(paintLayer(L, scale, { edge: 1.3, loose: 0.7 }), scale, 60, 50, 580, 410);
}

// ---- rules and ornaments ---------------------------------------------------------------------

/** A ruled pen line, thick and thin, 1000 long. */
export function paintRule(scale) {
  const L = layer(scale, 4);
  pen(L, [[6, 8], [994, 8]], 2.2, { wob: 0.7, gap: 0.008 });
  pen(L, [[2, 14], [998, 14]], 0.9, { wob: 0.7, passes: 1, gap: 0.02 });
  return crop(paintLayer(L, scale, { loose: 0.3 }), scale, 0, 0, 1000, 22);
}

/** The small sprig that closes a page. */
export function paintSprig(scale) {
  const L = layer(scale, 23);
  const leaf = (x, y, a, len, col) => {
    const p = (u, v) => [x + Math.cos(a) * u - Math.sin(a) * v, y + Math.sin(a) * u + Math.cos(a) * v];
    const shape = [...quad(p(0, 0), p(len * 0.45, -len * 0.3), p(len, 0), 8), ...quad(p(len, 0), p(len * 0.5, len * 0.26), p(0, 0), 8)];
    wash(L, shape, col, { blots: 2, lit: 0.3, dark: 0.35 });
    pen(L, shape, 1.3, { passes: 1, wob: 0.4 });
    pen(L, [p(2, 0), p(len * 0.8, 0)], 0.8, { passes: 1, a: 0.7, wob: 0.3 });
  };
  for (const s of [-1, 1]) {
    const stem = quad([150, 46], [150 + s * 50, 58], [150 + s * 116, 30], 20);
    pen(L, stem, 1.6, { gap: 0 });
    for (let k = 3; k < 20; k += 4) {
      const [x, y] = stem[k];
      const lean = s > 0 ? 0 : Math.PI;
      leaf(x, y, lean - s * 0.95, 25 - k * 0.45, "#4f6158");
      leaf(x, y, lean + s * 0.62, 23 - k * 0.45, "#5d6c74");
    }
    leaf(...stem[20], (s > 0 ? 0 : Math.PI) - s * 0.35, 22, "#4f6158");
  }
  const berry = ring(150, 45, 8, 8, 14);
  wash(L, berry, "#6b3433", { blots: 2 });
  pen(L, berry, 1.5);
  return crop(paintLayer(L, scale, { loose: 0.4 }), scale, 0, 0, 300, 90);
}

// ---- candle yellow: only on things that can be clicked ------------------------------------------

/** One stroke of a wet flat brush, behind a number or a link. */
export function paintDab(scale) {
  const L = layer(scale, 15);
  const { C, R } = L;
  const top = Array.from({ length: 25 }, (_, i) => [14 + i * 9.4, 14 + Math.sin(i * 0.5) * 2.4 + R.r(-1.5, 1.5) + (i < 2 ? 7 - i * 3 : 0)]);
  const low = Array.from({ length: 25 }, (_, i) => [244 - i * 9.7 + R.r(-2, 2), 66 + Math.sin(i * 0.6 + 2) * 2.6 + R.r(-1.5, 1.5) - (i > 22 ? 6 : 0)]);
  C.fillStyle = CANDLE;
  trace(C, [...top, [250, 24], [243, 36], [252, 47], [244, 57], ...low]);
  C.fill();
  puddle(L, 60, 44, 40, 18, "#f3b64e", 0.4);
  puddle(L, 200, 36, 46, 14, "#ffdc92", 0.6);
  return crop(paintLayer(L, scale, { edge: 0.62, loose: 0.7 }), scale, 0, 0, 260, 80);
}

/** A slip of dyed paper pasted to the edge of a page, pointing right. */
export function paintTab(scale) {
  const L = layer(scale, 27);
  const { C } = L;
  const slip = [[-8, 11], [150, 8], [168, 14], [174, 32], [168, 50], [151, 57], [-8, 54]];
  C.save();
  C.translate(3, 7);
  C.fillStyle = rgba("#07060d", 0.5);
  trace(C, slip);
  C.fill();
  C.restore();
  L.C.globalCompositeOperation = "source-over";
  const [x0, y0, x1, y1] = bounds(slip);
  C.fillStyle = CANDLE;
  trace(C, slip);
  C.fill();
  C.save();
  trace(C, slip);
  C.clip();
  for (const [x, y, c, a] of [[30, 20, "#f0b04a", 0.45], [120, 46, "#ffdf9c", 0.6], [160, 24, "#f3b856", 0.4]]) puddle(L, x, y, 44, 18, c, a);
  const g = C.createLinearGradient(x0, y0, x1 * 0.3, y1 * 0.2);
  g.addColorStop(0, "rgba(120,70,30,.45)");
  g.addColorStop(1, "rgba(120,70,30,0)");
  C.fillStyle = g;
  C.fillRect(x0, y0, x1, y1);
  C.restore();
  pen(L, slip, 1.8, { wob: 0.6 });
  pen(L, arc(4, 150, 14, -1), 0.8, { passes: 1, a: 0.35, gap: 0.2 });
  return crop(paintLayer(L, scale, { edge: 0.5, loose: 0.4 }), scale, 0, 0, 184, 70);
}
