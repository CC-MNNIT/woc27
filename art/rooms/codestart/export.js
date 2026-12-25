// Paints every layer and part of the duelling hall once and saves them to public/art.
// It also writes down where the parts are: copy those numbers into lib/scene/rooms/codestart.ts.

import { CANDLES, paintCandle, paintHalo, paintPanes, paintSpill } from "./candles.js";
import { paintFront } from "./front.js";
import { paintBack, windows } from "./hall.js";
import { VIEW } from "./space.js";
import { paintMid } from "./stage.js";
import { onPaper, wet } from "./wet.js";

const log = document.querySelector("pre");
const round = (n, k = 1) => Math.round(n * 10 ** k) / 10 ** k;
const dry = new URLSearchParams(location.search).has("dry");

async function save(name, picture, quality) {
  const blob = await new Promise((done) => picture.toBlob(done, "image/webp", quality));
  if (!dry) await fetch(`/${name}.webp`, { method: "PUT", body: blob });
  log.textContent += `// ${name}.webp ${picture.width}x${picture.height} ${Math.round(blob.size / 1024)} KB\n`;
}

const SCALE = 1.1;
const back = wet(paintBack(1.5), SCALE);
const mid = wet(paintMid(1.5), SCALE);
const front = wet(paintFront(1.5), SCALE);

// ---- parts: [name, picture, box on the page, layer, pivot, light] ------------------------------

const crop = (L, box, scale) => {
  const k = L.color.width / 1920;
  const f = 1080 / VIEW[3];
  const c = document.createElement("canvas");
  c.width = Math.ceil(box[2] * scale);
  c.height = Math.ceil(box[3] * scale);
  c.getContext("2d").drawImage(L.color, (box[0] - VIEW[0]) * f * k, (box[1] - VIEW[1]) * f * k, box[2] * f * k, box[3] * f * k, 0, 0, c.width, c.height);
  return c;
};
const parts = [];
windows.forEach((o, i) => {
  const { L, box } = paintPanes(o, 1.5);
  parts.push({ name: `storm ${i + 1}`, picture: crop(L, box, 0.6), box, layer: "back", pivot: [box[0], box[1]], light: true });
});
{
  const { L, box } = paintSpill(1.5);
  parts.push({ name: "storm on the stage", picture: crop(L, box, 0.4), box, layer: "mid", pivot: [box[0], box[1]], light: true });
}
const halo = paintHalo(150);
const painted = CANDLES.map((c) => ({ c, ...paintCandle(c, 2) }));
for (const { c, flames } of painted) {
  const x = flames.reduce((s, f) => s + f[0], 0) / flames.length;
  const y = flames.reduce((s, f) => s + f[1], 0) / flames.length;
  const r = (c.hoop ? 1.35 : 1.05) * c.px;
  parts.push({ name: `light of ${c.id}`, picture: halo, box: [x - r, y - r, r * 2, r * 2], layer: "mid", pivot: c.top, light: true });
}
for (const { c, L, box } of painted) parts.push({ name: c.id, picture: wet(L, 1.35, { view: box, loose: 0.15, edge: 0.8 }), box, layer: "mid", pivot: c.top });

// side by side in rows, tallest first
const WIDE = 760;
const GAP = 4;
const spots = new Map();
let x = GAP;
let y = GAP;
let row = 0;
for (const p of [...new Set(parts.map((q) => q.picture))].sort((a, b) => b.height - a.height)) {
  if (x + p.width + GAP > WIDE) {
    x = GAP;
    y += row + GAP;
    row = 0;
  }
  spots.set(p, [x, y]);
  x += p.width + GAP;
  row = Math.max(row, p.height);
}
const sheet = document.createElement("canvas");
sheet.width = WIDE;
sheet.height = y + row + GAP;
const s = sheet.getContext("2d");
for (const [p, [px, py]] of spots) s.drawImage(p, px, py);

// ---- the finished picture ----------------------------------------------------------------------

const CALM = 0.3; // how bright the storm is between two swells
const whole = document.createElement("canvas");
whole.width = 1920;
whole.height = 1080;
const w = whole.getContext("2d");
for (const [name, picture] of [["back", back], ["mid", mid], ["front", front]]) {
  w.drawImage(picture, ...VIEW);
  for (const p of parts) {
    if (p.layer !== name) continue;
    w.globalCompositeOperation = p.light ? "lighter" : "source-over";
    w.globalAlpha = p.name.startsWith("storm") ? CALM : 1;
    w.drawImage(p.picture, ...p.box);
  }
  w.globalAlpha = 1;
  w.globalCompositeOperation = "source-over";
}

const q = (k, d) => Number(new URLSearchParams(location.search).get(k) ?? d);
await save("room-codestart-back", back, q("back", 0.72));
await save("room-codestart-mid", mid, q("mid", 0.48));
await save("room-codestart-front", front, q("front", 0.6));
await save("room-codestart-parts", sheet, q("parts", 0.68));
await save("room-codestart", onPaper(whole), q("whole", 0.6));

for (const p of parts) {
  const [cx, cy] = spots.get(p.picture);
  const cut = [cx / sheet.width, cy / sheet.height, p.picture.width / sheet.width, p.picture.height / sheet.height].map((n) => round(n, 5));
  log.textContent += `  // ${p.name}\n  { layer: "${p.layer}", at: [${p.box.map((n) => round(n)).join(", ")}], cut: [${cut.join(", ")}], pivot: [${[...p.pivot].map((n) => round(n)).join(", ")}]${p.light ? ", light: true" : ""} },\n`;
}
document.body.append(whole);
document.title = "Exported";
