// Which stop goes where on the two maps. The places themselves are measured in art/map, which saves map-layout.json.

import type { TimelineStop } from "@/content/types";
import measured from "@/public/art/map-layout.json";
import { spotsFor } from "./road";

export type Shape = "wide" | "tall";

/** x, y and the turn in degrees, in map units */
export type Print = number[];
/** x, y, width and height, in map units */
export type Box = number[];

// `on` says where the pen is on the map, from 0 to 1. On the wide map it follows the road, on the tall one it goes down the page.
type Spot = { words: (number | string)[]; at: number[]; step: number; foot?: number[]; along?: number[]; turn: number; on: number };
export type Stroke = { box: Box; way: string; on: number[] };
export type RoadMap = { w: number; h: number; prints: Print[]; spots: Spot[]; view: Box; strokes: Stroke[]; bridge: Stroke; keep: Box; land: { box: Box; on: number }[] };

export const SHAPES: Shape[] = ["wide", "tall"];
export const MAPS: Record<Shape, RoadMap> = { wide: measured.wide, tall: measured.tall };
/** Size of a place's picture, and how far down its foot is */
export const PLACE = measured.box;
/** How much bigger places are drawn on the tall map, whose units are smaller on screen */
export const PLACE_SCALE: Record<Shape, number> = { wide: 1, tall: 1.3 };

/** When the pen is back in its pot. The castle's colours dry a little after the road has ended. */
export const DRAWN: Record<Shape, number> = { wide: 1.14, tall: 0.942 };

/** What is drawn when, before (-) or after the pen passes. Footprints follow last. */
export const TIMES = {
  lines: [-0.052, -0.016],
  colour: [-0.022, 0.006],
  words: [-0.034, -0.004],
  land: { wide: [-0.045, 0.01], tall: [0.012, 0.05] },
  castle: { lines: [-0.02, 0.04], colour: [0.035, 0.065], words: [0.035, 0.06] },
  prints: { wide: 0.03, tall: 0.022 },
} as const;

/** Places between the gate and the castle, in the order stops use them. */
const BETWEEN = ["rotunda", "tents", "forge", "owlery", "clock", "mill", "stones", "oak"];

/** Every stop with its spot on the road and its picture. The castle is part of the map, and notes have no picture. */
export function placeStops(stops: TimelineStop[]) {
  const spots = spotsFor(stops.length);
  const names = [...BETWEEN];
  const placed = stops.map((stop, i) => {
    const last = i === stops.length - 1;
    return { stop, spot: spots[i], last, picture: last || stop.note ? null : i === 0 ? "gate" : names.shift()! };
  });
  // Spots nobody needs this year keep a nameless mill or a ring of stones, so the map has no holes.
  const spare = [...Array(10).keys()].filter((spot) => !spots.includes(spot)).map((spot) => ({ spot, picture: names.shift() }));
  return { placed, spare };
}
