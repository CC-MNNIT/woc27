// Paints both maps in parts, the places, a footprint and the lantern, and saves them to public/art as PNG. Then run
// `node art/map/pack.mjs` to make the WebP files the site serves. The site reads map-layout.json for where things are. Open /map/ to export, or /map/?look=wide, tall, view places or order to only look. /map/?only=order saves just
// the two pictures that say when everything is drawn, for the maps that are already in public/art.

import { canvas, pen, quad, wash } from "../castle/tools.js";
import { along, footprints, smooth, stepsTo, TALL, WIDE } from "./ground.js";
import { CASTLE, LAND, paintTall, paintWide, ROAD, SHEET } from "./map.js";
import { paintOrder } from "./order.js";
import { PLACES } from "./places.js";
import { layer, paintPieces, paintSheet } from "./sheet.js";
import { paintView } from "./view.js";

const log = document.querySelector("pre");
const look = new URLSearchParams(location.search).get("look");
const only = new URLSearchParams(location.search).get("only");

async function save(name, picture) {
  if (look) return document.body.append(picture);
  const blob = await new Promise((done) => picture.toBlob(done, "image/png"));
  await fetch(`/${name}.png`, { method: "PUT", body: blob });
  log.textContent += `${name} ${picture.width}x${picture.height}\n`;
}

const crop = (sheet, scale, x, y, w, h) => {
  const out = canvas(w * scale, h * scale);
  out.getContext("2d").drawImage(sheet, -x * scale, -y * scale);
  return out;
};

// ---- the maps, in parts ------------------------------------------------------------------------

/** What `after` has painted and `before` hasn't, cut out with a little of the paper around it. Laid over `before`, it gives `after`. */
function added(before, after) {
  const [w, h] = [after.width, after.height];
  const read = (picture) => {
    const out = canvas(w, h).getContext("2d", { willReadFrequently: true });
    out.drawImage(picture, 0, 0);
    return out;
  };
  const [a, b] = [read(before).getImageData(0, 0, w, h).data, read(after)];
  const picture = b.getImageData(0, 0, w, h);
  const mask = canvas(w, h).getContext("2d");
  const marks = mask.createImageData(w, h);
  for (let i = 0; i < a.length; i += 4) {
    const d = Math.max(Math.abs(a[i] - picture.data[i]), Math.abs(a[i + 1] - picture.data[i + 1]), Math.abs(a[i + 2] - picture.data[i + 2]), Math.abs(a[i + 3] - picture.data[i + 3]));
    marks.data[i + 3] = d > 1 ? Math.min(255, d * 40) : 0;
  }
  mask.putImageData(marks, 0, 0);
  const soft = canvas(w, h).getContext("2d");
  soft.filter = "blur(1.6px)";
  soft.drawImage(mask.canvas, 0, 0);
  const near = soft.getImageData(0, 0, w, h).data;
  for (let i = 3; i < near.length; i += 4) picture.data[i] = (picture.data[i] * Math.min(255, near[i] * 3)) / 255;
  b.putImageData(picture, 0, 0);
  return b.canvas;
}

async function sheets(name, paint, scale, options) {
  const sheet = (L) => paintSheet(L, scale, options);
  if (look) return document.body.append(sheet(paint()));
  const [paper, land, road, castle] = [SHEET, LAND, ROAD, CASTLE].map(paint);
  const [a, b, c, d] = [paper, land, road, castle].map(sheet);
  // the castle in ink, before it gets its colours
  const ink = sheet({ ...castle, color: road.color });
  await save(`map-${name}`, a);
  const country = added(a, b);
  await save(`map-${name}-land`, country);
  await save(`map-${name}-order`, paintOrder(name === "wide" ? WIDE : TALL, country));
  await save(`map-${name}-road`, added(b, c));
  await save(`map-${name}-ink`, added(c, ink));
  await save(`map-${name}-castle`, added(c, d));
}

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
  const lines = paintPieces({ ...L, color: canvas(L.color.width, L.color.height) }, 1.3);
  for (const [i, name] of names.entries()) {
    await save(`map-${name}`, crop(sheet, 1.3, ...spot(i), BOX.w, BOX.h));
    await save(`map-${name}-ink`, crop(lines, 1.3, ...spot(i), BOX.w, BOX.h));
  }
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
  await save("map-print", crop(sheet, 2, 3, 2, 19, 44));
  await save("map-lantern", crop(sheet, 2, 46, 2, 34, 54));
}

/** A note leans with its stretch of road, but never so far that it is hard to read. */
const lean = (map, { at, along: note }) => {
  if (!note) return 0;
  if (map.name === "tall") return -4;
  const near = smooth(map.road).filter((p) => Math.abs(p[0] - at[0]) < 110 && Math.abs(p[1] - at[1]) < 80);
  const [a, b] = [near[0], near[near.length - 1]];
  return Math.max(-9, Math.min(9, Math.round((Math.atan((b[1] - a[1]) / (b[0] - a[0])) * 180) / Math.PI)));
};

const round = (n) => Math.round(n * 1e4) / 1e4;

const layout = (map) => {
  const prints = footprints(map);
  // On the wide map the pen follows the road. On the tall one it simply goes down the page.
  const on = (point) => round(map.name === "tall" ? point[1] / map.h : along(map, point));
  return {
    w: map.w,
    h: map.h,
    prints,
    spots: map.spots.map((spot) => ({ ...spot, turn: lean(map, spot), step: stepsTo(prints, spot.at), on: on(spot.at) })),
    view: map.view,
  };
};

const all = !look && !only;
if (look === "order" || only === "order") {
  for (const map of [WIDE, TALL]) {
    const land = new Image();
    land.src = `/map-${map.name}-land.webp`;
    await land.decode();
    await save(`map-${map.name}-order`, paintOrder(map, land));
  }
}
if (all || look === "wide") await sheets("wide", (upTo) => paintWide(1.6, upTo), look ? 1 : 1.3, { folds: [4, 2] });
if (all || look === "tall") await sheets("tall", (upTo) => paintTall(1.4, upTo), look ? 1 : 0.75, { folds: [2, 6], big: 1.5 });
if (all || look === "view") await save("map-view", await paintView(0.646));
if (all || look === "places") await places();
if (all || look === "small") await small();
if (all) await fetch("/map-layout.json", { method: "PUT", body: `${JSON.stringify({ box: BOX, wide: layout(WIDE), tall: layout(TALL) })}\n` });
log.textContent += "Done\n";
document.title = "Done";
