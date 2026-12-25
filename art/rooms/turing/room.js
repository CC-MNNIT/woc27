// Puts the painted layers of the library together.

import { mix, pen, puddle, trace } from "../../castle/tools.js";
import { dab, dim, finish, lit, roomLayer, shadow, stroke } from "./brush.js";
import { FLAME, paintDesk, paintFlame } from "./desk.js";
import { gears, paintCrank, paintGear, paintMachine } from "./machine.js";
import { paintBack } from "./shelves.js";
import { shade, to2 } from "./space.js";

/** A ladder leaning on the shelves to the right of the machine. Metres. */
function ladder(L) {
  const { R } = L;
  const foot = [2.8, 0, 4.02];
  const top = [3.3, 4.7, 4.82];
  const over = [0.16, 0, -0.31];
  const at = (t, u, d = 0) => to2([foot[0] + (top[0] - foot[0]) * t + over[0] * u + d, foot[1] + (top[1] - foot[1]) * t, foot[2] + (top[2] - foot[2]) * t + over[2] * u]);
  const k = (t) => shade([foot[0], top[1] * t, foot[2]], [-0.6, 0, -0.8]);
  const piece = (p, t, n) => {
    dab(L, p, lit(mix("#74563f", "#5b4a48", R.r(0, 0.3)), k(t)));
    dab(L, n, "#0a0912", 0.45);
    pen(L, [...p, p[0]], 1.7, { passes: 1, wob: 0.7 });
  };
  const rail = (u) => {
    const l = [];
    const r = [];
    for (let i = 0; i <= 10; i++) {
      const bend = Math.sin((i / 10) * Math.PI) * 0.03;
      l.push(at(i / 10, u, bend));
      r.push(at(i / 10, u, bend + 0.055));
    }
    const mid = l.map((p, i) => [(p[0] + r[i][0]) / 2, p[1]]);
    shadow(L, [...l, ...r.slice().reverse()], 0.45, 7, 14, 4);
    for (let i = 0; i < 10; i++) dab(L, [l[i], r[i], r[i + 1], l[i + 1]], lit("#74563f", k((i + 0.5) / 10)));
    dab(L, [...mid, ...r.slice().reverse()], "#0a0912", 0.42);
    pen(L, l, 1.8, { wob: 0.7 });
    pen(L, r, 2, { wob: 0.7 });
  };
  rail(1);
  for (let i = 1; i < 14; i++) {
    const t = i / 13.6;
    const e = R.r(-0.006, 0.006);
    const [a, b] = [at(t, -0.06, 0.03), at(t + e, 1.16, 0.03)];
    piece([[a[0], a[1] - 5], [b[0], b[1] - 6], [b[0], b[1] + 6], [a[0], a[1] + 5]], t, [a, b, [b[0], b[1] + 6], [a[0], a[1] + 5]]);
  }
  rail(0);
}

function paintMid(scale) {
  const L = roomLayer(scale, 1936);
  ladder(L);
  paintMachine(L);
  const { C } = L;
  // the top of the machine and the ladder stand further from the candle than its foot
  let g = C.createRadialGradient(FLAME.x, 640, 300, FLAME.x, 640, 780);
  g.addColorStop(0, "rgba(9,8,18,0)");
  g.addColorStop(0.55, "rgba(9,8,18,.26)");
  g.addColorStop(1, "rgba(9,8,18,.62)");
  dim(L, g);
  paintDesk(L);
  g = C.createLinearGradient(0, 890, 0, 1090);
  g.addColorStop(0, "rgba(9,8,18,0)");
  g.addColorStop(1, "rgba(9,8,18,.62)");
  dim(L, g);
  return L;
}

/** Close to us and out of the light: books left in piles on the floor. */
function paintFront(scale) {
  const L = roomLayer(scale, 52);
  const { C, R } = L;
  /** A closed book lying down, its spine towards us and its cover running away. (x, y) is its near left corner. */
  const tome = (x, y, w, h, col, tilt, away) => {
    const on = (u, v) => [x + w * u + Math.sin(v * Math.PI) * (u - 0.5) * 6, y - h * v + tilt * u];
    const back = Array.from({ length: 7 }, (_, i) => on(0, i / 6));
    const end = Array.from({ length: 7 }, (_, i) => on(1, i / 6)).reverse();
    const cover = [on(0, 1), on(1, 1), [on(1, 1)[0] + away - 20, on(1, 1)[1] - 24], [on(0, 1)[0] + away + 16, on(0, 1)[1] - 24]];
    dab(L, cover, mix(col, "#8a6a58", 0.12));
    puddle(L, x + w * R(), y - h - 12, w * 0.3, 14, "#15121e", 0.4);
    pen(L, [cover[1], cover[2], cover[3], cover[0]], 1.9, { over: 3 });
    const face = [...back, ...end];
    dab(L, cover, "#090811", 0.45);
    dab(L, face, mix(col, "#0b0a13", 0.45));
    const g = C.createLinearGradient(0, y - h, 0, y);
    g.addColorStop(0, "rgba(196,140,98,.26)");
    g.addColorStop(0.3, "rgba(120,86,80,.12)");
    g.addColorStop(0.6, "rgba(8,7,14,.3)");
    g.addColorStop(1, "rgba(8,7,14,.75)");
    C.fillStyle = g;
    trace(C, face);
    C.fill();
    for (const u of [0.12, 0.32, 0.68, 0.88]) {
      const band = (o) => Array.from({ length: 7 }, (_, i) => [on(u + o, i / 6)[0], on(u + o, i / 6)[1]]);
      stroke(L, band(0), "#0b0912", 7, 0.35);
      stroke(L, band(-4 / w), "#a9805c", 2, 0.3);
      pen(L, band(5 / w), 1.2, { passes: 1, wob: 0.4 });
      pen(L, band(-6 / w), 1.2, { passes: 1, wob: 0.4 });
    }
    pen(L, [...face, face[0]], 2.3, { wob: 0.8 });
  };
  const pile = (x, y, list) => {
    for (const [dx, w, h, col, tilt, away] of list) {
      tome(x + dx, y, w, h, col, tilt, away);
      y -= h + 2;
    }
  };
  pile(1660, 1150, [[-6, 340, 62, "#33272c", -4, -20], [22, 320, 50, "#262c3d", 5, -24], [2, 330, 46, "#38282a", -3, -20]]);
  pile(520, 1152, [[0, 330, 56, "#2a2c3a", 3, 26], [34, 270, 44, "#352629", -4, 24]]);
  pile(-60, 1150, [[0, 400, 62, "#2b2a38", 4, 30], [24, 330, 52, "#33272a", -5, 28], [-10, 330, 44, "#27302f", 3, 26]]);
  return L;
}

/** The gears where they stand at rest, for the finished picture. */
function paintGears(scale) {
  const L = roomLayer(scale, 77);
  for (const g of gears) paintGear(L, g);
  paintCrank(L, gears[3]);
  paintFlame(L);
  return L;
}

/** Candlelight that breathes over the book. Added to the picture, so it is only colour on black. */
export const GLOW = [800, 440, 860, 560];
export function paintGlow(scale) {
  const c = document.createElement("canvas");
  c.width = Math.round(GLOW[2] * scale);
  c.height = Math.round(GLOW[3] * scale);
  const g = c.getContext("2d");
  g.scale(scale, scale);
  g.translate(-GLOW[0], -GLOW[1]);
  g.globalCompositeOperation = "lighter";
  for (const [x, y, rx, ry, a] of [[1150, 740, 300, 215, 0.3], [FLAME.x, FLAME.y - 20, 215, 195, 0.34], [FLAME.x, FLAME.y - 20, 60, 60, 0.3]]) {
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    for (let i = 0; i <= 8; i++) q.addColorStop(i / 8, `rgba(255,186,104,${a * Math.pow(Math.cos(((i / 8) * Math.PI) / 2), 2)})`);
    g.fillStyle = q;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
  return c;
}

const PIVOT = [FLAME.x, FLAME.y - 2];
const around = (g, r = g.r + 10) => [g.x - r, g.y - r, r * 2, r * 2].map(Math.round);
const last = gears[3];

/** The moving parts, back to front: where each sits, what it turns around, and how to paint it. */
export const PARTS = [
  ...[1, 2, 0, 3].map((i) => ({ name: `wheel of ${gears[i].n} teeth`, at: around(gears[i]), pivot: [gears[i].x, gears[i].y], paint: (L) => paintGear(L, gears[i]) })),
  { name: "crank", at: [last.x - 20, last.y - 20, 124, 86].map(Math.round), pivot: [last.x, last.y], paint: (L) => paintCrank(L, last) },
  { name: "flame", at: [FLAME.x - 24, FLAME.y - 56, 48, 66].map(Math.round), pivot: PIVOT, paint: paintFlame },
];
export const paintPart = (part, scale) => {
  const L = roomLayer(1.6, 77);
  part.paint(L);
  return finish(L, scale, LAYERS.gears.look, { view: part.at });
};

export const LAYERS = {
  back: { paint: paintBack, look: { edge: 1.1, loose: 0.6 } },
  mid: { paint: paintMid, look: { edge: 1.1, loose: 0.5 } },
  gears: { paint: paintGears, look: { edge: 0.9, loose: 0.25 } },
  front: { paint: paintFront, look: { edge: 1.1, loose: 0.6 } },
};

/** Draws the named layers on top of each other. `glow` is the light. */
export function compose(g, names, view, scale, grain = 0) {
  for (const n of names) {
    if (n === "glow") {
      g.save();
      g.globalCompositeOperation = "lighter";
      g.globalAlpha = 0.8;
      g.drawImage(paintGlow(0.5), (GLOW[0] - view[0]) * scale, (GLOW[1] - view[1]) * scale, GLOW[2] * scale, GLOW[3] * scale);
      g.restore();
    } else g.drawImage(finish(LAYERS[n].paint(1.3), scale, LAYERS[n].look, { view, grain }), 0, 0);
  }
}
