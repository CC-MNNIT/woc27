// Paints everything on the sponsors' street and shows it on one page.
// ?only=house paints some. To save: run `node art/serve.mjs`, open /village/?save, then run `node art/people/shrink.mjs`.

import * as houses from "./houses.js";
import { paintSky } from "./sky.js";

/** name: [painter, pixels per unit, WebP quality] */
const list = {
  "village-sky": [paintSky, 1, 64],
  "village-house-1": [houses.paintHouse(0), 1, 68],
  "village-house-2": [houses.paintHouse(1), 1, 68],
  "village-house-3": [houses.paintHouse(2), 1, 68],
  "village-house-4": [houses.paintHouse(3), 1, 68],
  "village-lane": [houses.paintLane, 0.75, 62],
  "village-sign": [houses.paintSign, 1.4, 76],
  "village-plank": [houses.paintPlank, 1.4, 70],
};

const ask = new URLSearchParams(location.search);
const only = ask.get("only");
for (const [name, [paint, scale, quality]] of Object.entries(list)) {
  if (only && !name.includes(only)) continue;
  const picture = paint(scale);
  if (ask.has("save")) {
    const png = await new Promise((done) => picture.toBlob(done));
    await fetch(`/${name}@${quality}.png`, { method: "PUT", body: png });
  }
  const box = document.createElement("figure");
  box.append(picture, document.createElement("br"), `${name} ${picture.width}x${picture.height}`);
  document.body.append(box);
}
document.title = "Done";
