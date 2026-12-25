// Paints everything on the sponsors' street and shows it on one page.
// ?only=house paints some. To save: run `node art/serve.mjs`, open /village/?save, then run `node art/village/pack.mjs`.

import { paintHouse, paintLane, paintPlank, paintSign } from "./houses.js";
import { paintLamp, paintLamplighter, paintLampLight } from "./lamplighter.js";
import { paintHill, paintSky, paintSpark } from "./sky.js";

/** name: [painter, pixels per unit, WebP quality, quality of the see-through parts: high where light fades out] */
const list = {
  "village-sky-ink": [paintSky("ink"), 1, 56],
  "village-sky": [paintSky("wash"), 1, 62],
  "village-hill-ink": [paintHill("ink"), 1, 60, 90],
  "village-hill": [paintHill("wash"), 1, 64, 90],
  "village-hill-windows": [paintHill("windows"), 0.8, 60, 90],
  "village-spark": [paintSpark, 1, 60, 100],
  "village-lamp-ink": [paintLamp("ink"), 1.2, 66],
  "village-lamp": [paintLamp("lit"), 1.2, 72],
  "village-lamp-light": [paintLampLight, 0.5, 70, 100],
  "village-lamplighter": [paintLamplighter, 1.2, 74, 92],
  "village-sign-ink": [paintSign("ink"), 1.4, 66],
  "village-sign": [paintSign("lit"), 1.4, 74],
  "village-plank-ink": [paintPlank("ink"), 1.4, 60],
  "village-plank": [paintPlank("lit"), 1.4, 66],
};
for (let k = 0; k < 3; k++) {
  list[`village-lane-${k + 1}-ink`] = [paintLane(k, "ink"), 0.8, 54, 90];
  list[`village-lane-${k + 1}`] = [paintLane(k), 0.8, 60, 90];
}
for (let k = 0; k < 5; k++) {
  for (const part of ["ink", "near", "mid", "", "windows"]) {
    list[`village-house-${k || "main"}${part && `-${part}`}`] = [paintHouse(k, part), part === "windows" ? 0.8 : k ? 1 : 1.1, part === "ink" ? 60 : 66, part === "windows" ? 90 : part && part !== "ink" ? 75 : 45];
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
