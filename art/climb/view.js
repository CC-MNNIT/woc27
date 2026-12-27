// Shows one piece of the climb: ?piece=floor, tower, window or towers, and with &dark before its lamp is lit.
// ?save writes all of them to public/art.
// Run `node art/serve.mjs`, then open http://localhost:4110/climb/

import { canvas } from "../castle/tools.js";
import { BEFORE as CAT, CANDLE, FLAME, FLOOR, paintCandleOut, paintFloor, paintStairwell } from "./floor.js";
import { piece, spot } from "./tools.js";
import { BEFORE as COLUMN, FLAME as FLAME_ABOVE, paintSpiral, paintTower, TOWER } from "./tower.js";
import { paintNear, paintTowers } from "./window.js";

const ask = new URLSearchParams(location.search);
const SCALE = Number(ask.get("scale") ?? 1);

async function save(name, picture, quality) {
  const blob = await new Promise((done) => picture.toBlob(done, "image/webp", quality));
  await fetch(`/${name}.webp`, { method: "PUT", body: blob });
  document.querySelector("pre").textContent += `${name}.webp ${picture.width}x${picture.height} ${(blob.size / 1000).toFixed(1)} KB\n`;
}

// The last word says when a layer is to be seen, if not always: "dark" lies over the lit ones until the lamp is lit.
const pieces = {
  floor: async () => {
    const stairwell = paintStairwell(SCALE);
    return [FLOOR.box, [
      ["climb-stairwell", stairwell, FLOOR.well, 0.7],
      ["climb-stairwell-dark", paintStairwell(SCALE, false), FLOOR.well, 0.7, "dark"],
      ["climb-stairwell-flame", spot(stairwell, SCALE, FLOOR.well, FLAME.box, 0.2), FLAME.box, 0.7, "flame"],
      ["climb-stairwell-before", piece(stairwell, SCALE, FLOOR.well, CAT), FLOOR.well, 0.7, "before"],
      ["climb-floor", paintFloor(SCALE), FLOOR.box, 0.7],
      ["climb-floor-candle", paintCandleOut(SCALE), CANDLE.box, 0.7, "dark"],
      ["climb-floor-dark", paintFloor(SCALE, { lamp: false, candle: false }), FLOOR.box, 0.7, "dark"],
    ]];
  },
  tower: async () => {
    const spiral = paintSpiral(SCALE);
    return [TOWER.box, [
      ["climb-spiral", spiral, TOWER.well, 0.7],
      ["climb-spiral-dark", paintSpiral(SCALE, false), TOWER.well, 0.7, "dark"],
      ["climb-spiral-flame", spot(spiral, SCALE, TOWER.well, FLAME_ABOVE.box, 0.2), FLAME_ABOVE.box, 0.7, "flame"],
      ["climb-spiral-before", piece(spiral, SCALE, TOWER.well, COLUMN), TOWER.well, 0.7, "before"],
      ["climb-tower", paintTower(SCALE), TOWER.box, 0.7],
      ["climb-tower-dark", paintTower(SCALE, false), TOWER.box, 0.7, "dark"],
    ]];
  },
  window: async () => [[0, 0, 1920, 1080], [["climb-window", paintNear(), [0, 0, 1920, 1080], 0.7]]],
  towers: async () => [[0, 0, 1920, 1080], [["climb-towers", paintTowers(), [0, 0, 1920, 1080], 0.65]]],
};

for (const [name, paint] of Object.entries(pieces)) {
  if (!ask.has("save") && name !== (ask.get("piece") ?? "floor")) continue;
  const [box, layers] = await paint();
  const both = canvas(box[2] * SCALE, box[3] * SCALE);
  const c = both.getContext("2d");
  c.scale(SCALE, SCALE);
  for (const [file, picture, at, quality, when] of layers) {
    if (!when || ask.has(when)) c.drawImage(picture, ...at);
    if (ask.has("save")) await save(file, picture, quality);
  }
  document.body.append(both);
}
document.title = "Finished";
