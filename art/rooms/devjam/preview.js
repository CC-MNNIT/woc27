// Stacks the exported layers and moves them with the site's own numbers, in plain canvas 2D.
// ?phone for the phone's square, ?t=3 to hold one moment, ?sway=1 to shift the layers as the mouse would,
// ?strip=0,1,2 to lay several moments side by side, ?still for the finished picture.

import { devjam } from "/devjam.ts";
import { canvas } from "../../castle/tools.js";

const ask = new URLSearchParams(location.search);
const VIEW = [-40, -30, 2000, 1140];
const DEPTH = { back: -6, mid: 0, front: 14 };
const load = async (name) => {
  const image = new Image();
  image.src = `/room-devjam${name}.webp`;
  await image.decode();
  return image;
};
const [back, mid, front, parts, still] = await Promise.all(["-back", "-mid", "-front", "-parts", ""].map(load));
const layers = { back, mid, front };
const poses = devjam.parts.map(() => ({ x: 0, y: 0, turn: 0, wide: 1, tall: 1, alpha: 1 }));

function draw(c, t, sway = 0) {
  devjam.move(t, poses);
  for (const name of ["back", "mid", "front"]) {
    c.save();
    c.translate(sway * DEPTH[name], 0);
    c.drawImage(layers[name], ...VIEW);
    devjam.parts.forEach((part, i) => {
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
      c.drawImage(parts, u * parts.width, v * parts.height, w * parts.width, h * parts.height, part.at[0] - px, part.at[1] - py, part.at[2], part.at[3]);
      c.restore();
    });
    c.restore();
  }
}

const [x, y, w, h] = ask.has("phone") ? [820, 0, 1080, 1080] : [0, 0, 1920, 1080];
const moments = ask.get("strip")?.split(",").map(Number);
const page = canvas(w * (moments?.length ?? 1), h);
document.body.append(page);
const c = page.getContext("2d");
const frame = (t, at = 0) => {
  c.save();
  c.beginPath();
  c.rect(at * w, 0, w, h);
  c.clip();
  c.translate(at * w - x, -y);
  draw(c, t, ask.has("t") || moments ? Number(ask.get("sway") ?? 0) : Math.sin(t * 0.4) * Number(ask.get("sway") ?? 0));
  c.restore();
};

if (ask.has("still")) c.drawImage(still, -x, -y);
else if (moments) moments.forEach(frame);
else if (ask.has("t")) frame(Number(ask.get("t")));
else requestAnimationFrame(function loop(now) {
  frame(now / 1000);
  requestAnimationFrame(loop);
});
document.title = "Workshop, ready";
