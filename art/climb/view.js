// Shows one piece of the climb: ?piece=floor, tower, window or towers. ?save writes all of them to public/art.
// Run `node art/serve.mjs`, then open http://localhost:4110/climb/

import { canvas } from "../castle/tools.js";
import { FLOOR, paintFloor, paintStairwell } from "./floor.js";
import { paintSpiral, paintTower, TOWER } from "./tower.js";
import { paintNear, paintTowers } from "./window.js";

const ask = new URLSearchParams(location.search);
const SCALE = Number(ask.get("scale") ?? 1);

async function save(name, picture, quality) {
  const blob = await new Promise((done) => picture.toBlob(done, "image/webp", quality));
  await fetch(`/${name}.webp`, { method: "PUT", body: blob });
  document.querySelector("pre").textContent += `${name}.webp ${picture.width}x${picture.height} ${(blob.size / 1000).toFixed(1)} KB\n`;
}

const pieces = {
  floor: async () => [FLOOR.box, [["climb-stairwell", paintStairwell(SCALE), FLOOR.well, 0.7], ["climb-floor", paintFloor(SCALE), FLOOR.box, 0.7]]],
  tower: async () => [TOWER.box, [["climb-spiral", paintSpiral(SCALE), TOWER.well, 0.7], ["climb-tower", paintTower(SCALE), TOWER.box, 0.7]]],
  window: async () => [[0, 0, 1920, 1080], [["climb-window", paintNear(), [0, 0, 1920, 1080], 0.7]]],
  towers: async () => [[0, 0, 1920, 1080], [["climb-towers", paintTowers(), [0, 0, 1920, 1080], 0.65]]],
};

for (const [name, paint] of Object.entries(pieces)) {
  if (!ask.has("save") && name !== (ask.get("piece") ?? "floor")) continue;
  const [box, layers] = await paint();
  const both = canvas(box[2] * SCALE, box[3] * SCALE);
  const c = both.getContext("2d");
  c.scale(SCALE, SCALE);
  for (const [file, picture, at, quality] of layers) {
    c.drawImage(picture, ...at);
    if (ask.has("save")) await save(file, picture, quality);
  }
  document.body.append(both);
}
document.title = "Finished";
