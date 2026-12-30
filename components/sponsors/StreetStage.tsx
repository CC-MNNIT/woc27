"use client";
import { useEffect, useRef } from "react";
import { glide } from "@/lib/scene/glide";
import type { Plan } from "@/lib/shop";
import { DOOR, GLOW, MAN, onRoad, part, PIECES, shares, STANDS, turns, walkerAt } from "@/lib/street";

/** Where the view goes to the window. The same as "a wide window" in styles/village.css */
const WIDE = "(min-aspect-ratio: 105/100) and (min-height: 35rem) and (min-width: 56rem) and (prefers-reduced-motion: no-preference)";
const SMALL = `(prefers-reduced-motion: no-preference) and (not (${WIDE}))`;
const LATER = 28; // on a small screen the street plays while it goes up the window, and starts when it has come up so far
const ROLLS = { from: 18, to: 60 }; // and the shutter while its upper edge goes up
const SHARP = 2; // pixels of the screen for one of the page, at most
const POSES = 7;
const CAT = { w: 130, h: 90, feet: 60, behind: 148, late: 1.5, quick: 1.6 };
const HIM = { w: 300, h: 350, feet: 120 };
const FRONT = ["shop-shutter", "shop-post", "shop-top", "shop-foot"];
// The sketch comes first, so there is a street to see while the colours are on their way.
const village = (...names: string[]) => names.map((name) => `village-${name}`);
const SKETCH = [...new Set([...village("sky-ink", "sky", "hill-ink", "hill", "hill-windows"), ...PIECES.flatMap(({ ink }) => ink ?? [])])];
const COLOUR = [...new Set([...village("spark", "lamplighter", "lamplighter-out", "cat"), ...PIECES.map(({ name }) => name)])];

type Box = { x: number; y: number; w: number; h: number };
const smooth = (k: number) => k * k * (3 - 2 * k);

/**
 * Hogsmeade, drawn on one canvas: the sketch, the light that spreads from the lantern, the lamplighter, and the way to the shop's window.
 * As pictures of the page they would each need memory of their own, enlarged, and browsers leave out what doesn't fit. It glides after the
 * page and rests when nothing moves. Then the real window (Front.tsx) takes the place of the drawn one, and its shutter rolls up.
 * Where things stand is measured on the finished street that lies unseen under it. What happens when is in lib/shop.ts.
 */
export default function StreetStage({ plan }: { plan: Plan }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const sheet = canvas.current!;
    const c = sheet.getContext("2d", { alpha: false })!;
    const section = sheet.closest<HTMLElement>(".village")!;
    const one = (name: string) => section.querySelector<HTMLElement>(name)!;
    const [street, walk, text, front, glass, shutter, shelves] = [".village-street", ".village-walk", ".village-text", ".front", ".front-glass", ".shutter", ".shop-shelves"].map(one);
    const [wide, small] = [matchMedia(WIDE), matchMedia(SMALL)];

    // unpacked once: a browser unpacks an ordinary picture again when it gets larger, and that takes longer than a frame
    const pictures = new Map<string, ImageBitmap>();
    const asked = new Set<string>();
    let gone = false;
    const load = () => {
      for (const names of [SKETCH, wide.matches ? [...COLOUR, ...FRONT] : COLOUR]) {
        const fresh = names.filter((name) => !asked.has(name));
        if (!fresh.length) continue;
        const got = fresh.map(async (name) => {
          asked.add(name);
          const picture = new Image();
          picture.src = `/art/${name}.webp`;
          await picture.decode();
          const unpacked = await createImageBitmap(picture);
          if (gone) unpacked.close();
          else pictures.set(name, unpacked);
        });
        // all are asked for at once, and painted together
        void Promise.allSettled(got).then(() => {
          if (!gone) paint();
        });
      }
    };
    const early = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || !(wide.matches || small.matches)) return;
        early.disconnect();
        load();
      },
      { rootMargin: "300%" },
    );
    early.observe(section);

    // ---- where things are, in pixels of the page

    let size = { w: 0, h: 0, sharp: 1 };
    let at = { b: 1, x: 0, ground: 0, zoom: 1, slide: 0 };
    let sky: Box, hill: Box;
    let window: Record<"top" | "glass" | "foot" | "left" | "right", Box> | null = null;
    let sign = { words: "", font: "", size: 0, color: "", space: "" };
    const measure = () => {
      load();
      const all = street.getBoundingClientRect();
      const box = (part: Element): Box => {
        const { left, top, width, height } = part.getBoundingClientRect();
        return { x: left - all.left, y: top - all.top, w: width, h: height };
      };
      const sharp = Math.min(devicePixelRatio, SHARP);
      size = { w: all.width, h: all.height, sharp };
      const [w, h] = [Math.round(all.width * sharp), Math.round(all.height * sharp)];
      if (sheet.width !== w || sheet.height !== h) [sheet.width, sheet.height] = [w, h];
      const shop = box(one(".street-shop"));
      const b = shop.w / 900;
      at = { b, x: shop.x + DOOR * b, ground: shop.y + shop.h - 20 * b, zoom: 1, slide: 0 };
      [sky, hill] = [box(one(".village-sky")), box(one(".village-hill"))];
      window = null;
      if (!wide.matches) return;
      const words = one(".front-top p");
      const style = getComputedStyle(words);
      at.zoom = Number(getComputedStyle(front).getPropertyValue("--z"));
      at.slide = Math.max(0, shelves.offsetHeight - glass.offsetHeight);
      window = { top: box(one(".front-top")), glass: box(glass), foot: box(one(".front-foot")), left: box(one(".front-post")), right: box(one(".front-post-right")) };
      sign = { words: words.textContent!, font: style.fontFamily, size: parseFloat(style.fontSize), color: style.color, space: style.letterSpacing };
    };

    // ---- the picture

    let last = { time: 0, way: 1 };
    const put = (name: string, x: number, y: number, w: number, h: number, seen = 1) => {
      const picture = pictures.get(name);
      if (seen <= 0 || !picture) return;
      c.globalAlpha = seen;
      c.drawImage(picture, x, y, w, h);
    };
    /** One of the poses that a picture has side by side. `side` is -1 if it looks the other way. */
    const pose = (name: string, which: number, { w, h, feet }: typeof HIM, x: number, y: number, unit: number, side: number, seen = 1) => {
      const picture = pictures.get(name);
      if (seen <= 0 || !picture) return;
      const from = picture.width / POSES;
      c.save();
      c.globalAlpha = seen;
      c.translate(x, y);
      c.scale(unit * side, unit);
      c.drawImage(picture, which * from, 0, from, picture.height, -feet, -h, w, h);
      c.restore();
    };
    const glow = (x: number, y: number, r: number, seen: number) => {
      if (seen <= 0) return;
      const light = c.createRadialGradient(x, y, 0, x, y, r);
      for (const [stop, color] of [[0, "255 206 107 / 0.5"], [0.28, "233 160 82 / 0.22"], [0.62, "233 160 82 / 0.07"], [1, "233 160 82 / 0"]] as const) light.addColorStop(stop, `rgb(${color})`);
      c.globalAlpha = seen;
      c.fillStyle = light;
      c.fillRect(x - r, y - r, r * 2, r * 2);
    };

    const drawSky = (time: number) => {
      c.globalAlpha = 1;
      c.fillStyle = "#1b2240"; // --dark
      c.fillRect(0, 0, size.w, size.h);
      const lit = part(time, { from: 20, to: 80 });
      c.save();
      c.beginPath();
      c.rect(sky.x, sky.y, sky.w, sky.h);
      c.clip();
      for (const [name, seen] of [["village-sky-ink", lit < 1 ? 1 : 0], ["village-sky", lit]] as const) {
        const picture = pictures.get(name);
        if (!picture) continue;
        const k = Math.max(sky.w / picture.width, sky.h / picture.height);
        const [w, h] = [picture.width * k, picture.height * k];
        put(name, sky.x + (sky.w - w) * 0.46, sky.y + sky.h - h, w, h, seen);
      }
      const dark = c.createLinearGradient(0, 0, 0, 144);
      dark.addColorStop(0, "#1b2240");
      dark.addColorStop(1, "rgb(27 34 64 / 0)");
      c.globalAlpha = 1;
      c.fillStyle = dark;
      c.fillRect(0, 0, size.w, 144);
      c.restore();
    };

    const drawHill = (time: number, near: number, way: number) => {
      const { x, y, w, h } = hill;
      const { castle, down } = plan;
      c.save();
      const [ox, oy, grown] = [x + w * 0.4, y + h * 0.8, 1 + 0.35 * near];
      c.translate(ox, oy);
      c.scale(grown, grown);
      c.translate(-ox, -oy);
      const lit = part(time, { from: castle, to: castle + 30 });
      if (lit < 1) put("village-hill-ink", x, y, w, h);
      put("village-hill", x, y, w, h, lit);
      put("village-hill-windows", x, y, w, h, part(time, { from: castle, to: castle + 7 }));
      turns.forEach(([tx, ty], i) => {
        const from = down.from + shares[i] * (down.to - down.from);
        put("village-spark", x + (tx / 100) * w - w * 0.046, y + (ty / 100) * h - w * 0.046, w * 0.092, w * 0.092, part(time, { from, to: from + 4 }));
      });
      const share = part(time, down);
      if (share > 0 && share < 1) {
        const him = onRoad(share);
        const unit = ((w * 0.105) / HIM.w) * him.size;
        const [px, py] = [x + (him.x / 100) * w, y + (him.y / 100) * h];
        const seen = Math.min(1, share * 20, (1 - share) * 14);
        pose("village-lamplighter", Math.floor(share * 72) % 6, HIM, px, py + 12 * unit, unit, way < 0 ? -him.side : him.side, seen);
      }
      c.restore();
    };

    const drawStreet = (time: number, near: number, way: number) => {
      const { b, x, ground, zoom } = at;
      const s = 1 + (zoom - 1) * near;
      c.save();
      // the shop's doorstep goes to the middle of the window's lower edge, and everything grows around it
      c.translate(x + (size.w / 2 - x) * near, ground + (size.h - ground) * near);
      c.scale(s * b, s * b);
      const left = -(x + (size.w / 2 - x) * near) / (s * b);
      const right = left + size.w / (s * b);
      for (const piece of PIECES) {
        const { name, ink, after = 0, takes = 4, w, h, passing } = piece;
        const px = piece.x - DOOR - w / 2;
        if (px > right || px + w < left) continue;
        const from = plan.lights + after;
        const lit = part(time, { from, to: from + takes });
        const py = -piece.y - h;
        if (ink && (time < plan.lights + (piece.hidden ?? after + takes) || !pictures.has(name))) put(ink, px, py, w, h);
        if (passing && time > plan.lights + 11) continue;
        if (!piece.glow) put(name, px, py, w, h, lit);
        else {
          const k = 0.2 + 0.8 * lit;
          put(name, px + (w * (1 - k)) / 2, py + h * (1 - piece.glow) * (1 - k), w * k, h * k, lit);
        }
      }
      const caught = part(time, { from: plan.lights, to: plan.lights + 6 });
      glow(GLOW.x - DOOR, -GLOW.y, GLOW.r * (0.2 + 0.8 * caught), caught);

      const cat = walkerAt(time, plan, CAT.late, CAT.quick);
      const him = walkerAt(time, plan);
      const side = -way || -1;
      if (cat) pose("village-cat", cat.pose, CAT, STANDS + CAT.behind * MAN - 40 - DOOR + cat.x, 34 * MAN, MAN, cat.walks ? side : -1, cat.seen);
      if (him) pose(him.flame ? "village-lamplighter" : "village-lamplighter-out", him.pose, HIM, STANDS - DOOR + him.x, 26 * MAN, MAN, him.walks ? side : -1, him.seen);
      c.restore();
    };

    /** The window from near by with its shutter down, over the one in the painting. At the end it lies where the page has it. */
    const drawFront = (time: number, near: number) => {
      const seen = part(time, { from: plan.near.from, to: plan.near.from + 10 });
      if (!window || !seen) return;
      const s = (1 + (at.zoom - 1) * near) / at.zoom;
      c.save();
      c.translate(at.x + (size.w / 2 - at.x) * near, at.ground + (size.h - at.ground) * near);
      c.scale(s, s);
      c.translate(-size.w / 2, -size.h);
      const lay = (name: string, { x, y, w, h }: Box) => put(name, x, y, w, h, seen);
      lay("shop-shutter", window.glass);
      lay("shop-post", window.left);
      lay("shop-post", window.right);
      lay("shop-foot", window.foot);
      lay("shop-top", window.top);
      const { top } = window;
      c.fillStyle = sign.color;
      c.font = `400 ${sign.size}px ${sign.font}`;
      c.letterSpacing = sign.space;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(sign.words, top.x + top.w / 2, top.y + top.h * 0.705);
      c.restore();
    };

    const paint = () => {
      if (!size.w) return;
      const { time, way } = last;
      const near = wide.matches ? smooth(part(time, plan.near)) : 0;
      c.setTransform(size.sharp, 0, 0, size.sharp, 0, 0);
      drawSky(time);
      drawHill(time, near, way);
      drawStreet(time, near, way);
      drawFront(time, near);
    };

    // ---- what the page itself moves

    const roll = (open: number) => {
      shutter.style.transform = `translateY(${-101 * open}%)`;
      shutter.style.visibility = open === 1 ? "hidden" : "";
    };
    const clear = () => {
      for (const { style } of [text, front, shutter, shelves]) style.transform = style.opacity = style.visibility = "";
      section.removeAttribute("data-far");
    };
    const { near } = plan;
    let seen = "";
    const rest = glide(section, {
      media: wide,
      margin: "100%",
      measure,
      goal: () => Math.min(plan.stay, Math.max(0, (-walk.getBoundingClientRect().top / innerHeight) * 100)),
      draw: (time, way) => {
        // the real window lies where the drawn one is, so only the snow before it fades
        section.toggleAttribute("data-far", time <= near.to);
        front.style.opacity = String(part(time, { from: near.to, to: plan.opens.from }));
        text.style.opacity = String(1 - part(time, { from: near.from, to: near.from + 9 }));
        roll(smooth(part(time, plan.opens)));
        shelves.style.transform = at.slide ? `translateY(${-at.slide * smooth(plan.slide.to > plan.slide.from ? part(time, plan.slide) : 0)}px)` : "";
        // once we are at the window, nothing in the street moves
        const now = `${Math.min(time, near.to)} ${time < plan.leaves.to ? way : 1} ${size.w} ${size.h}`;
        last = { time: Math.min(time, near.to), way };
        if (now !== seen) paint();
        seen = now;
      },
      clear,
    });
    const restSmall = glide(street, {
      media: small,
      margin: "60%",
      measure,
      goal: () => Math.min(plan.near.to, Math.max(0, 100 - (street.getBoundingClientRect().top / innerHeight) * 100 - LATER)),
      draw: (time, way) => {
        last = { time, way };
        paint();
      },
      clear: () => {},
    });
    const restShutter = glide(front, {
      media: small,
      margin: "20%",
      goal: () => Math.min(100, Math.max(0, 100 - (glass.getBoundingClientRect().top / innerHeight) * 100)),
      draw: (time) => roll(smooth(part(time, ROLLS))),
      clear,
    });
    return () => {
      gone = true;
      for (const picture of pictures.values()) picture.close();
      early.disconnect();
      rest();
      restSmall();
      restShutter();
      clear();
    };
  }, [plan]);

  return <canvas ref={canvas} className="village-stage" aria-hidden="true" />;
}
