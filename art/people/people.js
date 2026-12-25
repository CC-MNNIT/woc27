// Paints everything on the speaker's and the team's wall and shows it on one page.
// ?only=stair paints one. To save: run `node art/serve.mjs`, open /people/?save, then run `node art/people/shrink.mjs`.

import { paintCloth } from "./cloth.js";
import * as frames from "./frames.js";
import * as stair from "./stair.js";
import * as wall from "./wall.js";

/** name: [painter, pixels per unit, WebP quality] */
const list = {
  "people-frame-1": [frames.paintFrame(0), 1.2, 70],
  "people-frame-2": [frames.paintFrame(1), 1.2, 70],
  "people-frame-3": [frames.paintFrame(2), 1.2, 70],
  "people-frame-4": [frames.paintFrame(3), 1.2, 70],
  "people-frame-5": [frames.paintFrame(4), 1.2, 70],
  "people-dark-1": [frames.paintDark(0), 0.9, 60],
  "people-dark-2": [frames.paintDark(1), 0.9, 60],
  "people-dark-3": [frames.paintDark(2), 0.9, 60],
  "people-dark-4": [frames.paintDark(3), 0.9, 60],
  "people-dark-5": [frames.paintDark(4), 0.9, 60],
  "people-wall": [wall.paintWall, 0.9, 62],
  "people-stair": [stair.paintStair, 1.4, 70],
  "people-floor": [stair.paintFloor, 1.4, 70],
  "people-ground": [stair.paintGround, 1.4, 68],
  "people-door": [stair.paintDoor, 1.4, 72],
  "people-staff": [wall.paintStaff, 1.5, 72],
  "people-lantern": [wall.paintHandLantern, 1.5, 74],
  "people-sconce": [wall.paintSconce(false), 1.6, 70],
  "people-sconce-lit": [wall.paintSconce(true), 1.6, 74],
  "people-candle": [wall.paintCandle, 1, 70],
  "people-glaze": [wall.paintGlaze, 0.8, 60],
  "speaker-lantern": [wall.paintLantern, 1.2, 74],
  "speaker-frame": [frames.paintGreat, 1, 74],
  "speaker-cloth": [paintCloth, 1, 74],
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
