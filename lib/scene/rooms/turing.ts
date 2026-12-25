// The library: gears that turn, a flame, and candlelight that breathes over the book.
// The boxes come from the export: art/rooms/turing/export.js prints them.

import type { Box, Part, Room } from "./types";

/** The open book on the desk. Clicking it opens the problem statements. */
export const book: Box = [957, 621, 365, 220];

const cut = (x: number, y: number, width: number, height: number): Box => [x / 830, y / 466, width / 830, height / 466];

const parts: readonly Part[] = [
  // the wheels, smaller ones behind
  { layer: "mid", at: [1565, 238, 149, 149], cut: cut(6, 6, 179, 179), pivot: [1639.54, 312.3] },
  { layer: "mid", at: [1413, 334, 104, 104], cut: cut(191, 6, 125, 125), pivot: [1465.27, 385.31] },
  { layer: "mid", at: [1468, 358, 233, 233], cut: cut(322, 6, 280, 280), pivot: [1584, 474] },
  { layer: "mid", at: [1585, 551, 157, 157], cut: cut(608, 6, 188, 188), pivot: [1663.29, 629.78] },
  // the crank, on the axle of the last wheel
  { layer: "mid", at: [1643, 610, 124, 86], cut: cut(6, 292, 149, 103), pivot: [1663.29, 629.78] },
  // the flame, standing on its wick
  { layer: "mid", at: [1396, 601, 48, 66], cut: cut(161, 292, 58, 79), pivot: [1420, 655] },
  // its light on the book
  { layer: "mid", at: [800, 440, 860, 560], cut: cut(225, 292, 258, 168), pivot: [1230, 720], light: true },
];

/** Turns of each part above, in radians a second. The big wheel has 28 teeth and drives the others, so they turn the other way. */
const BIG = 0.16;
const TURNS = [(-BIG * 28) / 17, (-BIG * 28) / 11, BIG, (-BIG * 28) / 18, (-BIG * 28) / 18];
const FLAME = 5;
const LIGHT = 6;
const FULL_TURN = Math.PI * 2;

export const turing: Room = {
  parts,
  move(t, poses) {
    for (let i = 0; i < TURNS.length; i++) poses[i].turn = (t * TURNS[i]) % FULL_TURN;

    // Slow waves that never line up, so neither the flame nor its light repeats
    const draught = Math.sin(t * 0.7) * 0.6 + Math.sin(t * 1.9 + 1) * 0.4;
    const flame = poses[FLAME];
    flame.turn = draught * 0.05;
    flame.tall = 1 + Math.sin(t * 1.3 + 2) * 0.05 + Math.sin(t * 3.1) * 0.025;
    flame.wide = 1 - Math.sin(t * 1.3 + 2) * 0.03;
    poses[LIGHT].alpha = 0.78 + Math.sin(t * 0.9) * 0.16 + Math.sin(t * 2.3 + 1) * 0.05;
  },
};
