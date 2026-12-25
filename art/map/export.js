// Paints both maps, the places, a footprint and the lantern, and saves them to public/art. The site reads
// map-layout.json for where things are. Open /map/ to export, or /map/?look=wide, tall or places to only look.

import { canvas, pen, quad, wash } from "../castle/tools.js";
import { footprints, smooth, stepsTo, TALL, WIDE } from "./ground.js";
import { paintTall, paintWide } from "./map.js";
import { PLACES } from "./places.js";
import { layer, paintPieces, paintSheet } from "./sheet.js";

const log = document.querySelector("pre");
const look = new URLSearchParams(location.search).get("look");

async function save(name, picture, quality) {
  if (look) return document.body.append(picture);
  const blob = await new Promise((done) => picture.toBlob(done, "image/webp", quality));
  await fetch(`/${name}.webp`, { method: "PUT", body: blob });
  log.textContent += `${name}.webp ${picture.width}x${picture.height} ${(blob.size / 1024).toFixed(1)} KB\n`;
}

const crop = (sheet, scale, x, y, w, h) => {
  const out = canvas(w * scale, h * scale);
  out.getContext("2d").drawImage(sheet, -x * scale, -y * scale);
  return out;
};

// ---- places, all on one sheet -----------------------------------------------------------------

const BOX = { w: 190, h: 176, foot: 164 };

async function places() {
  const names = Object.keys(PLACES);
  const L = layer(BOX.w * 5, BOX.h * 2, 2, 51);
  const spot = (i) => [(i % 5) * BOX.w, Math.floor(i / 5) * BOX.h];
  names.forEach((name, i) => {
    const [x, y] = spot(i);
    for (const c of [L.C, L.I]) {
      c.save();
      c.translate(x + BOX.w / 2, y + BOX.foot);
    }
    PLACES[name](L);
    L.C.restore();
    L.I.restore();
  });
  const sheet = paintPieces(L, 1.3);
  if (look) return document.body.append(sheet);
  for (const [i, name] of names.entries()) await save(`map-${name}`, crop(sheet, 1.3, ...spot(i), BOX.w, BOX.h), 0.3);
}

/** The sole of a right boot, toe up, and the lantern left standing at today's place. */
async function small() {
  const L = layer(100, 60, 4, 6);
  const { I, C } = L;
  I.fillStyle = "#fff";
  I.beginPath();
  I.moveTo(11, 4);
  I.bezierCurveTo(17, 3, 20, 10, 19, 18);
  I.bezierCurveTo(18.4, 23, 17, 26, 16.5, 29);
  I.lineTo(9.5, 29);
  I.bezierCurveTo(9.5, 24, 5.5, 19, 5.5, 13);
  I.bezierCurveTo(5.5, 8, 7.5, 4.4, 11, 4);
  I.fill();
  I.beginPath();
  I.moveTo(9.6, 32);
  I.lineTo(16.4, 32);
  I.bezierCurveTo(17.6, 38, 16.4, 43, 13, 43);
  I.bezierCurveTo(9.6, 43, 8.4, 38, 9.6, 32);
  I.fill();

  C.fillStyle = "#ffce6b";
  C.fillRect(56, 26, 14, 20);
  wash(L, [[55, 46], [56, 25], [70, 25], [71, 46]], "#ffce6b", { blots: 0, lit: 0, dark: 0 });
  wash(L, [[52, 26], [58, 17], [68, 17], [74, 26]], "#3b3540", { blots: 0 });
  wash(L, [[52, 51], [53, 46], [73, 46], [74, 51]], "#3b3540", { blots: 0 });
  for (const p of [[[52, 26], [58, 17], [68, 17], [74, 26], [52, 26]], [[52, 51], [53, 46], [73, 46], [74, 51], [52, 51]], [[55, 46], [56, 26]], [[71, 46], [70, 26]], [[63, 26], [63, 46]]]) pen(L, p, 1.8, { passes: 1, wob: 0.2, gap: 0 });
  pen(L, quad([57, 17], [63, 2], [69, 17], 8), 1.7, { passes: 1, wob: 0.2, gap: 0 });
  const sheet = paintPieces(L, 2);
  await save("map-print", crop(sheet, 2, 3, 2, 19, 44), 0.7);
  await save("map-lantern", crop(sheet, 2, 46, 2, 34, 54), 0.7);
}

/** A note leans with its stretch of road, but never so far that it is hard to read. */
const lean = (map, { at, along }) => {
  if (!along) return 0;
  if (map.name === "tall") return -4;
  const near = smooth(map.road).filter((p) => Math.abs(p[0] - at[0]) < 110 && Math.abs(p[1] - at[1]) < 80);
  const [a, b] = [near[0], near[near.length - 1]];
  return Math.max(-9, Math.min(9, Math.round((Math.atan((b[1] - a[1]) / (b[0] - a[0])) * 180) / Math.PI)));
};

const layout = (map) => {
  const prints = footprints(map);
  return {
    w: map.w,
    h: map.h,
    prints,
    spots: map.spots.map((spot) => ({ ...spot, turn: lean(map, spot), step: stepsTo(prints, spot.at) })),
  };
};

if (!look || look === "wide") await save("map-wide", paintSheet(paintWide(1.6), look ? 1 : 1.3, { folds: [4, 2] }), 0.32);
if (!look || look === "tall") await save("map-tall", paintSheet(paintTall(1.4), look ? 1 : 0.75, { folds: [2, 6], big: 1.5 }), 0.2);
if (!look || look === "places") await places();
if (!look || look === "small") await small();
if (!look) await fetch("/map-layout.json", { method: "PUT", body: `${JSON.stringify({ box: BOX, wide: layout(WIDE), tall: layout(TALL) })}\n` });
log.textContent += "Done\n";
document.title = "Done";
