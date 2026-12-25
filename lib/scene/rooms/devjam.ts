// The workshop: a half-built flying machine whose wings beat slowly, and coloured smoke from the brazier.
// The numbers come from art/rooms/devjam/export.html. Preview: /rooms/devjam/ on the art server.

import type { Box, Part, Room } from "./types";

const FIRE = [955, 724] as const;
const GREEN: Box = [0, 0.68288, 0.12626, 0.31712];
const TEAL: Box = [0.133, 0.68288, 0.12626, 0.31712];
const VIOLET: Box = [0.26599, 0.68288, 0.12626, 0.31712];
const MAUVE: Box = [0.39899, 0.68288, 0.12626, 0.31712];

const SIZE = 230; // of a puff, halfway up
const puff = (cut: Box): Part => ({
  layer: "mid",
  at: [FIRE[0] - SIZE / 2, FIRE[1] - SIZE / 2, SIZE, SIZE],
  cut,
  pivot: FIRE,
});

const EACH = 6; // puffs of each colour
const PUFFS = EACH * 2;
const LIFE = 21; // seconds from the coals to nothing
const CLIMB = 590;

export const devjam: Room = {
  parts: [
    // the violet half first, so the fresh green smoke lies over it
    puff(VIOLET), puff(MAUVE), puff(VIOLET), puff(MAUVE), puff(VIOLET), puff(MAUVE),
    puff(GREEN), puff(TEAL), puff(GREEN), puff(TEAL), puff(GREEN), puff(TEAL),
    { layer: "mid", at: [864, 247, 475, 266], cut: [0, 0, 0.42003, 0.58985], pivot: [1317, 391] },
    { layer: "mid", at: [1272, 219, 649, 300], cut: [0.42677, 0, 0.57323, 0.66596], pivot: [1343, 390] },
  ],

  move(t, poses) {
    for (let i = 0; i < PUFFS; i++) {
      const pose = poses[i];
      const violet = i < EACH;
      // both colours share one path: green for the first half of the climb, violet for the second
      const age = (t / LIFE + (i % EACH) / EACH + (violet ? 0.5 / EACH : 0)) % 1;
      const change = Math.min(1, Math.max(0, (age - 0.25) / 0.25));
      const fade = Math.min(1, age / 0.05) * Math.min(1, (1 - age) / 0.5);
      const size = 0.42 + age * 0.93;
      pose.x = Math.sin(age * 9) * 26 * Math.sqrt(age) - age * age * 60;
      pose.y = -CLIMB * age;
      pose.turn = (i % 2 ? 1 : -1) * (0.2 + age * 0.5);
      pose.wide = size;
      pose.tall = size * (1.75 - age * 0.6);
      pose.alpha = 0.9 * fade * (violet ? change : 1 - change);
    }
    // One beat takes about six seconds. The far wing follows a moment later, as if the cord had some give.
    const beat = Math.sin(t * 1.05);
    const late = Math.sin(t * 1.05 - 0.25);
    const far = poses[PUFFS];
    far.turn = late * 0.1;
    far.wide = 1 - 0.05 * (1 + late);
    far.tall = 1 + 0.07 * late;
    const near = poses[PUFFS + 1];
    near.turn = -beat * 0.1;
    near.wide = 0.915 - 0.02 * beat; // never past the edge of the phone's square
    near.tall = 1 + 0.07 * beat;
  },
};
