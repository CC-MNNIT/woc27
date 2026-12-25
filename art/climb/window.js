// The library's window from outside, closer than on the castle: the same painting, painted again with more pixels, so each
// can turn into the next without anything moving. Through the closest one you look in, so its glass is left out.

import { windows } from "../castle/buildings.js";
import { paintCastle, paintHills, smoke } from "../castle/castle.js";
import { paintLights } from "../castle/lights.js";
import { canvas, layer, pen, trace } from "../castle/tools.js";
import { paintLayer, paintPicture } from "../castle/watercolour.js";

// What each shows, in the castle's units, and its pixels per unit. styles/walk.css lays them over the castle with the same numbers.
const NEAR = { view: [1207, 160.5, 240, 135], scale: 8 };
const TOWERS = { view: [880, 130, 700, 394], scale: 2.75 };
const PANE = [952, 526, 178, 212]; // in NEAR's picture, in pixels: the middle of the window and half its size

/** `painted` is how sharp the castle's own layers are. 6 is as much as a graphics chip can hold. */
function closer({ view, scale }, painted) {
  const hills = paintLayer(paintHills(1.5), 1.5, { edge: 0.7, loose: 1.5, ink: 0.6 });
  const castle = paintLayer(paintCastle(painted), painted, { edge: 1.1, loose: 0.55 });
  windows.length = windows.filter((w) => w.room !== "lamp").length;
  const { lit, glow } = paintLights(painted, 0);
  const spots = { moon: [956, 232], smoke: [smoke.x, smoke.y], boat: [640, 919], lantern: [0, 0] };
  return { lit, picture: paintPicture(scale, { hills, castle, front: layer(0.5, 1).color, lit, glow }, spots, 0, { view }) };
}

export const paintTowers = () => closer(TOWERS, 3).picture;

export function paintNear() {
  const { lit, picture } = closer(NEAR, 6);
  const out = canvas(picture.width, picture.height);
  const c = out.getContext("2d");
  c.drawImage(picture, 0, 0);
  c.drawImage(details(), 0, 0);
  // the glass is wherever the light is
  const pane = windows.find((w) => w.room && Math.abs(w.x - 1328) < 14 && w.y > 200 && w.y < 300);
  c.globalCompositeOperation = "destination-out";
  c.scale(NEAR.scale, NEAR.scale);
  c.translate(-NEAR.view[0], -NEAR.view[1]);
  c.beginPath();
  c.rect(pane.x - pane.w, pane.y - pane.h - 4, pane.w * 2, pane.h + 8);
  c.clip();
  c.drawImage(lit, 0, 0, 1920, 1080);
  return out;
}

/** Stones and slates too small to see on the castle. They fade away with this picture. */
function details() {
  const L = layer(1.4, 907);
  const { I, R } = L;
  const clip = (shape, draw) => {
    I.save();
    trace(I, shape);
    I.clip();
    draw();
    I.restore();
  };
  const [x, y, w, h] = PANE;
  const row = (y0, high, x0, x1, bow) => {
    const at = (u) => y0 + bow * (1 - ((u - 960) / 430) ** 2);
    pen(L, [x0, x0 + 200, 700, 830, 960, 1090, 1220, x1].map((u) => [u, at(u)]), 1.7, { a: 0.6, gap: 0.1 });
    for (let u = x0 + R.r(0, 60); u < x1; u += R.r(58, 120)) {
      pen(L, [[u, at(u) + 1], [u + R.r(-2, 2), at(u) + high]], 1.6, { passes: 1, a: 0.6, gap: 0.08 });
      if (R() < 0.6) pen(L, [[u + 14, at(u) + high * 0.55], [u + R.r(22, 40), at(u) + high * 0.52]], 1.2, { passes: 1, a: 0.4 });
    }
  };
  clip([[548, 292], [700, 312], [960, 330], [1220, 314], [1380, 292], [1356, 700], [1330, 752], [580, 752], [556, 700]], () => {
    for (let v = 288, k = 0; v < 752; v += 47, k++) row(v, 47, 540, 1390, 24 * (1 - k / 5));
  });
  clip([[592, 772], [1322, 772], [1236, 868], [1290, 1080], [764, 1080], [716, 868]], () => {
    for (let v = 774; v < 1080; v += 45) row(v, 45, 580, 1330, 10);
  });
  // slates, row over row
  clip([[666, 4], [1296, 4], [1466, 262], [1190, 300], [960, 316], [720, 294], [474, 262]], () => {
    for (let v = -20, k = 0; v < 320; v += 38, k++) {
      for (let u = 440 + (k % 2) * 23; u < 1490; u += 46) {
        const dip = 20 * (1 - ((u - 960) / 520) ** 2);
        pen(L, [[u, v + dip], [u + 1, v + dip + 28], [u + 12, v + dip + 38], [u + 33, v + dip + 38], [u + 45, v + dip + 28]], 1.5, { passes: 1, a: 0.5, gap: 0.12 });
      }
    }
  });
  // a ring of cut stones around the window
  I.fillStyle = "#000";
  const arch = (d) => [[x - w - d, y + h + 6], [x - w - d, y - 40], ...Array.from({ length: 21 }, (_, i) => [x + Math.cos(Math.PI + (Math.PI * i) / 20) * (w + d), y - 20 + Math.sin(Math.PI + (Math.PI * i) / 20) * (h - 16 + d * 0.9)]), [x + w + d, y - 40], [x + w + d, y + h + 6]];
  clip([[540, 336], [1390, 336], [1390, 752], [540, 752]], () => {
    trace(I, arch(52));
    I.fill();
    pen(L, arch(52), 1.9, { a: 0.8 });
    for (let i = 1; i < 12; i++) {
      const a = Math.PI + (Math.PI * i) / 12;
      pen(L, [[x + Math.cos(a) * (w + 14), y - 20 + Math.sin(a) * (h - 4)], [x + Math.cos(a) * (w + 52), y - 20 + Math.sin(a) * (h + 31)]], 1.7, { passes: 1, a: 0.8 });
    }
    for (const s of [-1, 1]) for (const v of [30, 84, 140, 190]) pen(L, [[x + s * (w + 14), y + v], [x + s * (w + 52), y + v]], 1.7, { passes: 1, a: 0.8 });
  });
  return paintLayer(L, 1, { ink: 0.85 }, { grain: 0.4 });
}
