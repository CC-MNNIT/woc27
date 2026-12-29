// Where everything that moves stands in the owlery, in units of its paintings (--u in styles/faq.css): `wide` for a laptop, `tall` for a
// phone. The same numbers are in art/owlery/room.js, tall.js and life.js. `foot`: counted from the sill at the end of the page's wall.

import type { CSSProperties } from "react";
import { ASLEEP } from "@/lib/post/roost";

export type Spot = { x: number; y: number; s?: number; foot?: boolean };
type Sits = Spot & { s: number; row: number; sits: number };
type Kind = "tawny" | "barn" | "snowy" | "eared" | "little";
export type Roost = { id: string; kind: Kind; sleepy?: boolean; wide?: Sits; tall?: Sits };

/** `row` is its place in the picture of the heads, and `sits` how its head is when nothing moves: lib/post/roost.ts. */
export const ROOSTS: Roost[] = [
  { id: "tawny", kind: "tawny", wide: { x: 734, y: 330.7, s: 0.86, row: 0, sits: 2 } },
  { id: "barn", kind: "barn", wide: { x: 250, y: 753.2, s: 0.94, row: 1, sits: 3 } },
  { id: "white", kind: "snowy", wide: { x: 640, y: 745.7, s: 0.84, row: 2, sits: 2 } },
  { id: "eared", kind: "eared", wide: { x: 1010, y: 144, s: 1.16, row: 3, sits: 1 }, tall: { x: 214, y: 144, s: 1.14, row: 0, sits: 3 } },
  { id: "sleeper", kind: "tawny", sleepy: true, wide: { x: 1092, y: 143, s: 0.98, row: 4, sits: ASLEEP }, tall: { x: 292, y: 143, s: 0.96, row: 1, sits: ASLEEP } },
  { id: "snowy", kind: "snowy", wide: { x: 1764, y: 143, s: 1.22, row: 5, sits: 0 }, tall: { x: 632, y: 143, s: 1.1, row: 2, sits: 1 } },
  { id: "little", kind: "little", wide: { x: 50, y: 1018, s: 1.3, row: 6, sits: 4 }, tall: { x: 78, y: 42, s: 1.28, row: 3, sits: 4, foot: true } },
];

type Both = { wide?: Spot; tall?: Spot };
export const HOPPER: Both = { wide: { x: 905, y: 346.9, s: 0.92 }, tall: { x: 128, y: 359.5, s: 0.92 } };
/** Eyes in the dark of a hole. They open when the mouse comes near. */
export const LURKERS: Both[] = [{ wide: { x: 860, y: 606, s: 0.6 }, tall: { x: 54, y: 456, s: 0.6 } }, { wide: { x: 50, y: 354, s: 0.6 } }];
/** The wick of the candle, the flame of the lantern. */
export const CANDLE: Both = { wide: { x: 860, y: 936 }, tall: { x: 560, y: -58, foot: true } };
export const LANTERN: Both = { wide: { x: 1590, y: 396 }, tall: { x: 716, y: 436 } };

const WIDTH: Record<Kind, number> = { tawny: 1.08, eared: 0.94, barn: 0.9, snowy: 1.1, little: 1.2 };
const LOOK = [-1, -0.5, 0, 0.5, 1, 0, 0]; // where a head is turned in each of its poses
/** The painted pairs: orange, yellow and pale, and how far apart their eyes are. */
const PAIRS = { orange: [0, 15.5], yellow: [1, 17.3], pale: [2, 13.6] } as const;
const EYES: Record<Kind, keyof typeof PAIRS> = { tawny: "pale", barn: "pale", snowy: "yellow", eared: "orange", little: "yellow" };

export type Eyes = Both & { pair: number };

/** The eyes of an owl that sits, seen in the dark. `ahead`: it looks at the visitor, however it sat before. */
const own = (ahead: boolean) =>
  ROOSTS.map(({ kind, wide, tall }): Eyes => {
    const [pair, apart] = PAIRS[EYES[kind]];
    const at = (sits?: Sits) => sits && { ...sits, x: sits.x + (ahead ? 0 : LOOK[sits.sits] * 7.9 * sits.s * WIDTH[kind]), y: sits.y - 74 * sits.s, s: (9 * sits.s * WIDTH[kind]) / apart };
    return { pair, wide: at(wide), tall: at(tall) };
  });

const many = (tall: boolean, foot: boolean, spots: [x: number, y: number, s: number, pair: number][]) => spots.map(([x, y, s, pair]): Eyes => ({ pair, [tall ? "tall" : "wide"]: { x, y, s: s * 1.3, foot } }));

/** Who is seen while the room is still dark, and who looks when the candle is put out. */
export const FIRST_EYES: Eyes[] = [...own(false), ...many(false, false, [[905, 288, 0.62, 1], [470, 88, 0.6, 0], [860, 606, 0.6, 2], [50, 354, 0.6, 0]]), ...many(true, false, [[128, 300, 0.62, 1], [54, 456, 0.6, 0], [452, 98, 0.5, 2]])];
export const ALL_EYES: Eyes[] = [
  ...own(true),
  ...many(false, false, [
    [905, 292, 0.62, 1], [860, 606, 0.6, 2], [50, 354, 0.6, 0], [140, 92, 0.72, 1], [306, 104, 0.52, 0], [470, 88, 0.62, 2], [640, 100, 0.5, 1], [1290, 96, 0.62, 0], [1452, 104, 0.5, 2], [1890, 98, 0.7, 0],
    [878, 452, 0.5, 0], [46, 560, 0.7, 1], [52, 742, 0.52, 2], [846, 742, 0.72, 0], [330, 992, 0.66, 1], [560, 1010, 0.54, 0], [716, 984, 0.7, 2], [1836, 800, 0.8, 1], [1786, 940, 0.56, 0],
  ]),
  ...many(true, false, [[128, 304, 0.62, 1], [54, 456, 0.6, 0], [452, 98, 0.56, 2]]),
  ...many(true, true, [[250, -96, 0.6, 0], [392, -78, 0.74, 1], [660, -98, 0.62, 2], [724, -30, 0.7, 0], [452, 26, 0.56, 2], [306, 88, 0.62, 1], [656, 74, 0.6, 1]]),
];

/** `at` for CSS: styles/owlery.css picks the numbers for this window. `low`: it stands on the floor of the wide room. */
export function place({ wide, tall }: Both, more: Record<string, number | undefined> = {}) {
  const numbers = { "--wx": wide?.x, "--wy": wide?.y, "--ws": wide?.s, "--tx": tall?.x, "--ty": tall?.y, "--ts": tall?.s, ...more };
  return { "data-only": wide && tall ? undefined : wide ? "wide" : "tall", "data-foot": tall?.foot || undefined, "data-low": (wide && wide.y > 900) || undefined, style: numbers as CSSProperties };
}
