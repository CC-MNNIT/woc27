// The plan of the sponsors' street: where every house and lamp stands, and when the lamplighter gets there.
// Places are in the units of the paintings (art/village/), counted from the middle of the street. Times are in hundredths
// of the window's height that the page has scrolled, from the moment the street fills the window.

export type House = { x: number; at: number };
export type Lamp = { x: number; at: number };
/** `x` is the middle of the stretch, `tile` says which of the three pictures. */
export type Stretch = { x: number; at: number; tile: 1 | 2 | 3 };
export type Lane = {
  houses: House[];
  lamps: Lamp[];
  stretches: Stretch[];
  /** The lamplighter's walk: he is at x at that time. Two in a row with the same x mean that he stands still. */
  walk: { x: number; at: number }[];
};
export type Street = {
  /** The front lane, then the one behind it when there are more than five houses. */
  lanes: Lane[];
  /** How wide the houses are together, in units of the front lane. */
  wide: number;
  /** When each lamp on the hill lights, from the street up to the gate. */
  hill: number[];
  /** When the castle's windows light. */
  castle: number;
  /** How long the street stays in the window. */
  stay: number;
};

const CELL = 520; // from one lamp to the next
const FIRST = 672; // the main sponsor's house is wider
export const BACK = 0.85; // the lane behind is drawn smaller
const PACE = 13; // for one CELL
const PAUSE = 5; // at each lamp
const REACH = 96; // he stands this far before a lamp
const COME = 380; // his walk to the first lamp
const TILES = 10; // stretches of the far row, enough for a very wide window

/** The turns of the road up the hill, in percent of the picture. The same as ROAD in art/village/sky.js. */
export const turns = [[1330, 736], [1180, 690], [1400, 640], [1270, 596], [1390, 556], [1330, 516], [1352, 486]].map(
  ([x, y]) => [((x - 700) / 1300) * 100, ((y - 18 - 20) / 1050) * 100],
);

const round = (n: number) => Math.round(n * 100) / 100;

function lane(widths: number[], left: number, start: number, extra: boolean, last: boolean): Lane {
  const edges = widths.reduce((all, w) => [...all, all[all.length - 1] + w], [left]);
  // a short street has a lamp more on both sides, so that it isn't lost in the dark
  const spots = extra ? [left - CELL, ...edges, edges[edges.length - 1] + CELL] : edges;

  const walk = [{ x: spots[0] - REACH - COME, at: start }];
  const lamps = spots.map((x) => {
    const before = walk[walk.length - 1];
    const here = before.at + ((x - REACH - before.x) / CELL) * PACE;
    walk.push({ x: x - REACH, at: round(here) }, { x: x - REACH, at: round(here + PAUSE) });
    return { x, at: round(here + PAUSE * 0.4) };
  });
  // at the last lamp of all he stays, to look up at the hill
  const end = walk[walk.length - 1];
  if (!last) walk.push({ x: end.x + 210, at: round(end.at + (210 / CELL) * PACE) });

  const nearest = (x: number) => lamps.reduce((best, l) => (Math.abs(l.x - x) < Math.abs(best.x - x) ? l : best));
  return {
    lamps,
    walk,
    houses: widths.map((w, i) => ({ x: edges[i] + w / 2, at: lamps[i + (extra ? 1 : 0)].at })),
    // the lane behind ends where the road up the hill begins
    stretches: Array.from({ length: start > 2 ? Math.ceil(edges[edges.length - 1] / CELL + TILES / 2) : TILES }, (_, i) => {
      const x = (i - TILES / 2 + 0.5) * CELL;
      const lamp = nearest(x);
      return { x, at: round(lamp.at + 1 + (Math.abs(lamp.x - x) / CELL) * 5), tile: ((((i - TILES / 2) % 3) + 3) % 3) + 1 as 1 | 2 | 3 };
    }),
  };
}

export function planStreet(count: number): Street {
  // with two lanes the one behind is short, which leaves the right side free for the hill
  const front = count <= 5 ? count : Math.ceil(count / 2) + 1;
  const widths = Array.from({ length: front }, (_, i) => (i ? CELL : FIRST));
  const long = widths.reduce((sum, w) => sum + w, 0);
  const behind = Array.from({ length: count - front }, () => CELL);

  // the lane behind starts to the right of the main sponsor's tall house
  const from = FIRST - 30;
  const wide = Math.max(long, behind.length ? from + behind.length * CELL * BACK : 0);
  const left = -wide / 2;
  const extra = count <= 2;

  const lanes = [lane(widths, left, 2, extra, !behind.length)];
  const last = () => {
    const { walk } = lanes[lanes.length - 1];
    return walk[walk.length - 1].at;
  };
  if (behind.length) lanes.push(lane(behind, (left + from) / BACK, last() - 2, false, true));

  const top = last();
  const hill = turns.map((_, i) => round(top + i * 4.5));
  const castle = round(hill[hill.length - 1] + 5);
  return { lanes, wide: wide + (extra ? CELL * 1.2 : 0), hill, castle, stay: Math.ceil(castle + 34) };
}

const STRIDE = 108; // how far he gets while his six walking poses pass once

/** How often his walking poses pass between the start of his walk and its end. */
export const strides = ({ walk }: Lane) => round(((walk[walk.length - 1].at - walk[0].at) * CELL) / PACE / STRIDE);

/** The lamplighter's walk as keyframes over the whole stay: where he is, and when he stands still with his pole up.
    `comes` and `goes`: with two lanes he leaves the first and appears in the second. */
export function walkFrames(name: string, { walk }: Lane, stay: number, comes: boolean, goes: boolean) {
  const percent = (at: number) => `${round((Math.max(0, at) / stay) * 100)}%`;
  const [first, last] = [walk[0], walk[walk.length - 1]];
  const place = [{ x: first.x, at: 0 }, ...walk].map(({ x, at }) => `${percent(at)} { transform: translateX(calc(${Math.round(x)} * var(--u))); }`);
  place.push(`100% { transform: translateX(calc(${Math.round(last.x)} * var(--u))); }`);

  // Two pictures take turns: 1 for the walking one, 0 for the one that stands.
  const turn = [`0% { opacity: ${first.at > 0 ? 0 : 1}; }`, `${percent(first.at)} { opacity: 1; }`];
  walk.forEach(({ x, at }, i) => {
    if (i && walk[i - 1].x === x) turn.push(`${percent(at)} { opacity: 1; }`);
    else if (i) turn.push(`${percent(at)} { opacity: 0; }`);
  });
  const css = [`@keyframes ${name}-walk { ${place.join(" ")} }`, `@keyframes ${name}-steps { ${turn.join(" ")} 100% { opacity: 0; } }`];
  css.push(`@keyframes ${name}-stands { ${turn.join(" ").replace(/opacity: (\d)/g, (_, on) => `opacity: ${1 - Number(on)}`)} 100% { opacity: 1; } }`);
  if (goes) css.push(`@keyframes ${name}-seen { 0%, ${percent(last.at - 4)} { opacity: 1; } ${percent(last.at)}, 100% { opacity: 0; } }`);
  if (comes) css.push(`@keyframes ${name}-seen { 0%, ${percent(first.at)} { opacity: 0; } ${percent(first.at + 4)}, 100% { opacity: 1; } }`);
  return css.join("\n");
}
