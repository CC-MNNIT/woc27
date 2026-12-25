// The room in three dimensions: where the eye is, where the candle stands, and what blocks its light.
// Metres, with h up from the floor and z away from the eye. Paint is still flat; this only says where and how light.

export const VP = [960, 500];
export const F = 1150;
export const EYE = 1.7;

/** The wall is a drum of radius R, its middle D metres in front of the eye. */
export const R = 4;
export const D = 3;

export const to2 = ([x, h, z]) => [VP[0] + (F * x) / z, VP[1] - (F * (h - EYE)) / z];
/** The point at depth z that is seen at (sx, sy). */
export const atDepth = (sx, sy, z) => [((sx - VP[0]) * z) / F, EYE - ((sy - VP[1]) * z) / F, z];
/** A point on the round wall: `a` is the angle from straight ahead, `r` the distance from the middle of the room. */
export const onWall = (a, h, r = R) => [r * Math.sin(a), h, D + r * Math.cos(a)];

export const CANDLE = atDepth(1420, 640, 3.02);

export const MACHINE = { z: 4.2, back: 5.05, x0: 1236, x1: 1704, split: 1472, top: 158, step: 322, foot: 966 };
export const DESK = { h: 0.8, z0: 2.7, z1: 3.55, x0: atDepth(846, 0, 2.7)[0], x1: atDepth(1560, 0, 2.7)[0] };
export const SLOPE = { x0: -0.06, x1: 0.94, z0: 2.82, z1: 3.36, h0: 0.85, h1: 1.31 };

const m = MACHINE;
const boxes = [
  { name: "machine", x: [atDepth(m.x0, 0, m.z)[0], atDepth(m.x1, 0, m.z)[0]], h: [0, atDepth(0, (m.top + m.step) / 2, m.z)[1]], z: [m.z, m.back] },
  { name: "desk", x: [DESK.x0, DESK.x1], h: [0, DESK.h], z: [DESK.z0, DESK.z1] },
  ...[0, 1, 2, 3].map((k) => ({
    name: "slope",
    x: [SLOPE.x0, SLOPE.x1],
    h: [DESK.h, SLOPE.h0 + ((SLOPE.h1 - SLOPE.h0) * k) / 4],
    z: [SLOPE.z0 + ((SLOPE.z1 - SLOPE.z0) * k) / 4, SLOPE.z1],
  })),
];

function blocked(p, q, skip) {
  for (const b of boxes) {
    if (skip.includes(b.name)) continue;
    let near = 0.004;
    let far = 0.98;
    for (const [i, k] of [[0, "x"], [1, "h"], [2, "z"]]) {
      const d = q[i] - p[i];
      if (Math.abs(d) < 1e-6) {
        if (p[i] < b[k][0] || p[i] > b[k][1]) far = -1;
        continue;
      }
      const u = (b[k][0] - p[i]) / d;
      const v = (b[k][1] - p[i]) / d;
      near = Math.max(near, Math.min(u, v));
      far = Math.min(far, Math.max(u, v));
    }
    if (near < far) return true;
  }
  return false;
}

// a flame is not a point, so its shadows have soft edges
const FLAME = [[0, 0, 0], [0.06, 0.03, 0.02], [-0.06, 0.02, -0.03], [0.02, 0.07, -0.05], [-0.03, -0.05, 0.05]];
const WARM = [1.3, 0.97, 0.6];
const COOL = [0.6, 0.63, 0.75];

/** How much of each colour reaches `p` on a surface facing `n`. 1 is the paint's own colour. */
export function shade(p, n, { skip = [], power = 1, cool = 1 } = {}) {
  let open = 0;
  for (const f of FLAME) if (!blocked(p, [CANDLE[0] + f[0], CANDLE[1] + f[1], CANDLE[2] + f[2]], skip)) open += 0.2;
  const v = [CANDLE[0] - p[0], CANDLE[1] - p[1], CANDLE[2] - p[2]];
  const d = Math.hypot(...v);
  const facing = Math.max(0, (v[0] * n[0] + v[1] * n[1] + v[2] * n[2]) / d) * 0.72 + 0.28;
  const warm = (open * facing * 1.75 * power) / (Math.pow(d, 1.35) + 0.55);
  return [0, 1, 2].map((i) => {
    const v3 = COOL[i] * cool + WARM[i] * warm;
    return v3 / (1 + v3 * 0.16);
  });
}
