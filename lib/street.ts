// The sponsors' street: where everything stands, and where the lamplighter is at a time. When things happen is in lib/shop.ts.
// components/sponsors/StreetStage.tsx draws it.

import type { Plan } from "./shop.ts";

/** The turns of the road up the hill, in percent of the picture. The same as ROAD in art/village/sky.js. */
export const turns = [[1330, 736], [1180, 690], [1400, 640], [1270, 596], [1390, 556], [1330, 516], [1352, 486]].map(
  ([x, y]) => [((x - 700) / 1300) * 100, ((y - 18 - 20) / 1050) * 100],
);

/** Where the road ends, behind the houses. */
const FOOT = [((1120 - 700) / 1300) * 100, ((790 - 18) / 1050) * 100];
/** His way down, from the gate, under the lamps. `share` is how much of it lies behind him there. */
const road = [...[...turns].reverse().map(([x, y]) => [x, y + (20 / 1050) * 100]), FOOT].reduce<{ x: number; y: number; share: number }[]>((all, [x, y]) => {
  const last = all[all.length - 1];
  return [...all, { x, y, share: last ? last.share + Math.hypot((x - last.x) * 1300, (y - last.y) * 1050) : 0 }];
}, []);
road.forEach((point) => (point.share /= road[road.length - 1].share));
/** The same for each of `turns`. */
export const shares = turns.map((_, i) => road[turns.length - 1 - i].share);

type Span = { from: number; to: number };
/** How much of a span is over at a time, from 0 to 1 */
export const part = (time: number, { from, to }: Span) => Math.min(1, Math.max(0, (time - from) / (to - from)));

const FAR = 0.55; // how large he is at the gate, next to his size at the end of the road

/** Where he is on the road when so much of it lies behind him, in percent of the picture. `side` is 1 if he goes to the right. */
export function onRoad(share: number) {
  const next = Math.max(1, road.findIndex((point) => point.share >= share));
  const [a, b] = [road[next - 1], road[next]];
  const k = (share - a.share) / (b.share - a.share);
  return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, size: FAR + (1 - FAR) * share, side: b.x < a.x ? -1 : 1 };
}

/** A picture in the street, in the units of the shop's painting (art/village/shop.js). `x` is its middle, from the shop's left edge,
 *  `y` its lower edge, from the ground up. It is an ink sketch at first if it has one, and gets its colour some time after the lantern
 *  is lit, the later the further away it is. */
export type Piece = { name: string; x: number; y: number; w: number; h: number; ink?: string; /** when the colour hides the sketch, if not at once */ hidden?: number; after?: number; takes?: number; /** grows out of its middle, this far up */ glow?: number; /** only while the light spreads */ passing?: boolean };

const reaches = (x: number) => Math.round(Math.abs(x) / 130) + 1;
const LANE = 380; // from one picture of the houses far behind to the next
export const DOOR = 380; // the middle of the shop's window
const HOUSES = [{ x: -435, house: 3 }, { x: -790, house: 1 }, { x: 960, house: 2 }, { x: 1310, house: 4 }, { x: 1660, house: 1 }];

const lane = Array.from({ length: 11 }, (_, i): Piece => {
  const [x, name] = [DOOR + (i - 5) * LANE, `village-lane-${(i % 3) + 1}`];
  return { name, ink: `${name}-ink`, x, y: -67, w: 570, h: 599, after: reaches(x), takes: 6 };
});
const houses = HOUSES.flatMap(({ x, house }): Piece[] => {
  const [name, box] = [`village-house-${house}`, { x, y: -4, w: 346, h: 590 }];
  return [{ name, ink: `${name}-ink`, ...box, after: reaches(x), takes: 6 }, { name: `${name}-windows`, ...box, after: reaches(x) + 4 }];
});
const SHOP = { x: 450, y: -20, w: 900, h: 980 };
const lamps = [-175, 890].flatMap((x): Piece[] => {
  const after = reaches(x) + 2;
  return [{ name: "village-lamp-light", x, y: -134, w: 720, h: 620, after, glow: 0.6 }, { name: "village-lamp", ink: "village-lamp-ink", x, y: -26, w: 120, h: 330, after }];
});

/** From back to front */
export const PIECES: Piece[] = [
  ...lane,
  ...houses,
  { name: "shop-house-near", ink: "shop-house-ink", ...SHOP, hidden: 11, after: 1, passing: true },
  { name: "shop-house-mid", ...SHOP, after: 3, takes: 5, passing: true },
  { name: "shop-house", ...SHOP, after: 6, takes: 5 },
  // one floor after another
  ...[1, 2, 3].map((floor): Piece => ({ name: `shop-house-windows-${floor}`, ...SHOP, after: 4 + floor * 2.5, takes: 2 })),
  ...lamps,
  { name: "village-lantern", ink: "village-lantern-ink", x: 61, y: 162, w: 74, h: 84, takes: 2 },
];
/** The lantern's light, and how far it reaches */
export const GLOW = { x: 50, y: 193, r: 310 };

// He stands here to light the lantern, and is so large: a unit of his picture is MAN of the street's.
export const STANDS = 112;
export const MAN = 0.66;
const POSES = 6; // of his steps, and one more in which he stands
const COMES = { way: 850, steps: 12 };
const LEAVES = { way: 990, steps: 14 };

/** He in the street, or his cat, who comes `late`: how far he is from where he stands, and his pose. */
export function walkerAt(time: number, { comes, lights, leaves }: Plan, late = 0, quick = 1) {
  const at = time - late;
  if (at <= comes.from || at >= leaves.to) return null;
  const [came, gone] = [part(at, comes), part(at, leaves)];
  const steps = (share: number, count: number) => Math.floor(share * count * quick * POSES) % POSES;
  return {
    x: (1 - came) * COMES.way - gone * LEAVES.way,
    pose: came < 1 ? steps(came, COMES.steps) : gone > 0 ? steps(gone, LEAVES.steps) : POSES,
    flame: time < lights + 0.8,
    seen: Math.min(1, came * 16, (1 - gone) * 16),
    walks: came < 1 || gone > 0,
  };
}

/** A sponsor's address as it is written on their box. */
export const addressOf = (href: string) => new URL(href).hostname.replace(/^www\./, "");
