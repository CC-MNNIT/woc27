// Stacks the exported layers on a plain canvas and moves the parts. See preview.mjs for how to open it.

import { book, turing } from "/lib/scene/rooms/turing.ts";

const VIEW = [-40, -30, 2000, 1140];
const ask = new URLSearchParams(location.search);
const [left, wide] = ask.has("phone") ? [820, 1080] : [0, 1920];
const scale = Number(ask.get("scale") ?? 1);

const load = async (name) => {
  const image = new Image();
  image.src = `/public/art/room-turing-${name}.webp`;
  await image.decode();
  return image;
};
const [back, mid, front, sheet] = await Promise.all(["back", "mid", "front", "parts"].map(load));

const canvas = document.createElement("canvas");
canvas.width = wide * scale;
canvas.height = 1080 * scale;
const c = canvas.getContext("2d");
const poses = turing.parts.map(() => ({ x: 0, y: 0, turn: 0, wide: 1, tall: 1, alpha: 1 }));

function draw(t) {
  turing.move(t, poses);
  const slide = ask.has("shift") ? Math.sin(t * 0.8) : 0;
  c.setTransform(scale, 0, 0, scale, -left * scale, 0);
  for (const [name, image, depth] of [["back", back, 5], ["mid", mid, 11], ["front", front, 20]]) {
    c.save();
    c.translate(slide * depth, slide * depth * 0.4);
    c.drawImage(image, ...VIEW);
    turing.parts.forEach((part, i) => {
      if (part.layer !== name) return;
      const p = poses[i];
      const [px, py] = part.pivot;
      const [u, v, w, h] = part.cut;
      c.save();
      c.globalAlpha = p.alpha;
      if (part.light) c.globalCompositeOperation = "lighter";
      c.translate(px + p.x, py + p.y);
      c.rotate(p.turn);
      c.scale(p.wide, p.tall);
      c.drawImage(sheet, u * sheet.width, v * sheet.height, w * sheet.width, h * sheet.height, part.at[0] - px, part.at[1] - py, part.at[2], part.at[3]);
      c.restore();
    });
    c.restore();
  }
  if (ask.has("book")) {
    c.strokeStyle = "#ffce6b";
    c.strokeRect(...book);
  }
}

document.body.append(canvas);
if (ask.has("at")) draw(Number(ask.get("at")));
else requestAnimationFrame(function next(now) {
  draw(now / 1000);
  requestAnimationFrame(next);
});
window.draw = draw;
document.title = "The library, ready";
