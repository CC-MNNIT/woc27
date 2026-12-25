// Where the castle's lit windows are, for the flights in styles/walk.css.

import type { CSSProperties } from "react";
import { castle } from "@/content/castle";

/** The window you fly through into a room, in the wide painting, as CSS variables: --in-x and --in-y, or --out-x and --out-y. */
export function windowOf(room: string, way: "in" | "out") {
  const { at, pane } = castle.places.find((place) => place.room === room)!;
  return { [`--${way}-x`]: at.wide[0] + pane[0], [`--${way}-y`]: at.wide[1] + pane[1] } as CSSProperties;
}
