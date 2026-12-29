// What moves in the owlery, each on a sheet of its own: the heads of the owls, their ruffled bodies, the one that hops out of its hole,
// eyes, flames, smoke, clouds, a feather, wax, and the dark. Everything is painted where it stands in the room, in the light that falls
// there. components/owlery/places.ts has the same numbers for the page.

import { canvas, mix, pen, puddle, quad, rgba, trace, TAU, wash } from "../castle/tools.js";
import { paintLayer } from "../castle/watercolour.js";
import { finish, light, loop, sheet } from "../climb/tools.js";
import { inkEdge } from "./flight.js";
import { feather, owl } from "./owls.js";
import * as room from "./room.js";
import { opening } from "./space.js";
import * as tall from "./tall.js";

const WHERE = { wide: room, tall };

/** Paints `draw` in the room at `box`, in the light of layer `on`. */
function at(where, [x, y, w, h], scale, seed, on, draw) {
  const L = sheet(scale, seed, [x, y, Math.ceil(w), Math.ceil(h)]); // the watercolour wants whole units
  draw(L);
  const done = finish(L, scale);
  WHERE[where].LIT[on](done);
  return inkEdge(done.out);
}

/** Pictures of one size, side by side and one row below the other. */
function grid(rows, [w, h]) {
  const out = canvas(w * Math.max(...rows.map((row) => row.length)), h * rows.length);
  const c = out.getContext("2d");
  rows.forEach((row, j) => row.forEach((picture, i) => {
    const [pw, ph] = [Math.min(w, picture.width), Math.min(h, picture.height)];
    c.drawImage(picture, 0, 0, pw, ph, i * w, j * h, pw, ph);
  }));
  return out;
}

// ---- the owls --------------------------------------------------------------------------------------

/** A head, in units of its owl, from its feet: x, y, width, height. */
export const HEAD = [-44, -117, 88, 86];
/** Looking to the far left, left, ahead, right, far right; asleep; and with its head on one side. */
const HEADS = [
  { turn: -1, look: -0.9 },
  { turn: -0.5, look: -0.7 },
  { turn: 0, look: 0 },
  { turn: 0.5, look: 0.7 },
  { turn: 1, look: 0.9 },
  { eyes: "shut", low: 2 },
  { eyes: "wide", tilt: 0.34, look: 0.1, low: 1 },
];

/** A row for each owl, in the order of OWLS. */
export function paintHeads(where, scale) {
  const [x0, y0, w, h] = HEAD;
  const rows = WHERE[where].OWLS.map(({ kind, x, y, s, low, on }, i) =>
    HEADS.map((pose) => at(where, [x + x0 * s, y + y0 * s, w * s, h * s], scale / s, 1401 + i, on, (L) => owl(L, x, y, s, kind, { ...pose, low: low + (pose.low ?? 0), part: "head" }))),
  );
  return grid(rows, [Math.round(w * scale), Math.round(h * scale)]);
}

/** The ruffled bodies, side by side. */
export const PUFF = [-48, -84, 96, 110];
export function paintPuffs(where, scale) {
  const [x0, y0, w, h] = PUFF;
  const row = WHERE[where].OWLS.map(({ kind, x, y, s, on }, i) => at(where, [x + x0 * s, y + y0 * s, w * s, h * s], scale / s, 1431 + i, on, (L) => owl(L, x, y, s, kind, { part: "body", puff: 1 })));
  return grid([row], [Math.round(w * scale), Math.round(h * scale)]);
}

/** The owl that hops: sits, asleep, looks left, looks right, crouches, in the air, and lands. */
export const HOP = [-86, -128, 172, 156];
const HOPS = [
  {},
  { eyes: "shut", low: 5 },
  { turn: -0.8, look: -0.9 },
  { turn: 0.8, look: 0.9 },
  { eyes: "wide", low: 9, down: 0.9 },
  { eyes: "wide", spread: 1, down: 1.04 },
  { eyes: "wide", spread: 0.45, low: 5, down: 0.94 },
];
export function paintHop(where, scale) {
  const { kind, x, y, s, low, on } = WHERE[where].HOPPER;
  const [x0, y0, w, h] = HOP;
  const row = HOPS.map(({ down = 1, ...pose }) => at(where, [x + x0 * s, y + y0 * s, w * s, h * s], scale / s, 1451, on, (L) => {
    for (const c of [L.C, L.I]) {
      c.translate(x, y);
      c.scale(2 - down, down);
      c.translate(-x, -y);
    }
    owl(L, x, y, s, kind, { low, ...pose });
  }));
  return grid([row], [Math.round(w * scale), Math.round(h * scale)]);
}

/** Eyes that shine in the dark, of three owls. */
export const SHINE = [68, 40];
export function paintShine(scale) {
  const [w, h] = SHINE;
  const kinds = [["#f0a03c", 11.5, 17], ["#f6cf57", 12.5, 19], ["#d9c79a", 9, 15]];
  const one = ([col, r, apart]) => {
    const L = sheet(scale, 1471, [-w / 2, -h / 2, w, h]);
    const { C, I } = L;
    for (const d of [-1, 1]) {
      const x = (d * apart) / 1.1;
      const lid = -r * 0.52; // what the lid leaves
      for (const c of [C, I]) {
        c.save();
        trace(c, [...quad([x - r, lid - d * r * 0.16], [x, lid + r * 0.12], [x + r, lid + d * r * 0.16], 8), [x + r * 1.2, r * 1.4], [x - r * 1.2, r * 1.4]]);
        c.clip();
      }
      const round = (c, colour, y, a, b) => {
        c.fillStyle = colour;
        c.beginPath();
        c.ellipse(x, y, a, b, 0, 0, TAU);
        c.fill();
      };
      round(C, col, 0, r * 0.84, r * 0.86);
      round(C, mix(col, "#fff3c4", 0.6), r * 0.26, r * 0.6, r * 0.48);
      round(I, "#fff", 0, r * 0.46, r * 0.46);
      for (const [c, colour] of [[C, "#fffbe6"], [I, "#000"]]) {
        c.fillStyle = colour;
        c.beginPath();
        c.arc(x - r * 0.24, -r * 0.2, r * 0.17, 0, TAU);
        c.fill();
        c.restore();
      }
    }
    const done = finish(L, scale);
    // they light up a little of the dark around them
    done.c.globalCompositeOperation = "destination-over";
    for (const d of [-1, 1]) {
      const x = (d * apart) / 1.1;
      const g = done.c.createRadialGradient(x, 0, r * 0.5, x, 0, r * 1.7);
      g.addColorStop(0, rgba(col, 0.34));
      g.addColorStop(1, rgba(col, 0));
      done.c.fillStyle = g;
      done.c.fillRect(-w / 2, -h / 2, w, h);
    }
    return done.out;
  };
  return grid([kinds.map(one)], [Math.round(w * scale), Math.round(h * scale)]);
}

// ---- fire ------------------------------------------------------------------------------------------

/** Eight flames for the candle. (0, 0) is the end of the wick. */
export const FLAME = [-26, -62, 52, 70];
export function paintFlames(scale) {
  const [x, y, w, h] = FLAME;
  const row = [[0, 1], [0.22, 1.06], [0.42, 0.98], [0.2, 0.9], [-0.05, 1.02], [-0.3, 1.08], [-0.46, 0.94], [-0.2, 0.88]].map(([lean, high]) => {
    const L = sheet(scale, 1481, [x, y, w, h]);
    room.flame(L, 0, 0, lean, high);
    return finish(L, scale).out;
  });
  return grid([row], [Math.round(w * scale), Math.round(h * scale)]);
}

/** What the candle breathes out when it is put out. */
export const SMOKE = [-34, -190, 80, 196];
export function paintSmoke(scale) {
  const L = sheet(scale, 1487, SMOKE);
  const line = [...quad([0, 0], [-15, -36], [2, -72], 12), ...quad([2, -72], [22, -104], [4, -134], 12), ...quad([4, -134], [-10, -158], [12, -182], 12)];
  line.forEach(([x, y], k) => {
    const t = k / line.length;
    puddle(L, x, y, 3 + t * 11, 7 + t * 7, L.R.pick(["#aab0c4", "#8c93ad", "#c4c4cc"]), 0.34 * (1 - t * 0.8), 6);
  });
  for (const d of [-1.6, 1.4]) pen(L, line.slice(2, 28).map(([x, y], k) => [x + d * (1 + k * 0.16), y]), 0.9, { passes: 1, a: 0.3, gap: 0.2 });
  return finish(L, scale).out;
}

// ---- air -------------------------------------------------------------------------------------------

/** Two thin clouds that pass in front of the moon, one below the other. */
export const CLOUDS = [560, 220];
export function paintClouds(scale) {
  const [w, h] = CLOUDS;
  const L = sheet(scale, 1491, [0, 0, w, h]);
  const { R } = L;
  for (const [y, from, to, n, thick] of [[62, 70, 480, 44, 1], [166, 110, 430, 30, 0.8]]) for (let k = 0; k < n; k++) {
    const t = R();
    const high = Math.sin(t * Math.PI);
    puddle(L, from + (to - from) * t, y + R.r(-16, 14) * high * thick, R.r(34, 78) * (0.4 + high * 0.6), R.r(4, 11) * thick * (0.5 + high * 0.6), R.pick(["#56698f", "#8b93aa", "#46598a", "#a7adbd", "#6c7da0"]), R.r(0.2, 0.42), 7);
  }
  const done = paintLayer(L, scale, { edge: 1, loose: 1.6 }, { grain: 0.5 });
  return done;
}

export const FEATHER = [-44, -22, 88, 44];
export function paintFeather(scale) {
  const L = sheet(scale, 1501, FEATHER);
  feather(L, -34, 4, 68, -0.06, "#e6d6b4");
  const done = finish(L, scale);
  light(done, "#8d8a9c", [[0, -30, 120, "#ffd9a4", 0.5]]);
  return inkEdge(done.out);
}

/** The two halves of a broken seal, side by side. */
export const WAX = [40, 40];
export function paintWax(scale) {
  const [w, h] = WAX;
  const half = (d) => {
    const L = sheet(scale, 1511, [-w / 2, -h / 2, w, h]);
    const crack = [[1, -14], [-3, -7], [3, -2], [-2, 4], [2, 14]];
    const edge = Array.from({ length: 11 }, (_, k) => {
      const a = Math.PI / 2 - (d * Math.PI * k) / 10;
      return [Math.cos(a) * 13 * (0.94 + 0.1 * Math.sin(k * 2.2)), Math.sin(a) * 13];
    });
    const p = [...crack.slice().map(([x, y]) => [x + d * 1.4, y]), ...edge];
    wash(L, p, "#7a2f30", { blots: 1, lit: 0.5, dark: 0.4 });
    pen(L, loop(p), 1.4, { passes: 1, wob: 0.2 });
    pen(L, edge.map(([x, y]) => [x * 0.62, y * 0.62]), 0.9, { passes: 1, a: 0.6 });
    return finish(L, scale).out;
  };
  return grid([[half(-1), half(1)]], [Math.round(w * scale), Math.round(h * scale)]);
}

// ---- the dark --------------------------------------------------------------------------------------

const NIGHT = [9, 11, 27];
const ease = (t) => t * t * (3 - 2 * t);
const ramp = (a, b, v) => ease(Math.min(1, Math.max(0, (v - a) / (b - a))));

/**
 * The dark in the room when no flame burns, in three pieces: around the lantern, further away, and the rest. Over each other they make
 * the whole dark, so the page takes them away one after another and the light spreads. The moon still shines in.
 */
export const DARKS = {
  wide: { box: room.BOX, fire: [1590, 410], reach: [[250, 620], [760, 1330]], slope: [[938, 512], [1692, 512], [1742, 580], [1742, 1034], [930, 1034]], foot: [1100, 1190], S: room.S, arches: [room.A, room.B] },
  tall: { box: tall.TOP, fire: tall.FLAME, reach: [[150, 370], [430, 760]], slope: null, foot: [900, 1016], S: tall.S, arches: [tall.A] },
};
export function paintDark(where, piece, scale) {
  const { box, fire, reach, slope, foot, S, arches } = DARKS[where];
  const [bx, by, bw, bh] = box;
  // where the sky is seen, and where its light falls in
  const open = canvas(bw * scale, bh * scale);
  const o = open.getContext("2d", { willReadFrequently: true });
  o.scale(scale, scale);
  o.translate(-bx, -by);
  o.fillStyle = "#fff";
  for (const { x, foot: y, w, h } of arches) {
    trace(o, opening(S, x, y, w, h));
    o.fill();
  }
  if (slope) {
    o.globalCompositeOperation = "destination-out";
    trace(o, slope);
    o.fill();
  }
  const sky = o.getImageData(0, 0, open.width, open.height).data;
  const out = canvas(open.width, open.height);
  const c = out.getContext("2d");
  const all = c.createImageData(out.width, out.height);
  for (let j = 0; j < out.height; j++) for (let i = 0; i < out.width; i++) {
    const n = (j * out.width + i) * 4;
    const [x, y] = [bx + (i + 0.5) / scale, by + (j + 0.5) / scale];
    let left = 0.075; // what is still seen of the wall
    for (const { x: ax, foot: ay, w, h } of arches) left += 0.13 * Math.exp(-(((x - ax) / (w * 0.95)) ** 2) - ((y - ay + h * 0.25) / (h * 0.75)) ** 2);
    const seen = sky[n + 3] / 255;
    left += (0.9 - left) * seen;
    const far = Math.hypot(x - fire[0], (y - fire[1]) * 1.05);
    const first = 1 - ramp(...reach[0], far);
    const second = (1 - ramp(...reach[1], far)) * (1 - first);
    const share = [first, second, 1 - first - second][piece];
    const edge = (1 - ramp(...foot, y)) * ramp(by + 6, by + 50, y);
    const alpha = (1 - Math.pow(left, share)) * edge;
    all.data.set([...NIGHT, Math.round(alpha * 255)], n);
  }
  c.putImageData(all, 0, 0);
  return out;
}

/** The numbers that components/owlery/places.ts needs. */
export const places = () => JSON.stringify(Object.fromEntries(Object.entries(WHERE).map(([name, { OWLS, HOPPER, LURKERS }]) => [name, { OWLS: OWLS.map(({ id, kind, x, y, s, low, sits }) => ({ id, kind, x, y: +y.toFixed(1), s, low, sits })), HOPPER: { ...HOPPER, y: +HOPPER.y.toFixed(1) }, LURKERS: LURKERS.map((one) => one.map((v) => +v.toFixed(1))) }])), null, 1);
