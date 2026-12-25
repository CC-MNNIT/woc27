// Which stop goes where on the two maps. The places themselves are measured in art/map, which saves map-layout.json.

import type { TimelineStop } from "@/data/types";
import measured from "@/public/art/map-layout.json";
import { spotsFor } from "./road";

export type Shape = "wide" | "tall";

/** x, y and the turn in degrees, in map units */
export type Print = number[];

type Spot = { words: (number | string)[]; at: number[]; step: number; foot?: number[]; along?: number[]; turn: number };
export type RoadMap = { w: number; h: number; prints: Print[]; spots: Spot[] };

export const SHAPES: Shape[] = ["wide", "tall"];
export const MAPS: Record<Shape, RoadMap> = { wide: measured.wide, tall: measured.tall };
/** Size of a place's picture, and how far down its foot is */
export const PLACE = measured.box;
/** How much bigger places are drawn on the tall map, whose units are smaller on screen */
export const PLACE_SCALE: Record<Shape, number> = { wide: 1, tall: 1.3 };

/** Places between the gate and the castle, in the order stops use them. */
const BETWEEN = ["rotunda", "tents", "forge", "owlery", "clock", "mill", "stones", "oak"];

/** Every stop with its spot on the road and its picture. The castle is part of the map, and notes have no picture. */
export function placeStops(stops: TimelineStop[]) {
  const spots = spotsFor(stops.length);
  const names = [...BETWEEN];
  const placed = stops.map((stop, i) => {
    const last = i === stops.length - 1;
    return { stop, spot: spots[i], picture: last || stop.note ? null : i === 0 ? "gate" : names.shift()! };
  });
  // Spots nobody needs this year keep a nameless mill or a ring of stones, so the map has no holes.
  const spare = [...Array(10).keys()].filter((spot) => !spots.includes(spot)).map((spot) => ({ spot, picture: names.shift() }));
  return { placed, spare };
}
