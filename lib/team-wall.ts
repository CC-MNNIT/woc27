// Hangs the team on the wall above and below the stair. A salon wall is hung by eye: the big ones first, each as near to the middle as it
// fits, and small pictures where a gap is left. The frames get as large as the wall allows for the number of people.
// Lengths are in units of the wall, which is 1600 x 900. The same numbers for the stair and the door are in styles/people.css.

const WALL = { w: 1600, h: 900 };
export const FLOOR = 850;
export const FOOT = 800; // where the stair reaches the floor
export const FALL = 0.56; // it goes down this much for every unit to the right
const stair = (x: number) => FLOOR - (FOOT - x) * FALL;

/** Top left corner and width of a frame's picture, and which of the five frames it is. */
export type Hung = { x: number; y: number; w: number; frame: number };
export type Place = Hung & { i: number }; // the person's number in the list
export type Still = Hung & { art: string };
type Box = [left: number, top: number, right: number, bottom: number];

const TALL = 560 / 440; // the frames' pictures
const FRAMES = 5;
const GAP = 8;
const STEP = 12; // how finely places are tried
const LARGEST = 262;
const FULL = 24; // pictures on a full wall
const FEWEST = 4; // small pictures, if there is room, however large the team is
const LETTER = 8.4; // how wide a letter of a name is on the smallest laptop
const EDGES = 20; // of a plate, left and right together
const NO_PLATE = { wide: 0, high: 6 };

/** Where hanging starts, and how much more a step up or down counts than one to the side. The first is the middle of the wall. A full wall
 *  has room for larger frames when it is hung from a corner. */
const STARTS = [[830, 330, 1.5], [1100, 90, 1], [1190, 820, 1], [30, 420, 1], [480, 90, 1.4], [1580, 90, 0.8], [880, 90, 0.5], [880, 520, 2.4]] as const;
type Start = (typeof STARTS)[number];

/** Things on the wall that no frame may cover: the title, the candles, the post with the lantern, and the door. */
const TITLE: Box = [0, 0, 446, 246];
const DOOR: Box[] = [[1262, 330, 1502, FLOOR], [1190, 446, 1568, FLOOR]]; // its round top, and below
const POST: Box = [738, 536, 872, FLOOR];
/** Where the lamplighter waits while the team is lit: lib/team-walk.ts */
export const MAN_STANDS: Box = [1024, 622, 1190, FLOOR];
const CANDLES = [{ x: 566, y: 214 }, { x: 1062, y: 560 }, { x: 1530, y: 176 }, { x: 236, y: 776 }];
const candleBox = ({ x, y }: { x: number; y: number }): Box => [x - 26, y - 62, x + 26, y + 62];
const CROWD = 16; // more people than this need the room of two of the candles

/** How large each frame is beside the others. The first half is the near ones. */
const NEAR = [1.16, 1.02, 1.1, 1, 1.14, 1.04];
const FAR = [0.86, 0.94, 0.82, 0.9];

/** What a frame really covers: its picture has air around it. The name hangs over its lower edge, and can be wider than the frame. */
type Plate = { wide: number; high: number };
const boxOf = (x: number, y: number, w: number, { wide, high }: Plate): Box => {
  const half = Math.max(w * 0.44, wide / 2);
  return [x + w / 2 - half, y + w * TALL * 0.12, x + w / 2 + half, y + w * TALL * 0.87 + high];
};
const apart = (a: Box, b: Box, gap: number) => a[2] + gap <= b[0] || b[2] + gap <= a[0] || a[3] + gap <= b[1] || b[3] + gap <= a[1];

const candlesFor = (people: number) => CANDLES.slice(0, people > CROWD ? 2 : 4);

// People hang above the stair: a portrait under it looks like it was put in the cellar. Only a team too big for that uses the space below.
// Small pictures may always go below.
function onWall([left, top, right, bottom]: Box, person: boolean) {
  if (left < 24 || right > WALL.w - 18 || top < 96 || bottom > FLOOR - 26) return false;
  const above = left > FOOT || bottom <= stair(left) - 122;
  const below = right < FOOT && top >= stair(right) + 104;
  return above || (below && !person);
}

function place(w: number, plate: Plate, boxes: Box[], gap: number, [midX, midY, steep]: Start = STARTS[0], person = false) {
  let best: { x: number; y: number; box: Box; far: number } | null = null;
  for (let y = 60; y < FLOOR; y += STEP) {
    for (let x = 0; x < WALL.w; x += STEP) {
      const box = boxOf(x, y, w, plate);
      const far = Math.hypot((box[0] + box[2]) / 2 - midX, ((box[1] + box[3]) / 2 - midY) * steep);
      if ((!best || far < best.far) && onWall(box, person) && boxes.every((other) => apart(box, other, gap))) best = { x, y, box, far };
    }
  }
  return best;
}

/** The plate for a name on a frame of width `w`. It may stick out a little on both sides: max-width in styles/people.css */
function plateFor(name: string, w: number): Plate {
  const room = Math.max(w * 1.2, 114) - EDGES;
  let lines = 1;
  let used = 0;
  let wide = 0;
  for (const word of name.split(" ")) {
    const letters = word.length * LETTER;
    if (used && used + LETTER / 2 + letters > room) {
      lines++;
      used = 0;
    }
    used += (used && LETTER / 2) + letters;
    wide = Math.max(wide, used);
  }
  return { wide: Math.min(wide, room) + EDGES, high: 12 + 18 * lines };
}

/** Neighbours get different frames, on the wall and, for people, also in the list, which is how they hang on a phone. */
function nextFrame(x: number, y: number, w: number, hung: (Hung & { i?: number })[], i = -9) {
  const near = Array.from({ length: FRAMES }, (_, k) => {
    const same = hung.filter((other) => other.frame === k + 1);
    if (same.some((other) => other.i !== undefined && Math.abs(other.i - i) < 3)) return -1;
    return Math.min(2000, ...same.map((other) => Math.hypot(other.x + other.w / 2 - x - w / 2, other.y + other.w / 2 - y - w / 2)));
  });
  return near.indexOf(Math.max(...near)) + 1;
}

const along = (a: Hung, b: Hung) => a.x + a.y * FALL - b.x - b.y * FALL; // the way the light goes

/** A place for everybody, or null if they don't fit at this size. */
function tryAt(size: number, names: string[], start: Start, below: boolean) {
  const nearCount = Math.ceil(names.length / 2);
  const sizes = names.map((name, i) => {
    const w = Math.round(size * (i < nearCount ? NEAR[i % NEAR.length] : FAR[(i - nearCount) % FAR.length]));
    return { i, w, near: i < nearCount, plate: plateFor(name, w) };
  });
  const boxes = [TITLE, ...DOOR, POST, MAN_STANDS, ...candlesFor(names.length).map(candleBox)];
  const hung: (Place & { near: boolean })[] = [];
  for (const { i, w, near, plate } of sizes.toSorted((a, b) => b.w - a.w)) {
    const spot = place(w, plate, boxes, GAP, start, !below);
    if (!spot) return null;
    boxes.push(spot.box);
    hung.push({ i, x: spot.x, y: spot.y, w, near, frame: nextFrame(spot.x, spot.y, w, hung, i) });
  }
  return { boxes, hung };
}

/** Small pictures beyond the door. They come into view when it is reached. */
const BEYOND = [[1622, 226, 138], [1776, 262, 112], [1636, 446, 108], [1770, 446, 128], [1642, 622, 118]] as const;
const STILLS = ["map-owlery", "map-oak", "map-mill", "map-clock", "map-stones", "map-rotunda", "map-forge"];

/**
 * The first half of the people hangs near, a little larger and in front, the rest a little further back. Both are given in the order the
 * light reaches them, which is also the order of the Tab key. `stills` are small pictures of places on the map, which fill the wall when the team is small.
 */
export function hang(names: string[]) {
  let tried: ReturnType<typeof tryAt> = null;
  for (const below of [false, true]) {
    for (let size = Math.min(LARGEST, 660 / Math.sqrt(names.length)); !tried && size > 60; size *= 0.98) for (const start of STARTS) tried ??= tryAt(size, names, start, below);
  }
  if (!tried) throw new Error(`${names.length} people don't fit on the wall. See lib/team-wall.ts`);
  const { boxes, hung } = tried;
  const stills: Still[] = [];
  const wanted = Math.max(FULL - hung.length, FEWEST);
  for (const w of [136, 118, 104, 92, 80, 72]) {
    for (let more = 5; more > 0 && stills.length < wanted; more--) {
      const spot = place(w, NO_PLATE, boxes, GAP);
      if (!spot) break;
      boxes.push(spot.box);
      stills.push({ x: spot.x, y: spot.y, w, frame: nextFrame(spot.x, spot.y, w, [...hung, ...stills]), art: STILLS[stills.length % STILLS.length] });
    }
  }
  for (const [x, y, w] of BEYOND) stills.push({ x, y, w, frame: nextFrame(x, y, w, [...hung, ...stills]), art: STILLS[stills.length % STILLS.length] });
  return { near: hung.filter((one) => one.near).toSorted(along), far: hung.filter((one) => !one.near).toSorted(along), stills, candles: candlesFor(names.length) };
}
