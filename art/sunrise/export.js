// Paints everything at the end of the page. Open /sunrise/ to look, add ?only=night for one, or ?save to write to public/art.

import * as desk from "./desk.js";
import * as sunrise from "./sunrise.js";

/** name: [painter, pixels per unit, WebP quality] */
const list = {
  sunrise: [sunrise.paintSunrise, 1, 0.68],
  "sunrise-night": [sunrise.paintNight, 1, 0.6],
  "sunrise-sun": [sunrise.paintSun, 1, 0.7],
  "sunrise-hole": [sunrise.paintSkyHole, 1, 0.5],
  ...Object.fromEntries([0, 1, 2].map((n) => [`sunrise-window-${n + 1}`, [(scale) => sunrise.paintTeamWindow(scale, n), 1.5, 0.7]])),
  "book-shut-wide": [desk.paintShutWide, 1.4, 0.68],
  "book-shut-tall": [desk.paintShutTall, 1.8, 0.64],
  "book-cover": [desk.paintCover, 1.2, 0.66],
  "book-dish": [desk.paintDish, 1.6, 0.7],
  "book-wax": [desk.paintWax, 1.6, 0.7],
  "book-flame": [desk.paintFlame, 1.6, 0.7],
  "book-quill": [desk.paintQuill, 1.6, 0.7],
};

const ask = new URLSearchParams(location.search);
for (const [name, [paint, scale, quality]] of Object.entries(list)) {
  if (ask.has("only") && ask.get("only") !== name) continue;
  const picture = document.body.appendChild(paint(scale));
  picture.id = name;
  if (!ask.has("save")) continue;
  const blob = await new Promise((done) => picture.toBlob(done, "image/webp", quality));
  await fetch(`/${name}.webp`, { method: "PUT", body: blob });
  console.log(`${name}.webp ${picture.width}x${picture.height} ${Math.round(blob.size / 1024)} KB`);
}
// Only a full run has painted the castle, whose windows are measured here.
if (ask.has("save") && !ask.has("only")) await fetch("/sunrise-windows.json", { method: "PUT", body: `${JSON.stringify(sunrise.teamWindows())}\n` });
document.title = "Done";
