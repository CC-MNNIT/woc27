// Paints everything on the sponsors' street and shows it on one page.
// ?only=house paints some. To save: run `node art/serve.mjs`, open /village/?save, then run `node art/village/pack.mjs`.

import { paintBoard, paintCandle, paintCandleFlame, paintCat, paintLantern, paintSlip, paintSnow } from "./board.js";
import { paintHouse, paintLane, paintPlank, paintSign } from "./houses.js";
import { paintLamp, paintLamplighter, paintLampLight } from "./lamplighter.js";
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
  "village-sign-ink": [paintSign("ink"), 1.4, 66],
  "village-sign": [paintSign("lit"), 1.4, 74],
  "village-plank-ink": [paintPlank("ink"), 1.4, 60],
  "village-plank": [paintPlank("lit"), 1.4, 66],
  // the board in front of the street, where he and the cat are nearer and larger
  "village-man": [paintLamplighter(), 1.7, 62, 80],
  "village-man-out": [paintLamplighter(false), 1.7, 62, 60],
  "village-cat": [paintCat, 2, 66, 60],
  "village-lantern-ink": [paintLantern(false), 1.6, 62],
  "village-lantern": [paintLantern(true), 1.6, 74],
  "village-candle-ink": [paintCandle(true), 2, 60],
  "village-candle": [paintCandle(false), 2, 70],
  "village-candle-flame": [paintCandleFlame, 1.5, 70, 100],
  "village-snow": [paintSnow(46, 2.6), 1.5, 50, 80],
  "village-snow-near": [paintSnow(16, 4.4), 1.5, 50, 80],
};
for (const [size, w] of [["", 1240], ["-tall", 420]]) for (const part of ["top", "row", "foot"]) for (const ink of [true, false])
  list[`village-board${size}-${part}${ink ? "-ink" : ""}`] = [paintBoard(part, w, ink), 1.5, ink ? 54 : 64];
for (const [name, seed, w, h] of [["main", 821, 1040, 130], ["1", 822, 512, 104], ["2", 829, 512, 104], ["tall", 833, 340, 150]]) for (const ink of [true, false])
  list[`village-slip-${name}${ink ? "-ink" : ""}`] = [paintSlip(seed, w, h, ink), 1.5, ink ? 58 : 66];
for (let k = 0; k < 3; k++) {
  list[`village-lane-${k + 1}-ink`] = [paintLane(k, "ink"), 0.8, 52, 70];
  list[`village-lane-${k + 1}`] = [paintLane(k), 0.8, 58, 70];
}
for (let k = 0; k < 5; k++) {
  for (const part of ["ink", "near", "mid", "", "windows"]) {
    list[`village-house-${k || "main"}${part && `-${part}`}`] = [paintHouse(k, part), part === "windows" ? 0.8 : k ? 1 : 1.1, { ink: 58, near: 46, mid: 50 }[part] ?? 66, { near: 60, mid: 60, windows: 75 }[part] ?? 45];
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
