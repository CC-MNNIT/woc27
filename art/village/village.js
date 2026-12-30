// Paints everything on the sponsors' street and shows it on one page.
// ?only=house paints some. To save: run `node art/serve.mjs`, open /village/?save, then run `node art/village/pack.mjs`.

import { paintHouse, paintLane } from "./houses.js";
import { paintLamp, paintLamplighter, paintLampLight } from "./lamplighter.js";
import { paintCandleFlame, paintCat, paintLantern, paintSnow } from "./light.js";
import { paintBox, paintCase, paintCorner, paintFloating, paintFoot, paintFrost, paintInvite, paintJar, paintLabel, paintLetter, paintPost, paintQuill, paintShelf, paintShop, paintThings, paintTop, paintTrunk, paintWax } from "./shop.js";
import { paintHill, paintSky, paintSpark } from "./sky.js";

/** name: [painter, pixels per unit, WebP quality, quality of the see-through parts: high where light fades out] */
const list = {
  "village-sky-ink": [paintSky("ink"), 1, 56],
  "village-sky": [paintSky("wash"), 1, 62],
  "village-hill-ink": [paintHill("ink"), 1, 56, 75],
  "village-hill": [paintHill("wash"), 1, 62, 75],
  "village-hill-windows": [paintHill("windows"), 0.8, 56, 75],
  "village-spark": [paintSpark, 1, 60, 100],
  "village-lamp-ink": [paintLamp("ink"), 1.2, 66],
  "village-lamp": [paintLamp("lit"), 1.2, 72],
  "village-lamp-light": [paintLampLight, 0.5, 70, 100],
  "village-lamplighter": [paintLamplighter(), 1.1, 62, 80],
  "village-lamplighter-out": [paintLamplighter(false), 1.1, 62, 60],
  "village-cat": [paintCat, 1.4, 66, 60],
  "village-lantern-ink": [paintLantern(false), 1.6, 62],
  "village-lantern": [paintLantern(true), 1.6, 74],
  "village-candle-flame": [paintCandleFlame, 1.5, 70, 100],
  "village-snow": [paintSnow(46, 2.6), 1.5, 50, 80],
  "village-snow-near": [paintSnow(16, 4.4), 1.5, 50, 80],
};
// the shop, and its window from near by
for (const [part, scale, quality, alpha] of [["ink", 1.2, 58, 45], ["near", 1, 46, 60], ["mid", 1, 50, 60], ["", 1.5, 64, 45], ["windows-1", 0.8, 56, 75], ["windows-2", 0.8, 56, 75], ["windows-3", 0.8, 56, 75]])
  list[`shop-house${part && `-${part}`}`] = [paintShop(part), scale, quality, alpha];
for (const [size, w] of [["", 1320], ["-tall", 420]]) {
  list[`shop-top${size}`] = [paintTop(w), 1.6, 62];
  list[`shop-foot${size}`] = [paintFoot(w), 1.5, 58];
  for (const k of [1, 2]) list[`shop-shelf${size}-${k}`] = [paintShelf(w, 1330 + k), 1.3, 52];
}
Object.assign(list, {
  "shop-post": [paintPost, 1.5, 58],
  "shop-case": [paintCase, 1.5, 62],
  "shop-label": [paintLabel, 1.6, 66],
  "shop-floating": [paintFloating, 2, 66, 100],
  "shop-letter": [paintLetter, 1.8, 66],
  "shop-wax": [paintWax, 2, 70],
  "shop-quill": [paintQuill, 1.8, 64],
  "shop-invite": [paintInvite, 1.6, 62],
  "shop-corner": [paintCorner, 1.5, 60, 90],
  "shop-frost-1": [paintFrost(1501), 1, 46, 70],
  "shop-frost-2": [paintFrost(1502), 1, 46, 70],
});
["#6b3a34", "#3f4a5c", "#6a5230", "#35504a"].forEach((col, k) => (list[`shop-trunk-${k + 1}`] = [paintTrunk(col, 1340 + k), 1.8, 64]));
["#5a3550", "#2f5552", "#7a4a30", "#3f4a6a", "#6b3433"].forEach((col, k) => (list[`shop-box-${k + 1}`] = [paintBox(col, 1380 + k), 1.8, 64]));
["#a8652f", "#7a2f33", "#4f6b52", "#46606a"].forEach((col, k) => (list[`shop-jar-${k + 1}`] = [paintJar(col, 1390 + k), 1.8, 64]));
for (let k = 0; k < 4; k++) list[`shop-things-${k + 1}`] = [paintThings(k), 1.7, 64];
for (let k = 0; k < 3; k++) {
  list[`village-lane-${k + 1}-ink`] = [paintLane(k, "ink"), 0.8, 52, 70];
  list[`village-lane-${k + 1}`] = [paintLane(k), 0.8, 58, 70];
}
for (let k = 1; k < 5; k++) {
  for (const part of ["ink", "", "windows"]) {
    list[`village-house-${k}${part && `-${part}`}`] = [paintHouse(k, part), part === "windows" ? 0.8 : 1, part === "ink" ? 58 : 66, part === "windows" ? 75 : 45];
  }
}

const ask = new URLSearchParams(location.search);
const only = ask.get("only");
for (const [name, [paint, scale, quality, alpha = 45]] of Object.entries(list)) {
  if (only && !name.includes(only)) continue;
  const picture = paint(scale);
  if (ask.has("save")) {
    const png = await new Promise((done) => picture.toBlob(done));
    await fetch(`/${name}@${quality}@${alpha}.png`, { method: "PUT", body: png });
  }
  const box = document.createElement("figure");
  box.append(picture, document.createElement("br"), `${name} ${picture.width}x${picture.height}`);
  document.body.append(box);
}
document.title = "Done";
