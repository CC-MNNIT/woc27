// Which of the owls in the owlery moves next, and how. One after the other, at irregular times: a room in which everybody
// moves at once looks like clockwork. lib/post/life.ts moves them.

/** The painted heads, in the order of art/owlery/life.js: far left, left, ahead, right, far right, asleep, and with the head on one side. */
export const HEADS = 7;
export const AHEAD = 2;
export const ASLEEP = 5;
export const TILTED = 6;

/** `sits` is how its head is now. `hops`: it lives in a hole and comes out. `lurks`: only its eyes are ever seen. */
export type Sitter = { id: string; sits: number; sleepy?: boolean; hops?: boolean; lurks?: boolean };
type Pose = { at: number; pose: number };
/** After `wait` ms, `id` does `what` for `takes` ms. Its head goes through `poses` (`at` from 0 to 1) and stays at `rest`. */
export type Move = { id: string; what: "blink" | "turn" | "tilt" | "ruffle" | "hop" | "lurk"; wait: number; takes: number; poses: Pose[]; rest: number };

const STEP = 75; // ms for one pose of a turning head

/** From one pose to another. An owl shuts its eyes for a moment when it turns its head far. */
function turned(from: number, to: number): { takes: number; poses: Pose[] } {
  const way: number[] = [];
  if (from > 4 || to > 4) way.push(from, from === ASLEEP || to === ASLEEP ? ASLEEP : AHEAD);
  else for (let k = from; k !== to; k += Math.sign(to - from)) way.push(k);
  if (way.length > 2) way[1] = ASLEEP;
  way.push(to);
  return { takes: way.length * STEP, poses: way.map((pose, k) => ({ at: k / (way.length - 1 || 1), pose })) };
}

export function nextMove(owls: Sitter[], last: string | undefined, random: () => number): Move | null {
  const others = owls.filter(({ id }) => id !== last);
  if (!others.length) return null;
  const pick = <T,>(from: T[]) => from[Math.min(from.length - 1, Math.floor(random() * from.length))];
  const { id, sits, sleepy, hops, lurks } = pick(others);
  // mostly short pauses, sometimes a long one
  const wait = 280 + random() ** 1.7 * 2200;
  const still = { id, wait, poses: [], rest: sits };
  const luck = random();

  if (lurks) return { ...still, what: "lurk", takes: 900 };
  if (hops) return luck < 0.45 ? { ...still, what: "hop", takes: 620 } : { ...still, what: "blink", takes: 160 };
  if (sleepy) {
    if (sits !== ASLEEP) return { ...still, what: "turn", ...turned(sits, ASLEEP), rest: ASLEEP };
    const to = pick([AHEAD - 1, AHEAD, AHEAD + 1]);
    if (luck < 0.45) return { ...still, what: "turn", ...turned(sits, to), rest: to };
    return { ...still, what: "ruffle", takes: 900 };
  }
  if (luck < 0.32) return { ...still, what: "blink", takes: 170, poses: [{ at: 0, pose: ASLEEP }, { at: 1, pose: sits }] };
  if (luck < 0.78 || sits === TILTED) {
    const to = pick([0, 1, 2, 3, 4].filter((pose) => pose !== sits));
    return { ...still, what: "turn", ...turned(sits, to), rest: to };
  }
  if (luck < 0.88) return { ...still, what: "tilt", ...turned(sits, TILTED), rest: TILTED };
  return { ...still, what: "ruffle", takes: 900 };
}
