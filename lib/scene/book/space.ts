// Where everything is in the 3D PS book, and how a page moves. Only numbers, so it can be tested without WebGL.
//
// One unit is one CSS pixel. x goes right and y goes up from the top left corner of the canvas, z comes towards the
// reader. The open pages lie at z = 0, square to the eye, so the page's own HTML text fits on them exactly. Real depth
// comes from the eye being off to one side of most things, like a camera with a shifted lens.

/** A box on the canvas, in CSS pixels, y down. */
export type Box = { left: number; top: number; width: number; height: number };

/**
 * The part of the page in front that matters for a move. A long page, or one that was scrolled, reaches far outside the
 * window, and moving all of it would only make it sweep past.
 */
export function inWindow(box: Box, tall: number): Box {
  const top = Math.max(box.top, -140);
  const bottom = Math.min(box.top + box.height, tall + 400);
  return { ...box, top, height: Math.max(bottom - top, tall / 2) };
}

/** From the eye to the open pages. */
export const EYE = 1900;
/** How much further away the eye starts when it comes from the library. */
export const FAR = 740;
/** How large the book is then, as a part of its full size */
export const START = EYE / (EYE + FAR);

/** Where the 3D book lies in the window, by its middle, when it is `near` times its full size. The same as --open, --above and --tall in styles/ps.css. */
export function openBook(width: number, height: number, rem: number, near: number) {
  const tall = Math.min(46 * rem, Math.max(36 * rem, height - 12.6 * rem));
  return { x: width / 2, y: 7.6 * rem + tall * (0.62 - 0.12 * near), width: Math.min(width - 11 * rem, 76 * rem) * near };
}

/** The desk is level, and the book leans towards the reader on a slope. This way is up in the room. */
export const UP = [0, 0.866, 0.5] as const;
/** Paintings stand a little straighter than that, or the candle would lean out of the picture. */
export const STAND = [0, 0.93, 0.1] as const;
/** From the foot of the slope, along the desk and away from the reader. */
export const AWAY = [0, 0.5, -0.866] as const;

/** Seconds */
export const TIMES = { lift: 0.8, drop: 0.55, near: 0.75, swirl: 1.6, away: 0.7 } as const;

export const clamp = (x: number, low = 0, high = 1) => Math.min(high, Math.max(low, x));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
export const step = (from: number, to: number, x: number) => {
  const t = clamp((x - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** The height of an open page: down into the fold, then nearly flat. `x` is the distance from the fold in pixels. */
export const swell = (x: number, half: number) => 9 * Math.sin(Math.PI * clamp(x / half)) - 46 * Math.exp(-x / 19);

export type Eye = { x: number; y: number; back: number };

/** The point at depth `z` that is seen at (left, top) on the canvas. Writes into `out`. */
export function behind(eye: Eye, left: number, top: number, z: number, out: Float32Array) {
  const k = (EYE - z) / EYE;
  out[0] = eye.x + (left - eye.x) * k;
  out[1] = eye.y + (-top - eye.y) * k;
  out[2] = z;
}

/** How a loose page lies in the air */
export type Pose = {
  at: Float32Array;
  /** Width and height */
  size: Float32Array;
  /** Turns around x, y and z, in radians */
  turn: Float32Array;
  curl: number;
};

export const createPose = (): Pose => ({ at: new Float32Array(3), size: new Float32Array(2), turn: new Float32Array(3), curl: 0 });

/**
 * A page on its way from the right half of the book (t = 0) to the front (t = 1), where it fills `front` exactly.
 * It keeps its real width all the way: it only looks larger because it comes closer.
 */
export function liftPose(t: number, book: Box, front: Box, eye: Eye, pose: Pose) {
  const half = book.width / 2;
  const near = EYE * (1 - half / front.width);
  const tall = (front.height * half) / front.width;
  const go = smooth(t);

  // First it opens like a page being turned, with its inner edge still in the fold.
  const open = Math.sin(Math.PI * clamp(t * 1.15)) ** 1.5 * (1 - t * 0.55);
  const angle = -0.85 * open;
  const held = 1 - step(0.12, 0.55, t);

  behind(eye, front.left + front.width / 2, front.top + front.height / 2, near, pose.at);
  const fold = book.left + half;
  const startX = fold + (half / 2) * lerp(1, Math.cos(angle), held);
  const startZ = 3 - (half / 2) * Math.sin(angle) * held;
  pose.at[0] = lerp(startX, pose.at[0], go);
  pose.at[1] = lerp(-(book.top + book.height / 2), pose.at[1], go) + 60 * Math.sin(Math.PI * go);
  pose.at[2] = lerp(startZ, near, go);
  pose.size[0] = half;
  pose.size[1] = lerp(book.height, tall, go);
  pose.turn[0] = -0.22 * Math.sin(Math.PI * go);
  pose.turn[1] = angle;
  pose.turn[2] = -0.05 * Math.sin(Math.PI * go);
  pose.curl = 0.95 * Math.sin(Math.PI * clamp(t * 1.05)) * (1 - t * 0.4);
}
