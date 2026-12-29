// The owlery is round and open towards us. This says where things on its far wall are seen from a place in the middle.
// Units are the page's: a laptop picture is 1920 wide, a phone's 780. `eye` is the point straight ahead.

export function space({ eye: [ex, ey], drum = 1180, turnBy = 0.3 }) {
  const turn = (x) => Math.asin(Math.max(-0.98, Math.min(0.98, (x - ex) / drum)));
  const along = (a) => ex + drum * Math.sin(a);
  /** The height at which a level course is seen at `x`: up at the sides above the eye, down below it. */
  const bend = (x, y) => ey + (y - ey) * (1 + turnBy * (1 - Math.cos(turn(x))));
  const course = (x0, x1, y) => {
    const n = Math.max(2, Math.round((x1 - x0) / 26));
    return Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, bend(x0 + ((x1 - x0) * i) / n, y)]);
  };
  /** The same outline on the far side of a wall: `k` is how much smaller it is seen there. */
  const deeper = (pts, k) => pts.map(([x, y]) => [ex + (x - ex) * k, ey + (y - ey) * k]);
  return { ex, ey, turn, along, bend, course, deeper };
}

/** An opening with a slightly pointed head, from its left foot over the top to its right foot. */
export function opening(S, x, foot, w, h, n = 34) {
  const rise = Math.min(w * 0.62, h * 0.6);
  const spring = foot - h + rise;
  const head = Array.from({ length: n + 1 }, (_, i) => {
    const t = -Math.cos((Math.PI * i) / n);
    return [x + (t * w) / 2, spring - rise * Math.pow(1 - Math.pow(Math.abs(t), 1.7), 0.58)];
  });
  const side = Array.from({ length: 7 }, (_, i) => foot + ((spring - foot) * i) / 7);
  const all = [...side.map((y) => [x - w / 2, y]), ...head, ...side.slice().reverse().map((y) => [x + w / 2, y])];
  return all.map(([a, b]) => [a, S.bend(a, b)]);
}

/** Points at even steps along a line. */
export function even(pts, n) {
  const far = [0];
  for (let i = 1; i < pts.length; i++) far.push(far[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const total = far.at(-1);
  return Array.from({ length: n + 1 }, (_, k) => {
    const want = (total * k) / n;
    let i = 1;
    while (i < pts.length - 1 && far[i] < want) i++;
    const t = (want - far[i - 1]) / (far[i] - far[i - 1] || 1);
    return [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
  });
}

/** A soft closed outline through a few points. */
export function smooth(pts, n = 6) {
  const out = [];
  const m = pts.length;
  for (let i = 0; i < m; i++) {
    const [a, b, c, d] = [pts[(i + m - 1) % m], pts[i], pts[(i + 1) % m], pts[(i + 2) % m]];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      out.push([f(0), f(1)]);
    }
  }
  return out;
}
