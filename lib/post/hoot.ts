// The big owl is greeted: it ruffles its feathers, opens its eyes wide and hoots.

import { play } from "@/lib/sound";

const LONG = 1500; // ms

/** Its ruffled feathers are only loaded when somebody greets it. Where they lie: art/post/post.js, on a sheet of 330 x 490. */
function feathers(owl: HTMLElement) {
  const there = owl.querySelector<HTMLImageElement>(".owl-ruffled");
  if (there) return there;
  const picture = new Image();
  picture.className = "owl-ruffled";
  picture.alt = "";
  picture.src = "/art/post/owl-ruffled.webp";
  Object.assign(picture.style, { left: `${(34 / 330) * 100}%`, top: `${(160 / 490) * 100}%`, width: `${(264 / 330) * 100}%`, height: `${(270 / 490) * 100}%` });
  owl.querySelector(".owl-wings")!.after(picture);
  return picture;
}

export async function hoot(owlery: HTMLElement) {
  play("owl");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const owl = owlery.querySelector<HTMLElement>(".post-owl")!;
  const picture = feathers(owl);
  await picture.decode().catch(() => {});
  const [head, lids] = [owl.querySelector(".owl-turn")!, owl.querySelector(".owl-lids")!];
  for (const part of [picture, head, lids]) for (const move of part.getAnimations()) if (move.id === "hoot") move.cancel();
  const move = (part: Element, frames: Keyframe[]) => part.animate(frames, { id: "hoot", duration: LONG, easing: "ease-in-out" });
  move(picture, [
    { opacity: 0, transform: "scale(0.84, 0.94)" },
    { opacity: 1, transform: "scale(0.92, 0.97)", offset: 0.06 },
    { opacity: 1, transform: "scale(1.06, 1.02)", offset: 0.2 },
    { opacity: 1, transform: "scale(1, 1)", offset: 0.34 },
    { opacity: 1, transform: "scale(1.08, 1.03)", offset: 0.52 },
    { opacity: 1, transform: "scale(1.01, 1)", offset: 0.8 },
    { opacity: 1, transform: "scale(0.92, 0.97)", offset: 0.94 },
    { opacity: 0, transform: "scale(0.84, 0.94)" },
  ]);
  // `translate`, because gaze.ts turns the head with `transform`
  move(head, [{ translate: "0 0" }, { translate: "0 -1%", offset: 0.08 }, { translate: "0 3.4%", offset: 0.2 }, { translate: "0 1%", offset: 0.34 }, { translate: "0 4%", offset: 0.52 }, { translate: "0 1.6%", offset: 0.8 }, { translate: "0 0" }]);
  move(lids, [{ opacity: 1 }, { opacity: 0, offset: 0.08 }, { opacity: 0, offset: 0.88 }, { opacity: 1 }]);
}
