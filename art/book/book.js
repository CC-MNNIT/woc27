// Paints everything the PS book uses, flat and 3D, in the castle's ink and colours, and shows it on one page.
// Each canvas has a file name and a quality. They are saved to public/book/ as WebP, with alphaQuality 60 to keep them
// small (sharp, which comes with Next.js, can do that). ?only=tower paints one.

import * as asleep from "./asleep.js";
import * as pieces from "./pieces.js";
import * as scene from "./scene.js";
import * as surfaces from "./surfaces.js";

/** name: [painter, pixels per unit, WebP quality, 0 to 100] */
const list = {
  paper: [surfaces.paintPaper, 1.5, 82],
  edge: [surfaces.paintEdge, 1.25, 80],
  cover: [surfaces.paintCover, 1.5, 74],
  fold: [surfaces.paintFold, 1.25, 80],
  desk: [pieces.paintDesk, 1, 72],
  candle: [pieces.paintCandle, 1.5, 80],
  quill: [pieces.paintQuill, 1.5, 80],
  tower: [pieces.paintTower, 1.5, 84],
  wheels: [pieces.paintWheels, 1.5, 84],
  rule: [pieces.paintRule, 2, 80],
  sprig: [pieces.paintSprig, 2, 84],
  dab: [pieces.paintDab, 2, 84],
  tab: [pieces.paintTab, 2, 84],
  // until the problem statements are announced
  asleep: [asleep.paintAsleep, 1.5, 80],
  "asleep-eye": [asleep.paintEye, 1.5, 84],
  "asleep-iris": [asleep.paintIris, 1.5, 84],
  // only for the 3D book
  room: [scene.paintRoom, 1.2, 70],
  props: [scene.paintProps, 1.5, 80],
  leather: [scene.paintLeather, 1.5, 74],
  script: [scene.paintScript, 1, 70],
};

const only = new URLSearchParams(location.search).get("only");
for (const [name, [paint, scale, quality]] of Object.entries(list)) {
  if (only && only !== name) continue;
  const box = document.createElement("figure");
  const sheet = paint(scale);
  sheet.id = name;
  sheet.dataset.quality = quality;
  box.append(name, sheet);
  document.body.append(box);
}
document.title = "PS book, painted";
