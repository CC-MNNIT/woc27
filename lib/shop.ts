// The plan of the sponsors' shop: who stands on which shelf, and when what happens. The rules are in docs/07-sponsors.md.
// Times are in hundredths of the window's height that the page has scrolled, from the moment the street fills the window.

/** How many fit in one row. */
export const ROOM = { top: 1, big: 4, middle: 5, small: 6 } as const;
/** How long the words about them may be, so that they fit in two lines. */
export const LETTERS = { top: 65, big: 55, middle: 45, small: 45 } as const;

export type Place = keyof typeof ROOM;
/** "things" is a shelf of the shopkeeper's own. */
export type Shelf<T> = { place: Place | "things"; items: T[] };

const FULL = 4; // shelves that fill a window. With fewer there is room for the letter to the next sponsor

export function planShelves<T extends { place: Place }>(sponsors: T[]): { shelves: Shelf<T>[]; letter: "shelf" | "plank" } {
  const shelves: Shelf<T>[] = [];
  for (const place of ["top", "big", "middle", "small"] as const) {
    const all = sponsors.filter((s) => s.place === place);
    if (place === "top" && !all.length) shelves.push({ place, items: [] });
    // even rows, the longer ones first
    for (let left = all.length, rows = Math.ceil(left / ROOM[place]); rows > 0; rows--) {
      const n = Math.ceil(left / rows);
      shelves.push({ place, items: all.slice(all.length - left, all.length - left + n) });
      left -= n;
    }
  }
  if (shelves.length >= FULL) return { shelves, letter: "plank" };
  do shelves.push({ place: "things", items: [] });
  while (shelves.length < FULL - 1);
  return { shelves, letter: "shelf" };
}

const CASTLE = 7; // its windows light
const DOWN = { from: 11, to: 52 }; // the lamplighter comes down the hill
const COMES = { from: 50, to: 70 }; // he walks past the window to the lantern
const LEAVES = { from: 79, to: 102 };
const LIGHTS = 74; // his flame is in the lantern
const NEAR = { from: 88, to: 124 }; // we go to the window
const FROST = { from: 117, to: 140 };
const NAMES = 131; // the first shelf
const APART = 6; // from shelf to shelf
const REST = 22; // to read, before the page goes on

/** `count` is the number of shelves. */
export function planShop(count: number) {
  const names = Array.from({ length: count }, (_, i) => NAMES + i * APART);
  const letter = names[count - 1] + 4;
  const ready = letter + 10; // it has its seal
  const slide = { from: ready, to: ready + Math.max(0, count - FULL) * 16 };
  const stay = slide.to + REST;
  // where the menu's link arrives
  const arrive = count > FULL ? ready : stay - 6;
  return { castle: CASTLE, down: DOWN, comes: COMES, lights: LIGHTS, leaves: LEAVES, near: NEAR, frost: FROST, names, letter, slide, arrive, stay };
}
