// How a portrait on its nail leans towards the mouse. Angles in degrees; positive turns clockwise, which swings the bottom to the left.

const MOST = 7; // degrees at the most
const REACH = 1.6; // the mouse pulls from this many frame widths away
const PULL = 70; // spring stiffness
const DRAG = 7; // damping: low enough for one small overshoot, like a real frame

/** The angle a frame leans to with the mouse `dx`, `dy` pixels from its nail, for a frame `width` pixels wide. */
export function swingTarget(dx: number, dy: number, width: number) {
  const reach = width * REACH;
  const near = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
  const side = Math.max(-1, Math.min(1, dx / width));
  return -MOST * side * near;
}

/** One step of the spring that carries the frame to `target`. */
export function swingStep(angle: number, speed: number, target: number, dt: number): [number, number] {
  const next = speed + (PULL * (target - angle) - DRAG * speed) * dt;
  return [angle + next * dt, next];
}
