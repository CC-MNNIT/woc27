// The dark shapes closest to us: the backs of the audience's benches, and a post at each side.

import { mix, trace } from "../../castle/tools.js";
import { NIGHT, outline, paint, run, shade } from "./brush.js";
import { face, layer, line } from "./space.js";

const DARK = "#14131c";

function bench(L, u0, u1, v, { lit = 0.4 } = {}) {
  const { R } = L;
  const board = (h0, h1, vv, a = lit) => {
    const e = () => R.r(-0.02, 0.02);
    const p = face([[u0, vv, h0 + e()], [u1, vv, h0 + e()], [u1, vv, h1 + e()], [u0, vv, h1 + e()]], 16);
    paint(L, p, DARK, { blots: 8, warm: 0.7, size: 1.4, strength: 0.22 });
    // the light from the windows catches the upper edge
    const rim = [...line([u0, vv, h1], [u1, vv, h1], 16), ...line([u1, vv + 0.06, h1 + 0.005], [u0, vv + 0.06, h1 + 0.005], 16)];
    paint(L, rim, mix("#7d828c", DARK, 1 - a), { blots: 3 });
    outline(L, p, 2.6, { a: 0.9 });
  };
  // what little light there is stops under it
  const { C } = L;
  for (const [d, a] of [[0, 0.4], [0.22, 0.3]]) {
    C.fillStyle = `rgba(9,10,18,${a})`;
    trace(C, face([[u0 - d, v - 0.3 - d, 0], [u1 + d, v - 0.3 - d, 0], [u1 + d, v + 0.5, 0], [u0 - d, v + 0.5, 0]], 16));
    C.fill();
  }
  const legs = [];
  for (let u = u0 + 0.12; u < u1; u += 1.35) legs.push(u);
  for (const u of legs) {
    const p = face([[u - 0.05, v + 0.36, 0], [u + 0.05, v + 0.36, 0], [u + 0.05, v + 0.36, 0.46], [u - 0.05, v + 0.36, 0.46]], 3);
    paint(L, p, "#0f0e16", { blots: 1 });
    outline(L, p, 1.8);
  }
  const seat = face([[u0, v, 0.46], [u1, v, 0.46], [u1, v + 0.42, 0.46], [u0, v + 0.42, 0.46]], 16);
  paint(L, seat, "#22212c", { blots: 8 });
  outline(L, seat, 2);
  board(0.36, 0.45, v, 0.2);
  for (const u of legs) {
    const w = 0.075;
    const p = face([[u - w, v - 0.1, 0], [u + w, v - 0.1, 0], [u + w * 0.9, v - 0.06, 1], [u - w * 0.9, v - 0.06, 1]], 5);
    paint(L, p, DARK, { blots: 3, warm: 0.6 });
    outline(L, p, 2.4);
  }
  board(0.56, 0.68, v - 0.03, 0.25);
  board(0.8, 0.97, v - 0.05);
}

export function paintFront(scale) {
  const L = layer(scale, 87);
  bench(L, 2.15, 7.2, 2.3);
  bench(L, 1.7, 7.4, 0.75, { lit: 0.25 });

  // a post of the gallery at each side, and the beam it carries over our heads
  const post = (p) => {
    paint(L, p, "#131219", { blots: 8, warm: 0.8, size: 1.2, strength: 0.25 });
    shade(L, p, { gap: 14, a: 0.3, ang: 1.5 });
    outline(L, p, 3);
  };
  post([[1899, 1120], [1892, 640], [1868, 300], [1858, -40], [1990, -40], [1990, 1120]]);
  post([[-60, 1120], [-60, -40], [34, -40], [22, 380], [4, 760], [-8, 1120]]);
  const over = [[-50, -40], [1970, -40], [1970, 4], [1560, 14], [1130, 20], [640, 40], [300, 44], [-50, 62]];
  paint(L, over, "#131219", { blots: 8, warm: 0.8, size: 2, strength: 0.25 });
  outline(L, over, 3);
  L.C.save();
  L.C.globalCompositeOperation = "source-atop";
  run(L, [[-45, -35], [1965, -35], [1965, 1115], [-45, 1115]], [0, 0], [1, 0], [[0, NIGHT, 0.3], [1, NIGHT, 0.3]]);
  run(L, [[-45, 700], [1965, 700], [1965, 1115], [-45, 1115]], [0, 1110], [0, 860], [[0, NIGHT, 0.75], [1, NIGHT, 0]]);
  run(L, [[-45, 600], [900, 600], [900, 1115], [-45, 1115]], [0, 0], [900, 0], [[0, NIGHT, 0.6], [1, NIGHT, 0]]);
  L.C.restore();
  return L;
}
