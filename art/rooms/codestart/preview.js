// Plays the exported room with plain canvas 2D. The movement is the site's own file: room.txt is a link to
// lib/scene/rooms/codestart.ts, and only its few type notes are taken off before it runs. "pictures" links to public/art.

import { VIEW } from "./space.js";

const ask = new URLSearchParams(location.search);
const source = (await (await fetch("room.txt")).text())
  .replace(/^import type .*$/m, "")
  .replace(": readonly Part[]", "")
  .replace(": Room", "")
  .replace("(t: number)", "(t)")
  .replaceAll(" as const", "");
const { codestart: room } = await import(URL.createObjectURL(new Blob([source], { type: "text/javascript" })));

const load = async (name) => {
  const image = new Image();
  image.src = `pictures/room-codestart-${name}.webp`;
  await image.decode();
  return image;
};
const [back, mid, front, sheet] = await Promise.all(["back", "mid", "front", "parts"].map(load));
const layers = { back, mid, front };
const reach = { back: 4, mid: 10, front: 20 };

const canvas = document.querySelector("canvas");
if (ask.has("phone")) canvas.width = 1080;
const c = canvas.getContext("2d");
const poses = room.parts.map(() => ({ x: 0, y: 0, turn: 0, wide: 1, tall: 1, alpha: 1 }));

function draw(t) {
  room.move(t, poses);
  const shift = Number(ask.get("shift") ?? 0);
  for (const name of ["back", "mid", "front"]) {
    const dx = shift * reach[name] - (ask.has("phone") ? 820 : 0);
    c.setTransform(1, 0, 0, 1, dx, 0);
    c.drawImage(layers[name], ...VIEW);
    room.parts.forEach((p, i) => {
      if (p.layer !== name) return;
      const o = poses[i];
      const [px, py] = p.pivot;
      c.setTransform(1, 0, 0, 1, dx + px + o.x, py + o.y);
      c.rotate(o.turn);
      c.scale(o.wide, o.tall);
      c.globalAlpha = o.alpha;
      c.globalCompositeOperation = p.light ? "lighter" : "source-over";
      const [u, v, w, h] = p.cut;
      c.drawImage(sheet, u * sheet.width, v * sheet.height, w * sheet.width, h * sheet.height, p.at[0] - px, p.at[1] - py, p.at[2], p.at[3]);
    });
    c.globalAlpha = 1;
    c.globalCompositeOperation = "source-over";
  }
}

if (ask.has("t")) draw(Number(ask.get("t")));
else requestAnimationFrame(function next(now) {
  draw(now / 1000);
  requestAnimationFrame(next);
});
window.draw = draw;
document.title = "Duelling hall, ready";
