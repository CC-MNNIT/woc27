// Paints the workshop once and saves it to public/art. Prints the numbers that lib/scene/rooms/devjam.ts needs.
// Paper grain is left out of the layers: the site adds it. Only the finished picture has it painted in.

import { devjam } from "/devjam.ts";
import { canvas, mix } from "../../castle/tools.js";
import { at, develop, roomLayer } from "./brush.js";
import { paintPuff, paintWing } from "./machine.js";
import { FIRE, paintBack, paintFront, paintMid } from "./room.js";

const log = document.querySelector("pre");
const PAINT = 1.6;
const SCALE = 1.12;

async function save(name, picture, quality) {
  const blob = await new Promise((done) => picture.toBlob(done, "image/webp", quality));
  await fetch(`/${name}.webp`, { method: "PUT", body: blob });
  log.textContent += `${name}.webp ${picture.width}x${picture.height} ${Math.round(blob.size / 1024)} KB\n`;
}

const start = performance.now();
const back = paintBack(PAINT);
const mid = paintMid(PAINT);
const front = paintFront(PAINT);
const wings = [paintWing(PAINT, -1), paintWing(PAINT, 1)];

await save("room-devjam-back", develop(back, SCALE), 0.62);
await save("room-devjam-mid", develop(mid, SCALE), 0.52);
await save("room-devjam-front", develop(front, SCALE), 0.6);

// ---- the moving parts, packed side by side ------------------------------------------------------

const puffs = roomLayer(PAINT, 90);
const smoke = [["#79b8a4", "#3f8078"], ["#82b3ac", "#4f7c8a"], ["#a283b4", "#69508c"], ["#b18fb4", "#7b588e"]].map(([col, rim], i) => {
  const [x, y] = [160 + i * 260, 160];
  paintPuff(puffs, x, y, 84, col, mix(rim, "#2a2440", 0.2), 2.6 * PAINT);
  return [x - 125, y - 125, 250, 250];
});

const cells = [
  { name: "farWing", L: wings[0].L, area: wings[0].area, scale: 1.05 },
  { name: "nearWing", L: wings[1].L, area: wings[1].area, scale: 1.05 },
  ...smoke.map((area, i) => ({ name: `smoke${i}`, L: puffs, area, scale: 0.6, look: { loose: 1.9, edge: 1.2 } })),
];
const GAP = 8;
const pictures = cells.map((c) => develop(c.L, c.scale, c.area, c.look));
const wingsWide = pictures[0].width + pictures[1].width + GAP;
const wingsTall = Math.max(pictures[0].height, pictures[1].height);
const sheet = canvas(wingsWide, wingsTall + GAP + pictures[2].height);
const S = sheet.getContext("2d");
let x = 0;
let y = 0;
const cuts = {};
pictures.forEach((p, i) => {
  if (i === 2) [x, y] = [0, wingsTall + GAP];
  S.drawImage(p, x, y);
  cuts[cells[i].name] = [x / sheet.width, y / sheet.height, p.width / sheet.width, p.height / sheet.height].map((n) => Math.round(n * 1e5) / 1e5);
  x += p.width + GAP;
});
await save("room-devjam-parts", sheet, 0.66);

// ---- the finished picture: the room at one moment of its movement -------------------------------

const done = canvas(1920, 1080);
const D = done.getContext("2d");
const page = [0, 0, 1920, 1080];
const poses = devjam.parts.map(() => ({ x: 0, y: 0, turn: 0, wide: 1, tall: 1, alpha: 1 }));
devjam.move(2, poses);
D.drawImage(develop(back, 1, page, {}, 0.5), 0, 0);
D.drawImage(develop(mid, 1, page, {}, 0.5), 0, 0);
devjam.parts.forEach(({ at: [px, py, w, h], cut, pivot }, i) => {
  const p = poses[i];
  const wing = wings[i - (devjam.parts.length - 2)];
  D.save();
  D.globalAlpha = p.alpha;
  D.translate(pivot[0] + p.x, pivot[1] + p.y);
  D.rotate(p.turn);
  D.scale(p.wide, p.tall);
  D.translate(-pivot[0], -pivot[1]);
  if (wing) D.drawImage(develop(wing.L, 1, wing.area, {}, 0.5), wing.area[0], wing.area[1]);
  else D.drawImage(sheet, cut[0] * sheet.width, cut[1] * sheet.height, cut[2] * sheet.width, cut[3] * sheet.height, px, py, w, h);
  D.restore();
});
D.drawImage(develop(front, 1, page, {}, 0.5), 0, 0);
await save("room-devjam", done, 0.5);

// ---- the numbers for the site -------------------------------------------------------------------

const fire = at(...FIRE).map(Math.round);
const order = [...Array(6).keys()].map((i) => cuts[`smoke${2 + (i % 2)}`]).concat([...Array(6).keys()].map((i) => cuts[`smoke${i % 2}`]), [cuts.farWing, cuts.nearWing]);
const right = devjam.parts.length === order.length && devjam.parts.every((p, i) => `${p.cut}` === `${order[i]}` && `${p.pivot}` === `${wings[i - 12]?.pivot ?? fire}` && (i < 12 || `${p.at}` === `${wings[i - 12].area}`));
log.textContent += `${JSON.stringify({ fire, wings: wings.map((w) => ({ at: w.area, pivot: w.pivot })), cuts })}\n`;
log.textContent += right ? "devjam.ts matches\n" : "devjam.ts HAS OLD NUMBERS: copy the ones above\n";
log.textContent += `${Math.round(performance.now() - start)} ms\nDone\n`;
document.title = "Exported";
