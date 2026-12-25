// What stands around the 3D PS book: the library behind it, the candle and the quill, its leather, and the writing on
// loose pages. The book itself is built in lib/scene/book.

import { canvas, hatch, layer, pen, puddle, quad, TAU, trace, wash } from "../castle/tools.js";
import { paintLayer, pass } from "../castle/watercolour.js";
import { finish, inside, roomLayer, stroke } from "../rooms/turing/brush.js";
import { gears, paintGear, paintMachine } from "../rooms/turing/machine.js";
import { paintBack } from "../rooms/turing/shelves.js";
import { crop } from "./surfaces.js";

const ring = (x, y, rx, ry = rx, n = 40, from = 0, to = TAU) =>
  Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(from + ((to - from) * i) / n) * rx, y + Math.sin(from + ((to - from) * i) / n) * ry]);

// ---- the library, out of focus -------------------------------------------------------------

/** The part of the library behind the desk, from the window to the gears. */
const ROOM = [872, 30, 1000, 640];

export function paintRoom(scale) {
  const machine = roomLayer(1.3, 1936);
  paintMachine(machine);
  const wheels = roomLayer(1.3, 77);
  for (const g of gears) paintGear(wheels, g);
  const sharp = canvas(ROOM[2] * scale, ROOM[3] * scale);
  const s = sharp.getContext("2d");
  for (const L of [paintBack(1.3), machine, wheels]) s.drawImage(finish(L, scale, { edge: 1.1, loose: 0.6 }, { view: ROOM }), 0, 0);
  const out = canvas(sharp.width, sharp.height);
  const c = out.getContext("2d");
  c.filter = `blur(${2.2 * scale}px)`;
  // a little larger than the sheet, so the blur has something to take from at the edges
  c.drawImage(sharp, -8 * scale, -8 * scale, sharp.width + 16 * scale, sharp.height + 16 * scale);
  return out;
}

// ---- standing on the desk ------------------------------------------------------------------

/** Where each thing is on the sheet: x, y, width, height. lib/scene/book/model.ts has the same numbers. */
export const PROPS = { w: 640, h: 700, candle: [0, 0, 240, 700], flame: [250, 10, 80, 130], quill: [340, 0, 300, 700] };

function paintCandle(L) {
  const { C, R } = L;
  const x = 120;
  const foot = 650;
  const top = 92;
  const w = 33;
  // the dish and the ring to carry it by
  for (const [rx, ry, width] of [[22, 15, 9]]) {
    stroke(L, ring(x + 92, foot - 10, rx, ry), "#6f5a42", width);
    for (const e of [-4.5, 4.5]) pen(L, ring(x + 92, foot - 10, rx + e, ry + e), 1.8, { passes: 1, wob: 0.5 });
  }
  const under = [...ring(x, foot, 92, 27, 30, 0, Math.PI), [x - 92, foot - 12], [x + 92, foot - 12]];
  wash(L, under, "#54463c", { lit: 0.15, dark: 0.35, blots: 5, warm: 0.7 });
  hatch(L, under, 0.35, 5, 0.6, 0.4);
  pen(L, ring(x, foot, 92, 27, 30, 0, Math.PI), 2.6);
  const dish = ring(x, foot - 12, 94, 26);
  wash(L, dish, "#a3855a", { lit: 0.2, dark: 0.3, blots: 9, warm: 0.8 });
  puddle(L, x + 26, foot - 6, 56, 12, "#2b1f22", 0.6);
  pen(L, dish, 2.4);
  pen(L, ring(x, foot - 11, 78, 19), 1.2, { passes: 1, a: 0.8 });
  // wax that ran down and set in the dish
  const pool = ring(x - 2, foot - 13, 52, 13);
  wash(L, pool, "#b89467", { lit: 0.1, dark: 0.2, blots: 3, warm: 1 });
  pen(L, pool, 1.5, { passes: 1 });

  const body = [[x - w - 4, foot - 14], [x - w, top + 60], ...quad([x - w, top + 12], [x - w * 0.6, top - 10], [x - 4, top + 6], 6), ...quad([x - 4, top + 6], [x + w * 0.5, top - 6], [x + w, top + 18], 6), [x + w + 4, foot - 14], ...quad([x + w + 4, foot - 14], [x, foot + 6], [x - w - 4, foot - 14], 8)];
  inside(L, body, () => {
    // wax lets the light through near the flame
    const g = C.createLinearGradient(0, top, 0, foot);
    for (const [at, col] of [[0, "#fbdc9c"], [0.12, "#e9b872"], [0.34, "#c0935f"], [0.7, "#94755a"], [1, "#735d50"]]) g.addColorStop(at, col);
    C.fillStyle = g;
    C.fillRect(x - 60, top - 20, 120, foot - top + 40);
    for (let i = 0; i < 16; i++) puddle(L, x + R.r(-28, 28), R.r(top + 50, foot), R.r(8, 18), R.r(16, 48), R.pick(["#5a3f3a", "#e0b888", "#6a4a48"]), R.r(0.1, 0.24), 6);
    const side = C.createLinearGradient(x - w, 0, x + w, 0);
    side.addColorStop(0, "rgba(38,20,26,.34)");
    side.addColorStop(0.3, "rgba(38,20,26,0)");
    side.addColorStop(0.62, "rgba(38,20,26,.06)");
    side.addColorStop(1, "rgba(38,20,26,.55)");
    C.fillStyle = side;
    C.fillRect(x - 60, top + 26, 120, foot - top);
  });
  hatch(L, body.map(([px, py]) => [px, Math.max(py, top + 90)]), 0.74, 7, 0.45, 0.5);
  pen(L, body, 2.4, { wob: 0.8 });
  for (const [dx, a, b, t] of [[-w + 2, 12, 190, 8], [w - 7, 20, 116, 8], [-8, 10, 74, 7], [8, 8, 150, 6], [-20, 40, 262, 6]]) {
    const p = [[x + dx - t * 0.7, top + a], ...quad([x + dx - t * 0.7, top + b * 0.7], [x + dx - t * 1.2, top + b + t], [x + dx, top + b + t * 1.6], 6), ...quad([x + dx, top + b + t * 1.6], [x + dx + t * 1.2, top + b + t], [x + dx + t * 0.7, top + b * 0.7], 6), [x + dx + t * 0.7, top + a]];
    wash(L, p, dx > 20 ? "#ab8157" : "#deb277", { lit: 0.1, dark: 0.25, blots: 2, warm: 1 });
    pen(L, p, 1.5, { passes: 1, wob: 0.4 });
  }
  pen(L, [[x, top + 6], [x + 1, top - 8], [x + 4, top - 22]], 3.4, { passes: 2, wob: 0.2, gap: 0 });
}

/** Orange at its rim, pale inside, cooler round the wick. Its foot is at the bottom of its box. */
function paintFlame(L) {
  const { C } = L;
  const x = 290;
  const y = 128;
  const drop = (w, tall, up) => [...quad([x, y - up], [x - w * 1.7, y - up - tall * 0.3], [x + 2, y - up - tall], 20), ...quad([x + 2, y - up - tall], [x + w * 1.6, y - up - tall * 0.24], [x, y - up], 20)];
  for (const [w, tall, up, col] of [[23, 106, 0, "#cf7a30"], [21, 100, 1, "#dc8a36"], [19, 93, 2, "#eba247"], [16, 82, 3, "#f8bd5b"], [13, 72, 4, "#ffce6b"], [10, 58, 6, "#ffe09a"], [7, 44, 8, "#fff0c4"]]) {
    C.fillStyle = col;
    trace(C, drop(w, tall, up));
    C.fill();
  }
  puddle(L, x, y - 8, 7, 11, "#6b5060", 0.5, 6);
  pen(L, drop(23, 106, 0), 1.2, { passes: 1, a: 0.5, wob: 0.6, gap: 0.1 });
}

function paintQuill(L) {
  const { C, R } = L;
  const ox = 340;
  // the feather stands in the pot and leans to the left
  const shaft = quad([ox + 172, 560], [ox + 150, 300], [ox + 60, 24], 70);
  const at = (t) => shaft[Math.max(0, Math.min(70, Math.round(t * 70)))];
  const side = (sign, k) => {
    const pts = [];
    for (let i = 22; i <= 70; i++) {
      const t = i / 70;
      const [px, py] = at(t);
      const [qx, qy] = at(t + 0.03);
      const [bx, by] = at(t - 0.03);
      const d = Math.hypot(qx - bx, qy - by) || 1;
      const full = 46 * Math.sin(Math.min(1, (t - 0.3) / 0.7) * Math.PI) ** 0.6;
      const w = (Number.isFinite(full) ? full : 0) * k + (i % 13 === 7 && i < 64 ? -11 : R.r(-1.2, 1.2));
      pts.push([px + (-(qy - by) / d) * w * sign, py + ((qx - bx) / d) * w * sign - Math.max(0, w) * 0.5]);
    }
    return pts;
  };
  for (const [sign, k, col] of [[-1, 1, "#7d8596"], [1, 0.72, "#5c6379"]]) {
    const out = side(sign, k);
    const vane = [...shaft.slice(22), ...out.slice().reverse()];
    wash(L, vane, col, { blots: 14, warm: 0.4, lit: 0.3, dark: 0.45, size: 0.5 });
    pen(L, out, 2);
    for (let i = 0; i < out.length - 4; i += 1) pen(L, [shaft[22 + i], [(shaft[22 + i][0] + out[i][0]) / 2, (shaft[22 + i][1] + out[i][1]) / 2 - 5], out[Math.min(out.length - 1, i + 1)]], 0.9, { passes: 1, a: R.r(0.25, 0.7), wob: 0.5, gap: 0.1 });
  }
  stroke(L, shaft, "#c9b48e", 5);
  pen(L, shaft.map(([x, y]) => [x - 3, y]), 1.5, { passes: 1, wob: 0.4 });
  pen(L, shaft.map(([x, y]) => [x + 3, y]), 1.7, { passes: 1, wob: 0.4 });

  // a squat pot of blue glaze
  const x = ox + 176;
  const foot = 664;
  const pot = [...quad([x - 24, 566], [x - 28, 584], [x - 62, 602], 8), ...quad([x - 62, 602], [x - 78, 640], [x - 54, foot], 8), ...quad([x - 54, foot], [x, foot + 14], [x + 54, foot], 8), ...quad([x + 54, foot], [x + 78, 640], [x + 62, 602], 8), ...quad([x + 62, 602], [x + 28, 584], [x + 24, 566], 8)];
  wash(L, pot, "#40587f", { blots: 16, warm: 0.12, lit: 0.12, dark: 0.35, size: 0.6 });
  // the candle is to the right
  const shine = C.createRadialGradient(x + 44, 622, 0, x + 44, 622, 44);
  shine.addColorStop(0, "rgba(214,176,136,.55)");
  shine.addColorStop(1, "rgba(214,176,136,0)");
  C.save();
  trace(C, pot);
  C.clip();
  C.fillStyle = shine;
  C.fillRect(x - 90, 560, 180, 130);
  const shade = C.createLinearGradient(x - 78, 0, x + 10, 0);
  shade.addColorStop(0, "rgba(14,16,34,.7)");
  shade.addColorStop(1, "rgba(14,16,34,0)");
  C.fillStyle = shade;
  C.fillRect(x - 90, 560, 180, 130);
  C.restore();
  hatch(L, pot, 0.06, 6, 0.3, 0.6);
  pen(L, pot, 2.4);
  const neck = ring(x, 566, 29, 9);
  wash(L, neck, "#4d6890", { blots: 2, lit: 0.1, dark: 0.3 });
  pen(L, neck, 2);
  const hole = ring(x, 566, 20, 5.5);
  C.fillStyle = "#0d0c16";
  trace(C, hole);
  C.fill();
  stroke(L, shaft.slice(0, 3).map(([px, py]) => [px, Math.min(py, 566)]), "#b7a27e", 5);
  pen(L, hole, 1.3, { passes: 1 });
}

export function paintProps(scale) {
  const L = layer(scale, 41);
  paintCandle(L);
  paintFlame(L);
  paintQuill(L);
  return crop(paintLayer(L, scale, { edge: 1.1, loose: 0.4 }), scale, 0, 0, PROPS.w, PROPS.h);
}

// ---- leather that repeats --------------------------------------------------------------------

export const HIDE = 320;
const LEATHER = `
float hide(vec2 p){ return (fbm(p*.018+8.)-.5)*1.5 + (fbm(p*.09+3.)-.5)*.9; }
void main(){
  vec2 p=P, t=vec2(${HIDE}.), k=smoothstep(.7,1.,p/t);
  #define TILED(f) mix(mix(f(p), f(p-vec2(t.x,0.)), k.x), mix(f(p-vec2(0.,t.y)), f(p-t), k.x), k.y)
  float d=TILED(hide), g=grain(p);
  // creases: thin dark lines between small islands of skin
  vec2 q=p*.11; float crease=1.-smoothstep(.0,.09,abs(noise(q+noise(q*2.)*.8)-.5)); crease*=1.-max(k.x,k.y);
  vec3 c=pigment(vec3(.46,.215,.205), 1.+d+crease*.35+(.5-g)*.5);
  c=mix(c, vec3(.66,.42,.33), smoothstep(.55,1.05,-d+g*.5)*.4);
  o=vec4(c,1.);
}`;
export const paintLeather = (scale) => crop(pass(LEATHER, scale, {}), scale, 0, 0, HIDE, HIDE);

// ---- what is on the loose pages: strokes that are nearly writing ------------------------------

/** Four pages, two by two. Only the ink: dark on clear. */
export const SCRIPT = { w: 512, h: 632 };

export function paintScript(scale) {
  const { w, h } = SCRIPT;
  const L = layer(scale, 63, [w * 2, h * 2]);
  const { R } = L;
  const line = (x0, x1, y, size = 2.4, a = 0.9) => {
    let x = x0;
    while (x < x1 - 6) {
      const e = Math.min(x1, x + R.r(14, 52));
      const p = [];
      for (let u = x; u <= e; u += 3) p.push([u, y + Math.sin(u * 0.9 + y) * 2.6 + R.r(-1.6, 1.6)]);
      if (p.length > 1) pen(L, p, size * R.r(0.8, 1.2), { passes: 1, a, wob: 0.3, gap: 0.02 });
      x = e + R.r(8, 13);
    }
  };
  const wheel = (x, y, r, teeth) => {
    pen(L, ring(x, y, r), 2.2);
    pen(L, ring(x, y, r * 0.78), 1.4, { passes: 1 });
    pen(L, ring(x, y, r * 0.2, r * 0.2, 14), 1.8, { passes: 1 });
    for (let i = 0; i < teeth; i++) {
      const a = (i / teeth) * TAU;
      const p = (q) => [x + Math.cos(a) * q, y + Math.sin(a) * q];
      pen(L, [p(r), p(r * 1.14)], 3, { passes: 1, wob: 0.3, gap: 0 });
      if (i % 4 === 0) pen(L, [p(r * 0.2), p(r * 0.78)], 1.6, { passes: 1, wob: 0.5 });
    }
  };
  // a page of writing with a large first letter
  line(150, 372, 62, 3.4);
  pen(L, [[60, 108], [132, 108], [132, 180], [60, 180], [60, 108]], 2.2);
  pen(L, [...quad([72, 170], [100, 150], [98, 118])], 2.4);
  for (const t of [0.3, 0.5, 0.7]) pen(L, quad([78 + t * 20, 168 - t * 50], [104, 150 - t * 40], [118, 156 - t * 44], 6), 2, { passes: 1 });
  for (let i = 0; i < 17; i++) line(i < 3 ? 148 : 60, i === 16 ? 260 : 452, 116 + i * 28);
  // wheels that mesh
  wheel(w + 262, 220, 118, 26);
  wheel(w + 140, 398, 66, 16);
  wheel(w + 356, 398, 76, 18);
  line(w + 140, w + 390, 58, 3.2);
  for (let i = 0; i < 3; i++) line(w + 70, w + (i === 2 ? 300 : 450), 520 + i * 28);
  // the night sky, with its lines
  const [cx, cy] = [256, h + 250];
  for (const r of [190, 142, 92, 40]) pen(L, ring(cx, cy, r), r > 180 ? 2.4 : 1.3, { passes: r > 180 ? 2 : 1 });
  for (let i = 0; i < 12; i++) pen(L, [[cx + Math.cos((i / 12) * TAU) * 40, cy + Math.sin((i / 12) * TAU) * 40], [cx + Math.cos((i / 12) * TAU) * 190, cy + Math.sin((i / 12) * TAU) * 190]], 1, { passes: 1, a: 0.7 });
  const stars = [[-120, -96], [-74, -120], [-34, -78], [18, -98], [62, -60], [120, -84], [-140, 20], [-92, 58], [-60, 112], [-8, 134], [70, 96], [128, 48], [104, 128]].map(([x, y]) => [cx + x, cy + y]);
  for (const [x, y] of stars) for (const b of [0, 1.05, 2.1]) pen(L, [[x - Math.cos(b) * 6, y - Math.sin(b) * 6], [x + Math.cos(b) * 6, y + Math.sin(b) * 6]], 1.8, { passes: 1, wob: 0.2, gap: 0 });
  for (const line of [[0, 1, 2, 3, 4, 5], [6, 7, 8, 9], [10, 11], [10, 12]]) pen(L, line.map((i) => stars[i]), 1.1, { passes: 1, a: 0.8, wob: 0.5 });
  for (let i = 0; i < 4; i++) line(70, i === 3 ? 280 : 446, h + 490 + i * 28);
  // writing in two columns
  line(w + 120, w + 400, h + 60, 3.2);
  for (let i = 0; i < 16; i++) {
    line(w + 56, w + 236, h + 112 + i * 29);
    if (i < 10) line(w + 276, w + 456, h + 112 + i * 29);
  }
  pen(L, [[w + 280, h + 412], [w + 452, h + 412], [w + 452, h + 560], [w + 280, h + 560], [w + 280, h + 412]], 2);
  pen(L, quad([w + 290, h + 550], [w + 350, h + 380], [w + 444, h + 470]), 2);
  const out = canvas(w * 2 * scale, h * 2 * scale);
  const g = out.getContext("2d");
  // `ink` is white on black. Turn it into its own transparency.
  g.drawImage(L.ink, 0, 0);
  const image = g.getImageData(0, 0, out.width, out.height);
  for (let i = 0; i < image.data.length; i += 4) {
    image.data[i + 3] = image.data[i];
    image.data.set([52, 30, 28], i);
  }
  g.putImageData(image, 0, 0);
  return out;
}
