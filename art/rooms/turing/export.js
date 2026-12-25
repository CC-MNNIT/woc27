// Paints the library once and saves it to public/art. Paper grain is left out: the site adds it.
// Run `node art/serve.mjs`, then open http://localhost:4110/rooms/turing/export.html
// The numbers it prints belong in lib/scene/rooms/turing.ts.

import { finish, VIEW } from "./brush.js";
import { bookBox } from "./desk.js";
import { gears } from "./machine.js";
import { compose, GLOW, LAYERS, paintGlow, paintPart, PARTS } from "./room.js";
import { canvas } from "../../castle/tools.js";
import { MACHINE } from "./space.js";

const log = document.querySelector("pre");
const say = (text) => (log.textContent += `${text}\n`);

async function save(name, picture, quality) {
  const blob = await new Promise((done) => picture.toBlob(done, "image/webp", quality));
  await fetch(`/${name}.webp`, { method: "PUT", body: blob });
  say(`${name}.webp ${picture.width}x${picture.height} ${(blob.size / 1000).toFixed(1)} KB`);
}

for (const [name, quality] of [["back", 0.8], ["mid", 0.75], ["front", 0.8]]) {
  await save(`room-turing-${name}`, finish(LAYERS[name].paint(1.5), 1.1, LAYERS[name].look), quality);
}

// Parts lie side by side, with room between them. The glow is soft, so it needs few pixels.
const GAP = 6;
const SCALE = 1.2;
const slots = [];
let x = GAP;
let y = GAP;
let tall = 0;
const wide = 830;
for (const part of [...PARTS, { name: "light on the book", at: GLOW, pivot: [GLOW[0] + GLOW[2] / 2, GLOW[1] + GLOW[3] / 2], glow: 0.3 }]) {
  const k = part.glow ?? SCALE;
  const [w, h] = [Math.round(part.at[2] * k), Math.round(part.at[3] * k)];
  if (x + w + GAP > wide) {
    x = GAP;
    y += tall + GAP;
    tall = 0;
  }
  slots.push({ part, x, y, w, h, k });
  x += w + GAP;
  tall = Math.max(tall, h);
}
const sheet = canvas(wide, y + tall + GAP);
const g = sheet.getContext("2d");
for (const s of slots) g.drawImage(s.part.glow ? paintGlow(s.k) : paintPart(s.part, s.k), s.x, s.y, s.w, s.h);
await save("room-turing-parts", sheet, 0.66);

const picture = canvas(1920, 1080);
compose(picture.getContext("2d"), ["back", "mid", "gears", "glow", "front"], [0, 0, 1920, 1080], 1, 0.45);
await save("room-turing", picture, 0.72);

const round = (n) => Math.round(n * 100) / 100;
const list = (a) => `[${a.map(round).join(", ")}]`;
say(`\nsheet ${sheet.width} x ${sheet.height}, layers ${list(VIEW)}`);
for (const s of slots) say(`${s.part.name}: at ${list(s.part.at)}, cut ${list([s.x, s.y, s.w, s.h])}, pivot ${list(s.part.pivot)}`);
say(`book ${list(bookBox)}`);
say(`machine ${list([MACHINE.x0 - 40, MACHINE.top - 66, Math.max(...gears.map((w) => w.x + w.r)) - MACHINE.x0 + 50, MACHINE.foot - MACHINE.top + 66])}`);
document.title = "Exported";
