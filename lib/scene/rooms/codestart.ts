// The duelling hall (CodeStart). Painted in art/rooms/codestart/, which also prints the table of parts.

import type { Part, Room } from "./types";

const STORM = 4; // the first parts: light in three windows, and where it lands on the stage
const CANDLES = 5; // then the light of each candle, then the candles themselves, in the same order

const parts: readonly Part[] = [
  // storm 1
  { layer: "back", at: [1462, 209, 283, 423], cut: [0.56842, 0.00644, 0.22368, 0.40902], pivot: [1462, 209], light: true },
  // storm 2
  { layer: "back", at: [1266, 296, 63, 272], cut: [0.86974, 0.00644, 0.05, 0.26409], pivot: [1266, 296], light: true },
  // storm 3
  { layer: "back", at: [989, 374, 109, 194], cut: [0.20789, 0.75201, 0.08684, 0.18841], pivot: [989, 374], light: true },
  // storm on the stage
  { layer: "mid", at: [834, 646, 910, 211], cut: [0.3, 0.75201, 0.47895, 0.13688], pivot: [834, 646], light: true },
  // light of far
  { layer: "mid", at: [820.6, 261.7, 226.1, 226.1], cut: [0.00526, 0.75201, 0.19737, 0.24155], pivot: [931.5, 258.5], light: true },
  // light of wall
  { layer: "mid", at: [1223.2, 237.3, 262.4, 262.4], cut: [0.00526, 0.75201, 0.19737, 0.24155], pivot: [1354.4, 213.3], light: true },
  // light of hoop
  { layer: "mid", at: [999.7, 136.8, 378.6, 378.6], cut: [0.00526, 0.75201, 0.19737, 0.24155], pivot: [1188.6, 181.1], light: true },
  // light of window
  { layer: "mid", at: [1472.7, 49.4, 424.5, 424.5], cut: [0.00526, 0.75201, 0.19737, 0.24155], pivot: [1673.3, 42.2], light: true },
  // light of near
  { layer: "mid", at: [710.4, -177.7, 664.1, 664.1], cut: [0.00526, 0.75201, 0.19737, 0.24155], pivot: [1055.9, -211], light: true },
  // far
  { layer: "mid", at: [912, 255, 38, 178], cut: [0.79737, 0.00644, 0.06711, 0.38647], pivot: [931.5, 258.5] },
  // wall
  { layer: "mid", at: [1337, 210, 41, 221], cut: [0.25658, 0.00644, 0.07237, 0.47987], pivot: [1354.4, 213.3] },
  // hoop
  { layer: "mid", at: [1127, 178, 129, 215], cut: [0.33421, 0.00644, 0.22895, 0.46699], pivot: [1188.6, 181.1] },
  // window
  { layer: "mid", at: [1651, 39, 56, 340], cut: [0.00526, 0.00644, 0.1, 0.73913], pivot: [1673.3, 42.2] },
  // near
  { layer: "mid", at: [1011, -26, 79, 338], cut: [0.11053, 0.00644, 0.14079, 0.7343], pivot: [1055.9, -211] },
];

/** How each candle drifts: [turn, stretch, seconds for one swing, where in the swing it starts]. */
const DRIFT = [
  [0.034, 0.03, 9.1, 0.4],
  [0.026, 0.026, 7.7, 2.9],
  [0.02, 0.028, 10.3, 4.4],
  [0.022, 0.022, 8.6, 1.7],
  [0.021, 0.019, 11.4, 5.5],
] as const;

/** When the storm reaches each window, in seconds. The stage follows the big window. */
const LATE = [0, 0.7, 1.5, 0.15] as const;

/** Now and then the clouds thin: rises and falls over about three seconds, at uneven moments. */
function swell(t: number) {
  const a = Math.max(0, Math.sin(t * 0.31 - 0.9)) ** 8;
  const b = Math.max(0, Math.sin(t * 0.19 + 3.6)) ** 14;
  return Math.min(1, a * (0.6 + 0.4 * Math.sin(t * 0.07)) + b * 0.8);
}

export const codestart: Room = {
  parts,
  move(t, poses) {
    for (let i = 0; i < STORM; i++) poses[i].alpha = 0.3 + 0.5 * swell(t - LATE[i]);
    for (let i = 0; i < CANDLES; i++) {
      const [turn, stretch, seconds, start] = DRIFT[i];
      const k = (t * Math.PI * 2) / seconds + start;
      const light = poses[STORM + i];
      const candle = poses[STORM + CANDLES + i];
      // it hangs from a thread, so it swings around the beam and rises and sinks as the thread winds
      light.turn = candle.turn = turn * (0.75 * Math.sin(k) + 0.25 * Math.sin(k * 0.43 + 1));
      light.tall = candle.tall = 1 + stretch * (0.7 * Math.sin(k * 0.61 + start) + 0.3 * Math.sin(k * 1.27));
      light.alpha = 0.9 + 0.07 * Math.sin(t * 1.3 + start * 3) + 0.03 * Math.sin(t * 3.1 + start);
    }
  },
};
