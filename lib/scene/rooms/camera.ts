import type { Box } from "./types";

export const PAGE = { width: 1920, height: 1080 };

export type RoomView = { scale: number; x: number; y: number };

/**
 * The same as `object-fit: cover` with `object-position: <across> 50%` in CSS, so the canvas lies exactly over the
 * finished picture. `--across` is set in styles/rooms.css: phones look at the right side of the painting.
 */
export function roomView(width: number, height: number, across: number): RoomView {
  const scale = Math.max(width / PAGE.width, height / PAGE.height);
  return { scale, x: (PAGE.width - width / scale) * across, y: (PAGE.height - height / scale) / 2 };
}

/** A box of the painting, in CSS pixels on the screen */
export const boxOnScreen = (view: RoomView, [x, y, width, height]: Box) => ({
  left: (x - view.x) * view.scale,
  top: (y - view.y) * view.scale,
  width: width * view.scale,
  height: height * view.scale,
});
