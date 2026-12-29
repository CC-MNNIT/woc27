// The board in front of the sponsors' street: which parchment hangs where, and when what happens. The lamplighter puts his flame into
// its lantern and walks away without it, and from there it goes to a candle beside each sponsor. Times are those of lib/street.ts.

const FULL = 7; // from here on the board has no slip that invites the next sponsor
const RISES = 20; // how long the board takes to come up in front of the street
const COMES = 8; // the lamplighter starts
const LIGHTS = 34; // the flame is in the lantern
const FIRST = 37; // the first flame flies
const FLIGHT = 7;
const LEAVES = 46;
const GONE = 68;
const REST = 24; // to read, before the page goes on

export type Slip = { main: boolean; column: number; /** How many rows are below its own. */ below: number; /** When its flame sets out. */ at: number };

/** Whose slip each one is. The last one (null) is for the next sponsor. */
export const slipsFor = <T>(sponsors: T[]): (T | null)[] => (sponsors.length < FULL ? [...sponsors, null] : sponsors);

/** `from` is when the street is finished. */
export function planBoard(count: number, from: number) {
  const others = count - 1;
  const columns = Math.min(Math.max(others, 1), others > 6 ? 3 : 2);
  const rows = Math.ceil(others / columns);
  const apart = Math.min(5, 26 / Math.max(1, others));
  const slips: Slip[] = Array.from({ length: count }, (_, i) => ({
    main: i === 0,
    column: i && (i - 1) % columns,
    below: i ? rows - 1 - Math.floor((i - 1) / columns) : rows,
    at: Math.round((from + FIRST + i * apart) * 10) / 10,
  }));
  return {
    slips,
    columns,
    rows,
    from,
    rises: RISES,
    comes: from + COMES,
    lantern: from + LIGHTS,
    flight: FLIGHT,
    leaves: from + LEAVES,
    gone: from + GONE,
    stay: Math.ceil(Math.max(from + GONE, slips[count - 1].at + FLIGHT) + REST),
  };
}
