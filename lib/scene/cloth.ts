// How the cloth slides off the speaker's painting. It is cut into upright strips, which only ever get a transform. Each strip leans so that its
// edges meet its neighbours', so together they bend like one piece. The right corner slips first, the cloth hangs from the left one for a
// moment, and then all of it falls. Lengths are in widths of the painting.

export const STRIPS = 16;
export const STEPS = 12; // the same number of stops as in @keyframes cloth-fall, styles/people.css

const ease = (t: number) => {
  const k = Math.min(1, Math.max(0, t));
  return k * k * (3 - 2 * k);
};

/** Where a point of the top edge is at time `t`. `x` runs from 0 on the left to 1 on the right. */
export function slip(x: number, t: number) {
  const corner = 0.95 * ease(t / 0.62) * x ** 1.7;
  const fall = 1.75 * Math.max(0, (t - 0.4) / 0.6) ** 2;
  return { x: x * (1 - 0.34 * ease(t / 0.7)) + 0.03 * ease(t), y: corner + fall };
}

/** The CSS variables of every strip: --x1, --y1, --s1 (how wide) and --k1 (how far it leans) for the first stop, and so on. */
export const strips = Array.from({ length: STRIPS }, (_, i) => {
  const style: Record<string, string | number> = { "--i": i };
  for (let step = 1; step <= STEPS; step++) {
    const [a, b] = [slip(i / STRIPS, step / STEPS), slip((i + 1) / STRIPS, step / STEPS)];
    style[`--x${step}`] = (a.x - i / STRIPS).toFixed(4);
    style[`--y${step}`] = a.y.toFixed(4);
    style[`--s${step}`] = ((b.x - a.x) * STRIPS).toFixed(4);
    style[`--k${step}`] = `${((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI).toFixed(2)}deg`;
  }
  return style;
});
