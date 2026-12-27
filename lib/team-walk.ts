// What happens on the team's wall while a laptop scrolls: the lamplighter comes down the stair with his flame, the wall lights up behind
// him, he waits by the door, the view follows him, and the door opens. Pure numbers: components/TeamWalk.tsx puts them on the page.
// Times are hundredths of the window's height, counted from when the wall fills the window. Lengths are units of the wall, lib/team-wall.ts.

import { FALL, FLOOR, FOOT } from "./team-wall.ts";

/** How long the wall stays in the window. The same as --stay in styles/people.css */
export const STAY = 214;
/** The whole team is lit and nothing moves. Links and the Tab key arrive here. */
export const STILL = [86, 112] as const;

const WALK = [-10, 84] as const;
const VIEW = [112, 164] as const;
const DOOR = [160, 192] as const;
const LAMP = [184, 192] as const;
const SPILL = [186, 200] as const;
const WINDOWS = { from: 191, every: 3.2, takes: 3, count: 5 };

/** His picture, painted in art/village/lamplighter.js: rows of eight poses, first down the stair, then straightening up, then walking. */
export const POSES = { across: 8, down: 16, land: 4, walk: 12 };
/** `size` is units of the wall for one of his own, `reach` how far his flame is in front of him. */
export const MAN = { size: 0.95, reach: 116 };

const TREAD = 64;
const FIRST = 27; // where on a step his foot stands
const STRIDE = 108 * MAN.size; // on the floor
const LANDS = FOOT + FIRST; // his first foothold on the floor
const RISES = 34; // straightening up takes as long as walking this far
const STOPS = LANDS + 2.5 * STRIDE; // his feet are together again here
const [LOW, HIGH] = [47, 68]; // his hip above his footholds, in his own units: on the stair, and upright

const part = (at: number, [from, to]: readonly [number, number]) => Math.min(1, Math.max(0, (at - from) / (to - from)));
const ease = (k: number) => k * k * (3 - 2 * k);
const phase = (x: number, stride: number) => (((0.25 + (x - LANDS) / stride) % 1) + 1) % 1;

/** Where he is after `way`, counted along the whole path. */
function manAt(way: number, start: number) {
  const down = LANDS - start;
  if (way < down) {
    const x = start + way;
    const pose = Math.min(POSES.down - 1, Math.floor(phase(x, TREAD * 2) * POSES.down));
    return { x, y: FLOOR - (LANDS - x) * FALL, pose, low: (HIGH - LOW) * MAN.size };
  }
  if (way < down + RISES) {
    const k = Math.min(POSES.land - 1, Math.floor(((way - down) / RISES) * POSES.land));
    return { x: LANDS, y: FLOOR, pose: POSES.down + k, low: (HIGH - LOW) * (1 - (k + 1) / POSES.land) * MAN.size };
  }
  const x = LANDS + way - down - RISES;
  if (x >= STOPS - 0.01) return { x: STOPS, y: FLOOR, pose: POSES.down + POSES.land - 1, low: 0 };
  const pose = POSES.down + POSES.land + Math.min(POSES.walk - 1, Math.floor(phase(x, STRIDE) * POSES.walk));
  return { x, y: FLOOR, pose, low: 0 };
}

/** The whole scene at a time. `edge` is where the window's left edge lies on the wall. */
export function walkAt(at: number, edge: number) {
  const start = edge - MAN.reach - 24;
  const walked = part(at, WALK);
  const man = manAt(walked * (STOPS + RISES - start), start);
  // The light runs further and further ahead of him, until it has filled the wall.
  const lead = 60 + 900 * walked * walked;
  return {
    /** `low` is how far his picture has to sink, because on the stair his knees are bent */
    man,
    /** How far the dark has gone to the right. It goes down as much as the stair does. */
    dark: { x: Math.max(0, start + walked * (STOPS - start) + lead), opacity: 1 - ease(part(at, [58, STILL[0]])) },
    view: ease(part(at, VIEW)),
    /** The line of light around the shut door */
    gleam: 1 - part(at, [DOOR[0], DOOR[0] + 5]),
    door: ease(part(at, DOOR)),
    lamp: part(at, LAMP),
    spill: part(at, SPILL),
    windows: Array.from({ length: WINDOWS.count }, (_, k) => part(at, [WINDOWS.from + k * WINDOWS.every, WINDOWS.from + k * WINDOWS.every + WINDOWS.takes])),
  };
}

const LAG = 0.12; // seconds the scene is behind the page
const FAR = 90; // further than this it doesn't glide

/** Glides after the page. The same on a 60 and a 120 Hz screen. */
export function follow(shown: number, goal: number, dt: number) {
  const left = goal - shown;
  if (Math.abs(left) < 0.01 || Math.abs(left) > FAR) return goal;
  return shown + left * (1 - Math.exp(-dt / LAG));
}
