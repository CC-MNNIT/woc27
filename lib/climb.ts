// The lamplighter on the stairs between the rooms: he comes up with his flame, stops to light the lamp, and climbs on.
// Pure numbers: components/ClimbMan.tsx puts them on the page, styles/walk.css moves the stairs themselves.
// Times are hundredths of the window's height since the climb began. Lengths are units of the pictures in art/climb, from the
// corner of the stairwell's own picture.

/** How long a climb takes. The same as --climb in styles/walk.css */
export const CLIMB = 145;

/** His picture, painted in art/village/lamplighter.js: rows of eight poses. He goes up a stair, lifts his pole, pushes a door, walks away. */
export const SHEET = { across: 8, up: 16, raise: 4, push: 4, away: 8 };

export type Stair = "stairwell" | "spiral";

/** When the flame catches, as a share of the climb, which is --lamp in styles/walk.css, and where it burns. */
export const LAMPS: Record<Stair, { at: number; flame: readonly [number, number] }> = {
  stairwell: { at: 0.44, flame: [357, 375] },
  spiral: { at: 0.43, flame: [188, 565] },
};

export type Climber = {
  /** Where he stands */
  x: number;
  y: number;
  /** How far his picture has to sink, because his knees are bent */
  low: number;
  size: number;
  /** -1 if he looks to the left */
  side: 1 | -1;
  pose: number;
  /** How much of him, from his soles up, is behind the step in front */
  hidden: number;
};

const LOW = 23; // in his own units
const AWAY = SHEET.up + SHEET.raise + SHEET.push;

const part = (at: number, from: number, to: number) => Math.min(1, Math.max(0, (at - from) / (to - from)));
const between = (a: number, b: number, k: number) => a + (b - a) * k;
/** Starts and stops gently, and keeps one pace in the middle. */
const walk = (k: number) => (k < 0.15 ? k * k / 0.3 : k > 0.85 ? 1 - ((1 - k) * (1 - k)) / 0.3 - 0.15 : k - 0.075) / 0.85;
/** `steps` counts the steps he has climbed. At every whole one a foot is right under him. */
const stepping = (steps: number) => Math.floor((((0.25 + steps / 2) % 1) + 1) % 1 * SHEET.up);

/** The pole goes up before the lamp catches and comes down after it. Null while he walks. */
function raising(share: number, lamp: number) {
  const up = Math.min(part(share, lamp - 0.035, lamp - 0.008), 1 - part(share, lamp + 0.015, lamp + 0.04));
  return up > 0 ? SHEET.up + Math.min(SHEET.raise - 1, Math.floor(up * SHEET.raise)) : null;
}

function onStairwell(share: number): Climber {
  const lamp = LAMPS.stairwell.at;
  const [RUN, RISE, STOP] = [78, 57, 222]; // the lamp is within reach on the third step
  const x = share < lamp ? between(-50, STOP, walk(part(share, 0.19, lamp - 0.035))) : between(STOP, 690, walk(part(share, lamp + 0.04, 0.8)));
  const steps = (x - STOP) / RUN;
  const size = 1.2;
  return { x, y: 706 - steps * RISE, low: LOW * size, size, side: 1, pose: raising(share, lamp) ?? stepping(steps), hidden: 0 };
}

function onSpiral(share: number): Climber {
  const lamp = LAMPS.spiral.at;
  // Round the column, in degrees: 0 is nearest to us, 90 at the left, 180 behind it.
  const turn = share < lamp ? between(-64, 0, walk(part(share, 0.24, lamp - 0.035))) : between(0, 172, walk(part(share, lamp + 0.04, 0.78)));
  const a = (turn * Math.PI) / 180;
  const size = 1.05 + 0.1 * Math.cos(a);
  const steps = turn / 24;
  const back = turn > 58 && turn < 122;
  return {
    x: 310 - 170 * Math.sin(a),
    y: 829 - (555 * turn) / 360 + 51 * Math.cos(a),
    low: back ? 0 : LOW * size,
    size,
    side: turn < 90 && !back ? -1 : 1,
    pose: raising(share, lamp) ?? (back ? AWAY + Math.floor((stepping(steps) * SHEET.away) / SHEET.up) : stepping(steps)),
    hidden: 46 * part(-turn, 0, 20),
  };
}

export function climberAt(stair: Stair, at: number): Climber {
  const share = part(at, 0, CLIMB);
  return stair === "stairwell" ? onStairwell(share) : onSpiral(share);
}
