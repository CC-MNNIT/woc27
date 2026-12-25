// When each spot of a map is inked, as a small picture: red for the country, green for the road, blue for the castle in ink.
// The numbers are where the pen is on the map, as `on` in map-layout.json, divided by FULL. lib/map/ink.ts reads them.

import { canvas } from "../castle/tools.js";
import { smooth } from "./ground.js";

const FULL = 1.2; // the same number is in lib/map/ink.ts
const CELL = 4; // map units

const clamp = (n) => Math.max(0, Math.min(1, n));
/** Straight lines between [from, to] pairs */
const ramp = (n, pairs) => {
  const i = pairs.findIndex(([from]) => n < from);
  if (i === 0) return pairs[0][1];
  if (i < 0) return pairs.at(-1)[1];
  const [[a, b], [c, d]] = [pairs[i - 1], pairs[i]];
  return b + ((d - b) * (n - a)) / (c - a);
};

/** Which cells have something drawn on them. Things that nearly touch count as one, so that they are inked together. */
function marks(land, w, h) {
  const small = canvas(w, h).getContext("2d", { willReadFrequently: true });
  small.drawImage(land, 0, 0, w, h);
  const { data } = small.getImageData(0, 0, w, h);
  const near = (x, y) => {
    for (let v = Math.max(0, y - 1); v <= Math.min(h - 1, y + 1); v++) for (let u = Math.max(0, x - 1); u <= Math.min(w - 1, x + 1); u++) if (data[(v * w + u) * 4 + 3] > 20) return true;
    return false;
  };
  return Array.from({ length: w * h }, (_, i) => near(i % w, Math.floor(i / w)));
}

const neighbours = (i, w, h) => [i % w ? i - 1 : -1, i % w < w - 1 ? i + 1 : -1, i - w, i + w < w * h ? i + w : -1].filter((n) => n >= 0);

/**
 * The country of the wide map. Every hill, wood and house is drawn whole when the pen comes by on the road, in the direction it
 * goes. The mountains, the stream and the lake are one drawing: from left to right, down the hill, and out from the shore.
 */
function wideLand(map, land, w, h, line) {
  const on = marks(land, w, h);
  const end = line.findIndex((p) => p[0] > 392 && p[1] > 1000);
  const road = line.slice(0, end).map((p, i) => [...p, i / (line.length - 1)]).filter((_, i) => i % 6 === 0);
  const water = (x, y) => {
    const peaks = ramp(x, [[740, 0.17], [1052, 0.23], [1430, 0.31]]);
    const stream = ramp(y, [[300, 0.23], [442, 0.27], [664, 0.48], [910, 0.66]]);
    const lake = Math.min(1, Math.hypot(x - 955, Math.max(0, y - 910)) / 820) * 0.15;
    return peaks + (stream - peaks) * ramp(y, [[290, 0], [390, 1]]) + lake * ramp(y, [[740, 0], [910, 1]]);
  };
  const when = new Float32Array(w * h).fill(-1);
  const group = new Uint8Array(w * h);
  for (let i = 0; i < on.length; i++) {
    if (!on[i] || group[i]) continue;
    const all = [i];
    group[i] = 1;
    for (let k = 0; k < all.length; k++) {
      for (const n of neighbours(all[k], w, h)) {
        if (!on[n] || group[n]) continue;
        group[n] = 1;
        all.push(n);
      }
    }
    const spots = all.map((n) => [((n % w) + 0.5) * CELL, (Math.floor(n / w) + 0.5) * CELL]);
    // Only the one with the lake is this wide.
    const wet = spots.reduce((m, p) => Math.max(m, p[0]), 0) - spots.reduce((m, p) => Math.min(m, p[0]), map.w) > 600;
    const [cx, cy] = [0, 1].map((k) => spots.reduce((sum, p) => sum + p[k], 0) / spots.length);
    const at = road.reduce((best, p) => (Math.hypot(p[0] - cx, p[1] - cy) < Math.hypot(best[0] - cx, best[1] - cy) ? p : best));
    all.forEach((n, k) => {
      const [x, y] = spots[k];
      when[n] = wet ? water(x, y) : at[3] + (((x - cx) * Math.cos(at[2]) + (y - cy) * Math.sin(at[2])) / line.length) * 0.9;
    });
  }
  // The paper in between belongs to whatever is nearest.
  let edge = [...when.keys()].filter((i) => when[i] >= 0);
  while (edge.length) {
    const next = [];
    for (const i of edge) {
      for (const n of neighbours(i, w, h)) {
        if (when[n] >= 0) continue;
        when[n] = when[i];
        next.push(n);
      }
    }
    edge = next;
  }
  // a little before the pen gets there
  return when.map((t) => t - 0.045);
}

export function paintOrder(map, land) {
  const [w, h] = [Math.round(map.w / CELL), Math.round(map.h / CELL)];
  const line = smooth(map.road);
  const tall = map.name === "tall";
  const country = tall ? null : wideLand(map, land, w, h, line);
  const some = line.map((p, i) => [p[0], p[1], i / (line.length - 1)]).filter((_, i) => i % 5 === 0);
  const castle = tall ? 0.8785 : 0.9929;
  const out = canvas(w, h);
  const c = out.getContext("2d");
  const picture = c.createImageData(w, h);
  for (let i = 0; i < w * h; i++) {
    const [x, y] = [((i % w) + 0.5) * CELL, (Math.floor(i / w) + 0.5) * CELL];
    // On the tall map the pen simply goes down the page, and the road comes in from the left.
    const land = tall ? y / map.h + 0.012 : country[i];
    let road = tall ? (y < 790 ? 0.172 + (Math.min(x, 340) / 340) * 0.0275 : y / map.h) : 0;
    if (!tall) {
      let best = 1e9;
      for (const p of some) {
        const far = (p[0] - x) ** 2 + (p[1] - y) ** 2;
        if (far < best) [best, road] = [far, p[2]];
      }
    }
    // the bridge from left to right, then the castle from the rock up
    const [left, right, foot, top] = tall ? [40, 255, 3760, 3120] : [330, 876, 1260, 660];
    const ink = x < right ? ramp(x, tall ? [[left, 0.8636], [right, 0.8793]] : [[left, 0.876], [right, 0.985]]) : castle - 0.02 + ramp(y, [[top, 0.06], [foot, 0]]);
    [land, road, ink].forEach((t, k) => (picture.data[i * 4 + k] = Math.round(clamp(t / FULL) * 255)));
    picture.data[i * 4 + 3] = 255;
  }
  c.putImageData(picture, 0, 0);
  return out;
}
