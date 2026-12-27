// Flying from the castle through a lit window into a room, and back out. Only transform and opacity move.

import { openBook, START } from "./book/space";
import { stage } from "./stage";

const IN_MS = 650;
const OUT_MS = 550;
/** To the book and back is walked often, so it is quicker. */
const BOOK = { in: 420, out: 300 };
const LEAVE = { in: 160, out: 260 };
const CLOSER = 10; // also in styles/walk.css

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

let flying = false;

/** Goes to a part of the page at once, and puts its address in the address bar. */
function arrive(id: string) {
  const place = document.getElementById(id)!;
  history.pushState(null, "", `#${id}`);
  place.scrollIntoView({ behavior: "instant" });
  // Keyboard and screen reader users continue from here.
  place.focus({ preventScroll: true });
  return place;
}

/** Runs `away`, hides the screen behind ink, or behind `cover`, while `change` moves the page, then runs `toward`. A click jumps to the end. */
async function throughInk(away: () => Animation[], change: () => Promise<unknown>, toward: () => Animation[], ms = { in: IN_MS, out: OUT_MS }, cover?: HTMLElement) {
  if (flying) return;
  flying = true;
  const ink = document.body.appendChild(cover ?? document.createElement("div"));
  if (!cover) ink.className = "fly-ink";
  let hurry = false;
  let running: Animation[] = [];
  const skip = () => {
    hurry = true;
    running.forEach((animation) => animation.finish());
  };
  const play = async (animations: Animation[]) => {
    running = animations;
    if (hurry) skip();
    await Promise.all(animations.map((animation) => animation.finished));
  };
  addEventListener("pointerdown", skip);
  try {
    const leaving = away();
    await play([...leaving, ink.animate({ opacity: [0, 0, 1] }, { duration: ms.in, fill: "forwards" })]);
    await change();
    // What covers the screen stays as it is until it is gone.
    leaving.forEach((animation) => !(animation.effect instanceof KeyframeEffect && ink.contains(animation.effect.target)) && animation.cancel());
    await play([...toward(), ink.animate({ opacity: [1, 0] }, { duration: ms.out, easing: "ease-out", fill: "forwards" })]);
  } finally {
    removeEventListener("pointerdown", skip);
    ink.remove();
    flying = false;
  }
}

/** Waits until a picture can be drawn, but not for long: the page must never hang on a slow connection. */
const shown = (picture: HTMLImageElement | null | undefined, atMost = 1500) =>
  Promise.race([picture?.decode().catch(() => {}), new Promise((done) => setTimeout(done, atMost))]);

/** `from` is the middle of the window, in CSS pixels within `castle`. */
export function flyIn(castle: HTMLElement, from: readonly [number, number], room: string) {
  const [x, y] = from;
  return throughInk(
    () => {
      const [right, down] = [x - castle.clientWidth / 2, y - castle.clientHeight / 2];
      const at = (left: number, top: number, scale: number) => `translate(${left}px, ${top}px) scale(${scale}) translate(${-right}px, ${-down}px)`;
      const words = castle.parentElement!.querySelector(".castle-text")!;
      return [
        words.animate({ opacity: [1, 0] }, { duration: IN_MS / 3, fill: "forwards" }),
        castle.animate({ transform: [at(right, down, 1), at(0, 0, CLOSER)] }, { duration: IN_MS, easing: "cubic-bezier(.5,0,.9,.6)", fill: "forwards" }),
      ];
    },
    () => shown(arrive(room).querySelector("img")),
    () => zoom(document.querySelector(`#${room} .room-view`), 1.14),
  );
}

/** What the renderer shows in `place` right now, lying exactly over it, or nothing if it shows something else */
function stillOf(place: HTMLElement) {
  const { host } = stage;
  const picture = host && place.contains(host) ? stage.still() : null;
  if (!host || !picture) return null;
  const { left, top, width, height } = host.getBoundingClientRect();
  picture.style.cssText = `left:${left}px;top:${top}px;width:${width}px;height:${height}px`;
  const cover = document.createElement("div");
  cover.className = "fly-still";
  cover.setAttribute("aria-hidden", "true");
  cover.append(picture);
  return { cover, picture };
}

/** The move that lays the painted book over the 3D one, when that is `near` times its full size. `origin` is the middle of the painted one. */
function ontoBook(view: HTMLElement, spot: Element, near: number) {
  const book = spot.getBoundingClientRect();
  const box = view.getBoundingClientRect();
  const [x, y] = [book.left + book.width / 2, book.top + book.height / 2];
  const open = openBook(innerWidth, innerHeight, parseFloat(getComputedStyle(document.documentElement).fontSize), near);
  return {
    origin: `${x - box.left}px ${y - box.top}px`,
    transform: `translate(${open.x - x}px, ${open.y - y}px) scale(${open.width / book.width})`,
  };
}

/** From the library down to the open book on its desk. `spot` is the book, and `go` opens its page and waits for it. */
export function flyToBook(view: HTMLElement, spot: HTMLElement, go: () => Promise<unknown>) {
  const { origin, transform } = ontoBook(view, spot, START);
  // The library stays in sight until the 3D book is there. Then one becomes the other.
  const still = stillOf(view);
  return throughInk(
    () => {
      const timing = { duration: BOOK.in, easing: "cubic-bezier(.5,0,.4,1)", fill: "forwards" } as const;
      const words = view.closest(".room")!.querySelector(".room-sheet")!;
      view.style.transformOrigin = origin;
      const moves = [words.animate({ opacity: 0 }, { duration: BOOK.in / 2.5, fill: "forwards" }), view.animate({ transform }, timing)];
      if (still) {
        still.picture.style.transformOrigin = origin;
        moves.push(still.picture.animate({ transform }, timing));
      }
      return moves;
    },
    async () => {
      await go();
      view.style.transformOrigin = ""; // the room's own moves are around its middle
    },
    () => [],
    BOOK,
    still?.cover,
  );
}

/** Resolves once the home page is on the screen again, and the room if it is in the window, or after a while without it. */
async function backIn(id: string) {
  const until = performance.now() + 1500;
  // A page Next.js keeps hidden has no boxes.
  while (!paintingOf(id)?.getClientRects().length && performance.now() < until) await new Promise(requestAnimationFrame);
  const view = inSight(id);
  if (view) await shown(view.querySelector("img"), 500);
}

const paintingOf = (id: string) => document.querySelector<HTMLElement>(`#${id} .room-view`);

/** The painting of a room, if it fills the window. Not the room: one that climbs is taller, with the painting held still inside. */
function inSight(id: string) {
  const view = paintingOf(id);
  return view?.getClientRects().length && Math.abs(view.getBoundingClientRect().top) < innerHeight / 2 ? view : null;
}

/** The way back from the book: `go` changes the page under the 3D book, then the library pulls back from the one on its desk. The reverse of flyToBook. */
export function flyFromBook(room: string, go: () => void) {
  return throughInk(
    () => [],
    async () => {
      go();
      await backIn(room);
    },
    () => {
      // People may have come from another part of the home page. That simply appears.
      const view = inSight(room);
      const spot = view?.querySelector(".room-spot");
      if (!view || !spot) return zoom(view, 1.14);
      const { origin, transform } = ontoBook(view, spot, 1);
      view.style.transformOrigin = origin;
      const back = view.animate({ transform: [transform, "none"] }, { duration: LEAVE.out + 340, easing: "cubic-bezier(.3,.2,.2,1)" });
      void back.finished.finally(() => (view.style.transformOrigin = "")).catch(() => {});
      return [back];
    },
    LEAVE,
    stillOf(document.body)?.cover,
  );
}

export function flyOut() {
  return throughInk(
    () => [],
    async () => arrive("castle"),
    () => zoom(document.querySelector(".castle-view"), 1.5),
  );
}

const zoom = (view: Element | null, from: number) =>
  view ? [view.animate({ transform: [`scale(${from})`, "none"] }, { duration: OUT_MS + 150, easing: "cubic-bezier(.1,.6,.3,1)" })] : [];
