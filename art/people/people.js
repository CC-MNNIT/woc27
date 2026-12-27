// Paints everything on the speaker's and the team's wall and shows it on one page.
// ?only=stair paints one. To save: run `node art/serve.mjs`, open /people/?save, then run `node art/people/shrink.mjs`.

import { paintCloth } from "./cloth.js";
import * as door from "./door.js";
import * as frames from "./frames.js";
import * as stair from "./stair.js";
import * as wall from "./wall.js";
import { paintClimbing, paintIndoors, paintOnMap, paintResting } from "../village/lamplighter.js";

/** name: [painter, pixels per unit, WebP quality] */
const list = {
  "people-frame-1": [frames.paintFrame(0), 1.2, 70],
  "people-frame-2": [frames.paintFrame(1), 1.2, 70],
  "people-frame-3": [frames.paintFrame(2), 1.2, 70],
  "people-frame-4": [frames.paintFrame(3), 1.2, 70],
  "people-frame-5": [frames.paintFrame(4), 1.2, 70],
  "people-wall": [wall.paintWall, 1.3, 55],
  "people-stair": [stair.paintStair, 1.4, 70],
  "people-floor": [stair.paintFloor, 1.4, 70],
  "people-ground": [stair.paintGround, 1.4, 68],
  "people-rail": [stair.paintRail, 1.5, 70],
  "people-newel": [stair.paintNewel, 1.7, 74],
  "people-street": [door.paintStreet, 1.5, 66],
  "people-street-lamp": [door.paintLamp, 1.5, 68],
  "people-street-windows": [door.paintWindows, 1.5, 70],
  "people-leaf": [door.paintLeaf, 1.7, 70],
  "people-crack": [door.paintCrack, 1.1, 50],
  "people-arch": [door.paintArch, 1.6, 70],
  "people-spill": [door.paintSpill, 0.8, 60],
  "people-staff": [wall.paintStaff, 1.5, 72],
  "people-lantern": [wall.paintHandLantern, 1.5, 74],
  "people-sconce": [wall.paintSconce, 1.6, 74],
  "people-plate": [wall.paintPlate, 1.6, 72],
  "people-dark": [wall.paintDark, 0.34, 50],
  "people-walker": [paintIndoors, 1.8, 52],
  "people-climber": [paintClimbing, 1.7, 52],
  "map-man": [paintOnMap, 0.8, 70],
  "shore-man": [paintResting(false), 1.7, 74],
  "shore-tail": [paintResting(true), 1.7, 70],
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
  const picture = await paint(scale);
  if (ask.has("save")) {
    const png = await new Promise((done) => picture.toBlob(done));
    await fetch(`/${name}@${quality}.png`, { method: "PUT", body: png });
  }
  const box = document.createElement("figure");
  box.append(picture, document.createElement("br"), `${name} ${picture.width}x${picture.height}`);
  document.body.append(box);
}
document.title = "Done";
