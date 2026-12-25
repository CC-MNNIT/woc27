// A room is three painted layers at different depths, plus a few painted parts that move.
// Painting units: 1920 x 1080, y down. How to paint one: art/rooms/README.md

export type Box = readonly [x: number, y: number, width: number, height: number];
export type LayerName = "back" | "mid" | "front";

export type Part = {
  /** Drawn on top of this layer, and shifts with it */
  layer: LayerName;
  /** Where it sits in the painting when at rest */
  at: Box;
  /** Where its picture is in `<room>-parts.webp`, as fractions of that picture */
  cut: Box;
  /** The point it turns and stretches around, in painting units */
  pivot: readonly [x: number, y: number];
  /** Light that is added to what lies under it, instead of paint that covers it */
  light?: boolean;
};

/** How a part differs from its place at rest. Changed in place on every frame, so nothing new is created. */
export type Pose = { x: number; y: number; turn: number; wide: number; tall: number; alpha: number };

export type Room = {
  parts: readonly Part[];
  /** Moves the parts. `t` is in seconds and keeps growing. `poses` has one entry per part, in the same order. */
  move(t: number, poses: Pose[]): void;
};
