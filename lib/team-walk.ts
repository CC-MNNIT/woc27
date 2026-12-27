// What happens on the team's wall while a laptop scrolls: the lamplighter comes down the stair with his flame, the wall lights up behind
// him, he waits by the stair, the view follows him to the door, he pushes it open and goes out, and we go after him into the night,
// out of which the sponsors' street comes. Pure numbers: components/TeamWalk.tsx puts them on the page.
// Times are hundredths of the window's height, counted from when the wall fills the window. Lengths are units of the wall, lib/team-wall.ts.

import { AWAY, SHEET, TOWARDS } from "./climb.ts";
import { FALL, FLOOR, FOOT } from "./team-wall.ts";

/** How long the wall stays in the window. The same as --stay in styles/people.css */
export const STAY = 240;
/** For so long the street already stands still under the wall, which is --over there. In that time the wall goes. */
export const OVER = 12;
/** The whole team is lit and nothing moves. Links and the Tab key arrive here. */
export const STILL = [86, 112] as const;

const WALK = [-10, 84] as const;
const VIEW = [112, 156] as const;
const GOES = [118, 154] as const;
const ZOOM = [186, STAY] as const;
const NIGHT = [214, STAY - OVER] as const;
const LEAVING: Leaving = { push: [154, 161], door: [158, 184], out: [174, 222], lamp: [197, 202], spill: [198, 208], windows: { from: 202, every: 3, takes: 3 } };
const WINDOWS = 5;

/** His picture, painted in art/village/lamplighter.js: rows of eight poses, first down the stair, then straightening up, then walking,
 *  and last up the stair again. */
export const POSES = { across: 8, down: 16, land: 4, walk: 12, up: 16 };
export const POSE_ROWS = 6;
const UP = POSES.down + POSES.land + POSES.walk;
/** `size` is units of the wall for one of his own, `reach` how far his flame is in front of him. */
export const MAN = { size: 0.95, reach: 116 };

const TREAD = 64;
const FIRST = 27; // where on a step his foot stands
const STRIDE = 108 * MAN.size; // on the floor
const LANDS = FOOT + FIRST; // his first foothold on the floor
const RISES = 34; // straightening up takes as long as walking this far
const STOPS = LANDS + 2.5 * STRIDE; // his feet are together again here
const PUSHES = 1362; // where he stands to push the door. Its middle is at --lit in styles/people.css
const THROUGH = 28; // so much further he goes through it
const HORIZON = 746; // where the street ends
const FAR = 0.36; // how large he still is when we lose him
const [LOW, HIGH] = [47, 68]; // his hip above his footholds, in his own units: on the stair, and upright

const part = (at: number, [from, to]: readonly [number, number]) => Math.min(1, Math.max(0, (at - from) / (to - from)));
const ease = (k: number) => k * k * (3 - 2 * k);
const phase = (x: number, stride: number) => (((0.25 + (x - LANDS) / stride) % 1) + 1) % 1;

/** Where he is after `way`, counted along the whole path. */
function manAt(way: number, start: number, stops: number, back: boolean): Man {
  const down = LANDS - start;
  const looks = { size: 1, climber: false, side: back ? -1 : 1, turns: true } as const;
  // On the way back his other foot is in the air, so that the one on the ground stays where it is.
  const pose = (x: number, stride: number, count: number) => Math.min(count - 1, Math.floor((back ? (1.5 - phase(x, stride)) % 1 : phase(x, stride)) * count));
  if (way < down) {
    const x = start + way;
    return { x, y: FLOOR - (LANDS - x) * FALL, pose: (back ? UP : 0) + pose(x, TREAD * 2, POSES.down), low: (HIGH - LOW) * MAN.size, ...looks };
  }
  if (way < down + RISES) {
    const k = Math.min(POSES.land - 1, Math.floor(((way - down) / RISES) * POSES.land));
    return { x: LANDS, y: FLOOR, pose: POSES.down + k, low: (HIGH - LOW) * (1 - (k + 1) / POSES.land) * MAN.size, ...looks };
  }
  const x = LANDS + way - down - RISES;
  if (x >= stops - 0.01) return { x: stops, y: FLOOR, pose: POSES.down + POSES.land - 1, low: 0, ...looks };
  return { x, y: FLOOR, pose: POSES.down + POSES.land + pose(x, STRIDE, POSES.walk), low: 0, ...looks };
}

type Man = {
  x: number;
  y: number;
  pose: number;
  /** How far his picture has to sink, because on the stair his knees are bent */
  low: number;
  /** 1 on the wall, less out in the street */
  size: number;
  /** The pose is one of SHEET in lib/climb.ts, not of POSES. */
  climber: boolean;
  /** -1 if he looks to the left */
  side: 1 | -1;
  /** He looks the way he goes. If not, the pose is the same on the way back, or he comes towards us. */
  turns: boolean;
};

type Span = readonly [number, number];
type Leaving = { push: Span; door: Span; out: Span; lamp: Span; spill: Span; windows: { from: number; every: number; takes: number } };

/** He stands at the door at `x`, pushes it open and goes out. Null before that. */
function manLeaves(at: number, { push, out }: Leaving, x: number, back: boolean): Man | null {
  const looks = { climber: true, side: 1, turns: false } as const;
  const gone = part(at, out);
  if (gone > 0) {
    const size = 1 + (FAR - 1) * gone;
    const walked = Math.floor(gone * 4 * SHEET.away) % SHEET.away;
    const pose = back ? TOWARDS + SHEET.towards - 1 - walked : AWAY + walked;
    return { x: x + THROUGH * Math.min(1, gone * 4), y: HORIZON + (FLOOR - HORIZON) * size, pose, low: 0, size, ...looks };
  }
  if (at < push[0]) return null;
  const pose = SHEET.up + SHEET.raise + Math.min(SHEET.push - 1, Math.floor(part(at, push) * SHEET.push));
  return { x, y: FLOOR, pose, low: 0, size: 1, ...looks };
}

/** What he sets going: the door, the lamp in the street, and the windows after it. */
const street = (at: number, { door, lamp, spill, windows }: Leaving) => ({
  /** The line of light around the shut door */
  gleam: 1 - part(at, [door[0], door[0] + 5]),
  door: ease(part(at, door)),
  lamp: part(at, lamp),
  spill: part(at, spill),
  windows: Array.from({ length: WINDOWS }, (_, k) => part(at, [windows.from + k * windows.every, windows.from + k * windows.every + windows.takes])),
});

/** From the foot of the stair to the door. */
function manGoes(at: number, back: boolean): Man {
  const walked = part(at, GOES);
  const strode = (0.75 + walked * 3) % 1;
  // Three strides, a little longer than those down the wall. He starts and ends with his feet together.
  const pose = walked === 0 ? POSES.down + POSES.land - 1 : POSES.down + POSES.land + Math.min(POSES.walk - 1, Math.floor((back ? (1.5 - strode) % 1 : strode) * POSES.walk));
  return { x: STOPS + walked * (PUSHES - STOPS), y: FLOOR, pose, low: 0, size: 1, climber: false, side: back ? -1 : 1, turns: true };
}

/** The whole scene at a time. `edge` is where the window's left edge lies on the wall. `back`: the page is scrolled back, and he goes
 *  the other way. */
export function walkAt(at: number, edge: number, back = false) {
  const start = edge - MAN.reach - 24;
  const walked = part(at, WALK);
  const man: Man = at > STILL[1] ? (manLeaves(at, LEAVING, PUSHES, back) ?? manGoes(at, back)) : manAt(walked * (STOPS + RISES - start), start, STOPS, back);
  // The light runs further and further ahead of him, until it has filled the wall.
  const lead = 60 + 900 * walked * walked;
  return {
    man,
    /** How far the dark has gone to the right. It goes down as much as the stair does. */
    dark: { x: Math.max(0, start + walked * (STOPS - start) + lead), opacity: 1 - ease(part(at, [58, STILL[0]])) },
    view: ease(part(at, VIEW)),
    /** How much larger everything is around the door, once we go out after him */
    zoom: 1 + 1.2 * part(at, ZOOM) ** 2,
    night: part(at, NIGHT),
    gone: part(at, [STAY - OVER, STAY]),
    ...street(at, LEAVING),
  };
}

// On a phone only the end of the stair is there, and the door, which goes up the window with the page. Times are hundredths of the way.
const PHONE: Leaving = { push: [42, 49], door: [46, 66], out: [60, 100], lamp: [78, 82], spill: [79, 88], windows: { from: 82, every: 3, takes: 3 } };
/** Down there the wall's own units start here: the foot of the stair and the floor lie elsewhere. The same as --foot and --floor. */
export const CORNER = [FOOT - 118, FLOOR - 600] as const;
const [ENTERS, STANDS] = [CORNER[0] - 130, CORNER[0] + 330];

/** The door at the end of the page's wall on a phone. */
export function doorAt(time: number, back = false) {
  const way = part(time, [0, PHONE.push[0]]) * (STANDS + RISES - ENTERS);
  return { man: manLeaves(time, PHONE, STANDS, back) ?? manAt(way, ENTERS, STANDS, back), ...street(time, PHONE) };
}
