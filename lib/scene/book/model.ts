// Builds the shapes of the 3D PS book for one size of the open pages. Everything that shares a material is one mesh.

import { BufferAttribute, BufferGeometry, InstancedBufferAttribute, InstancedBufferGeometry } from "three";
import { AWAY, STAND, swell, UP, type Box } from "./space";

type Point = readonly [number, number, number];

const KIND = { desk: 0, wood: 1, leather: 2, edges: 3, brass: 4, ribbon: 5 } as const;

/** How far the block of pages and the boards stand out from under the top page, and how deep they lie. */
const BLOCK = { out: 27, down: 48 };
const BOARD = { out: 46, top: -48, bottom: -62, corner: 13 };
const SLOPE = { side: 8, top: -40, foot: 62, front: -62, back: -96 };
const LIP = { top: 50, bottom: 88, front: 24 };

const plus = (a: Point, b: Point, k = 1): Point => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const minus = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a: Point, b: Point): Point => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Point): Point => {
  const d = Math.hypot(...a) || 1;
  return [a[0] / d, a[1] / d, a[2] / d];
};

class Solid {
  private position: number[] = [];
  private normal: number[] = [];
  private uv: number[] = [];
  private stuff: number[] = [];
  private index: number[] = [];

  /** A flat shape with its corners in order. `lay` places the texture, `shade` darkens each corner. */
  face(points: Point[], kind: number, lay: (p: Point, i: number) => readonly [number, number], shade: number | number[] = 1, normal?: Point) {
    const n = normal ?? unit(cross(minus(points[1], points[0]), minus(points[2], points[0])));
    const first = this.position.length / 3;
    points.forEach((p, i) => {
      this.position.push(...p);
      this.normal.push(...n);
      this.uv.push(...lay(p, i));
      this.stuff.push(kind, typeof shade === "number" ? shade : shade[i]);
    });
    for (let i = 2; i < points.length; i++) this.index.push(first, first + i - 1, first + i);
  }

  build() {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(this.position), 3));
    geometry.setAttribute("normal", new BufferAttribute(new Float32Array(this.normal), 3));
    geometry.setAttribute("uv", new BufferAttribute(new Float32Array(this.uv), 2));
    geometry.setAttribute("stuff", new BufferAttribute(new Float32Array(this.stuff), 2));
    geometry.setIndex(this.index);
    return geometry;
  }
}

class Pen {
  private position: number[] = [];
  private along: number[] = [];
  private nib: number[] = [];
  private index: number[] = [];
  private inked = 0;

  /** A line of ink through `points`, `width` pixels wide. */
  line(points: Point[], width: number) {
    let s = (this.inked += 337);
    const first = this.position.length / 3;
    points.forEach((p, i) => {
      const before = points[Math.max(0, i - 1)];
      const after = points[Math.min(points.length - 1, i + 1)];
      const d = unit(minus(after, before));
      if (i) s += Math.hypot(...minus(p, before));
      for (const side of [-1, 1]) {
        this.position.push(...p);
        this.along.push(...d);
        this.nib.push(side, s, width, 0);
      }
      if (i) {
        const k = first + i * 2;
        this.index.push(k - 2, k - 1, k, k, k - 1, k + 1);
      }
    });
  }

  build() {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(this.position), 3));
    geometry.setAttribute("along", new BufferAttribute(new Float32Array(this.along), 3));
    geometry.setAttribute("nib", new BufferAttribute(new Float32Array(this.nib), 4));
    geometry.setIndex(this.index);
    return geometry;
  }
}

/** The top of the open pages, and the outline of one half from the fold outwards. */
function profile(half: number) {
  const xs: number[] = [];
  for (let i = 0; i <= 16; i++) xs.push((i / 16) ** 2 * 90);
  for (let i = 1; i <= 14; i++) xs.push(90 + ((half - 90) * i) / 14);
  return xs;
}

export function buildSpread({ left, top, width, height }: Box) {
  const half = width / 2;
  const right = profile(half);
  const xs = [...right.slice(1).reverse().map((x) => -x), ...right];
  const position: number[] = [];
  const normal: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  xs.forEach((x, i) => {
    const z = swell(Math.abs(x), half);
    const tilt = (swell(Math.abs(x) + 1, half) - swell(Math.max(0, Math.abs(x) - 1), half)) / 2;
    const n = unit([-Math.sign(x) * tilt, 0, 1]);
    for (const v of [0, 1]) {
      position.push(left + half + x, -top - v * height, z);
      normal.push(...n);
      uv.push(half + x, v * height);
    }
    if (i) index.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1);
  });
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("normal", new BufferAttribute(new Float32Array(normal), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  geometry.setIndex(index);
  return geometry;
}

/** The foot of the slope, where everything stands on the desk. */
const footOf = (book: Box): Point => [book.left + book.width / 2, -(book.top + book.height + LIP.bottom), SLOPE.back];
/** A place on the desk: `x` from the middle of the book, `away` from the foot of the slope, `up` above the desk. */
export const onDesk = (book: Box, x: number, away: number, up: number): Point => plus(plus(plus(footOf(book), [x, 0, 0]), AWAY, away), UP, up);

/** The shadow under the slope: its middle and half its size, measured along the desk. */
export const footprint = (book: Box) => [0, -36, book.width / 2 + BOARD.out + SLOPE.side, 60] as const;

export function buildBook(book: Box) {
  const solid = new Solid();
  const pen = new Pen();
  const { left, top, width, height } = book;
  const right = left + width;
  const bottom = top + height;
  const half = width / 2;
  const fold = left + half;

  // ---- the desk, laid with the planks of the flat desk
  const plank = (p: Point) => {
    const away = (p[1] - footOf(book)[1]) * AWAY[1] + (p[2] - footOf(book)[2]) * AWAY[2];
    return [p[0] - fold, -away] as const;
  };
  const edge = 1500;
  const deep = 800;
  solid.face([onDesk(book, -edge, -900, 0), onDesk(book, edge, -900, 0), onDesk(book, edge, deep, 0), onDesk(book, -edge, deep, 0)], KIND.desk, plank, [1, 1, 0.5, 0.5], UP);
  pen.line([onDesk(book, -edge, deep, 0), onDesk(book, 0, deep, 0), onDesk(book, edge, deep, 0)], 3);

  // ---- the slope and its lip
  const grain = (p: Point) => [p[1] * 0.9 + 200, p[0] * 0.7 + 60] as const;
  const across = (p: Point) => [p[0] * 0.8, (p[1] - p[2]) * 0.9 + 95] as const;
  const box = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, lay: typeof grain | typeof across, shade: number, width: number) => {
    const p = (x: number, y: number, z: number): Point => [x, -y, z];
    solid.face([p(x0, y1, z1), p(x1, y1, z1), p(x1, y0, z1), p(x0, y0, z1)], KIND.wood, lay, shade, [0, 0, 1]);
    solid.face([p(x0, y0, z1), p(x1, y0, z1), p(x1, y0, z0), p(x0, y0, z0)], KIND.wood, lay, shade * 1.1, UP);
    solid.face([p(x0, y1, z0), p(x1, y1, z0), p(x1, y1, z1), p(x0, y1, z1)], KIND.wood, lay, shade * 0.4, [0, -1, 0]);
    solid.face([p(x1, y1, z1), p(x1, y1, z0), p(x1, y0, z0), p(x1, y0, z1)], KIND.wood, lay, shade * 0.8, [1, 0, 0]);
    solid.face([p(x0, y1, z0), p(x0, y1, z1), p(x0, y0, z1), p(x0, y0, z0)], KIND.wood, lay, shade * 0.6, [-1, 0, 0]);
    pen.line([p(x0, y0, z1), p(x1, y0, z1), p(x1, y1, z1), p(x0, y1, z1), p(x0, y0, z1)].flatMap((a, i, all) => (i ? between(all[i - 1], a, 8) : [a])), width);
    pen.line([p(x0, y0, z0), p(x1, y0, z0)], width * 0.8);
    for (const x of [x0, x1]) pen.line([p(x, y0, z0), p(x, y0, z1)], width * 0.8);
    for (const x of [x0, x1]) pen.line([p(x, y1, z0), p(x, y1, z1)], width * 0.8);
  };
  const side = BOARD.out + SLOPE.side;
  box(left - side, right + side, top + SLOPE.top, bottom + SLOPE.foot, SLOPE.back, SLOPE.front, grain, 0.8, 2);

  // ---- the boards: leather, with their corners cut and capped in brass
  const { out, corner } = BOARD;
  const rim = (z: number, o = out): Point[] => {
    const [x0, x1, y0, y1] = [left - o, right + o, top - o, bottom + o];
    const raw: [number, number][] = [
      [x0, y1 - corner], [x0 + corner * 0.3, y1 - corner * 0.3], [x0 + corner, y1],
      [x1 - corner, y1], [x1 - corner * 0.3, y1 - corner * 0.3], [x1, y1 - corner],
      [x1, y0 + corner], [x1 - corner * 0.3, y0 + corner * 0.3], [x1 - corner, y0],
      [x0 + corner, y0], [x0 + corner * 0.3, y0 + corner * 0.3], [x0, y0 + corner],
    ];
    return raw.map(([x, y]) => [x, -y, z]);
  };
  const skin = (p: Point) => [p[0], -p[1]] as const;
  const upper = rim(BOARD.top);
  const lower = rim(BOARD.bottom);
  solid.face(upper, KIND.leather, skin, 1, [0, 0, 1]);
  upper.forEach((p, i) => {
    const j = (i + 1) % upper.length;
    solid.face([lower[i], lower[j], upper[j], p], KIND.leather, (q) => [q[0] + q[2], -q[1] + q[2]], 0.62);
  });
  pen.line([...upper, upper[0]].flatMap((a, i, all) => (i ? between(all[i - 1], a, 60) : [a])), 2.6);
  pen.line([...lower, lower[0]].flatMap((a, i, all) => (i ? between(all[i - 1], a, 60) : [a])), 2);
  // a line pressed into the leather
  pen.line([...rim(BOARD.top + 0.6, out - 7), rim(BOARD.top + 0.6, out - 7)[0]], 1);
  for (const [cx, cy, dx, dy] of [[left - out, bottom + out, 1, -1], [right + out, bottom + out, -1, -1], [right + out, top - out, -1, 1], [left - out, top - out, 1, 1]]) {
    const at = (a: number, b: number): Point => [cx + dx * a, -(cy + dy * b), BOARD.top + 1.4];
    const cap = [at(0, corner), at(corner * 0.3, corner * 0.3), at(corner, 0), at(74, 0), at(0, 74)];
    solid.face(cap, KIND.brass, skin, 1, [0, 0, 1]);
    pen.line([...cap, cap[0]].flatMap((a, i, all) => (i ? between(all[i - 1], a, 30) : [a])), 1.7);
  }

  // ---- the block of pages, wider towards the back
  const xs = profile(half);
  const rows = 3;
  const ring: { p: Point; out: readonly [number, number]; along: number }[] = [];
  const add = (x: number, y: number, dx: number, dy: number, along: number) =>
    ring.push({ p: [fold + x, -y, swell(Math.abs(x), half)], out: [dx, dy], along });
  const line = [...xs.slice(1).reverse().map((x) => -x), ...xs];
  for (const x of line) add(x, bottom, x / half, -1, x);
  for (const x of line.slice().reverse()) add(x, top, x / half, 1, -x);
  ring.push(ring[0]);
  const lay = (r: (typeof ring)[number], t: number): Point => [r.p[0] + r.out[0] * BLOCK.out * t, r.p[1] + r.out[1] * BLOCK.out * t, r.p[2] + (-BLOCK.down - r.p[2]) * t];
  for (let i = 1; i < ring.length; i++) {
    const [a, b] = [ring[i - 1], ring[i]];
    const upright = a.p[0] === b.p[0];
    const n: Point = upright ? unit([Math.sign(a.out[0]), 0, 0.8]) : unit([0, a.out[1], 0.8]);
    const s = upright ? [-a.p[1], -b.p[1]] : [a.along, b.along];
    solid.face([lay(a, 0), lay(b, 0), lay(b, 1), lay(a, 1)], KIND.edges, (_, k) => [s[k === 1 || k === 2 ? 1 : 0], k > 1 ? BLOCK.out * 1.6 : 0], [1, 1, 0.62, 0.62], n);
  }
  for (let r = 0; r <= rows; r++) {
    const outline = ring.map((q) => lay(q, r / rows));
    if (r === 0 || r === rows) pen.line(outline, r ? 1.8 : 1.5);
    else for (let i = 0; i < 9; i++) {
      // a few pages stand out of the block
      const from = Math.floor((i / 9) * outline.length);
      pen.line(outline.slice(from, from + 5 + ((i * 7 + r * 3) % 4)), 0.9);
    }
  }

  // ---- the lip in front, and a ribbon that hangs over it
  box(left - side, right + side, bottom + LIP.top, bottom + LIP.bottom, SLOPE.front, LIP.front, across, 1, 2.2);
  const run: [number, number, number][] = [
    [6, bottom - 26, -20], [9, bottom + 6, -26], [13, bottom + 30, -32], [16, bottom + LIP.top - 4, LIP.front - 14],
    [18, bottom + LIP.top + 1, LIP.front + 2], [21, bottom + LIP.bottom - 8, LIP.front + 4], [19, bottom + LIP.bottom + 40, LIP.front + 2],
  ];
  const [one, two] = [-7, 7].map((dx) => run.map(([x, y, z], i): Point => [fold + x + dx, -(y + (dx > 0 && i === run.length - 1 ? 13 : 0)), z + 1]));
  for (let i = 1; i < run.length; i++) solid.face([one[i], two[i], two[i - 1], one[i - 1]], KIND.ribbon, skin, i < 4 ? 0.8 : 1);
  pen.line([...one, ...two.slice().reverse()], 1.5);

  return { solid: solid.build(), pen: pen.build() };
}

function between(a: Point, b: Point, gap: number): Point[] {
  const n = Math.min(40, Math.max(1, Math.round(Math.hypot(...minus(b, a)) / gap)));
  return Array.from({ length: n }, (_, i) => plus(a, minus(b, a), (i + 1) / n));
}

// ---- paintings that stand on the desk. The cuts are the ones in art/book/scene.js ----

const SHEET = { width: 640, height: 700 };
type Cut = { box: Box; foot: readonly [number, number] };
const CANDLE: Cut = { box: { left: 0, top: 0, width: 240, height: 700 }, foot: [120, 650] };
const FLAME: Cut = { box: { left: 250, top: 10, width: 80, height: 130 }, foot: [290, 128] };
const QUILL: Cut = { box: { left: 340, top: 0, width: 300, height: 700 }, foot: [516, 664] };
/** The wick, from the candle's foot */
const WICK = { x: 2, up: 566 };
const SIZE = 0.86;

/** `candle` and `quill` are where they stand, in pixels from the middle of the book. */
export function buildProps(book: Box, candle: number, quill: number) {
  const position: number[] = [];
  const uv: number[] = [];
  const sway: number[] = [];
  const index: number[] = [];
  const stand = (cut: Cut, at: Point, moves: boolean, lean = 0) => {
    const first = position.length / 3;
    const { left, top, width, height } = cut.box;
    for (const [i, j] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
      const x = left + width * i;
      const y = top + height * j;
      const up = (cut.foot[1] - y) * SIZE;
      position.push(...plus(plus(at, [(x - cut.foot[0]) * SIZE + up * lean, 0, 0]), STAND, up));
      uv.push(x / SHEET.width, y / SHEET.height);
      sway.push(moves ? up : 0, moves ? 1 : 0);
    }
    index.push(first, first + 2, first + 1, first, first + 3, first + 2);
  };
  const foot = onDesk(book, candle, 24, 0);
  stand(QUILL, onDesk(book, quill, 40, 0), false, 0.17);
  stand(CANDLE, foot, false);
  const wick = plus(plus(foot, [WICK.x * SIZE, 0, 0]), STAND, WICK.up * SIZE);
  stand(FLAME, plus(wick, [0, 0, 1]), true);
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(position), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array(uv), 2));
  geometry.setAttribute("sway", new BufferAttribute(new Float32Array(sway), 2));
  geometry.setIndex(index);
  return { props: geometry, flame: plus(plus(wick, STAND, 40), [0, 0, 90]) };
}

// ---- flat grids that the shaders bend ----

function grid(across: number, down: number) {
  const uv: number[] = [];
  const index: number[] = [];
  for (let j = 0; j <= down; j++) for (let i = 0; i <= across; i++) uv.push(i / across, j / down);
  for (let j = 0; j < down; j++) {
    for (let i = 0; i < across; i++) {
      const k = j * (across + 1) + i;
      index.push(k, k + across + 1, k + 1, k + 1, k + across + 1, k + across + 2);
    }
  }
  return { uv: new BufferAttribute(new Float32Array(uv), 2), index };
}

export function buildSheet(across = 1, down = 1) {
  const { uv, index } = grid(across, down);
  const geometry = new BufferGeometry();
  geometry.setAttribute("uv", uv);
  geometry.setIndex(index);
  return geometry;
}

/** The loose pages. They are drawn in one go. */
export function buildLoose(count: number) {
  const { uv, index } = grid(12, 3);
  const geometry = new InstancedBufferGeometry();
  geometry.instanceCount = count;
  geometry.setAttribute("uv", uv);
  geometry.setIndex(index);
  let state = 5;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  geometry.setAttribute("seed", new InstancedBufferAttribute(Float32Array.from({ length: count * 4 }, (_, i) => (i % 4 ? random() : i / 4 / count)), 4));
  geometry.setAttribute("side", new InstancedBufferAttribute(Float32Array.from({ length: count }, (_, i) => (i % 2 ? 1 : -1)), 1));
  return geometry;
}
