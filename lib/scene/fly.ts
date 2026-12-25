// Flying from the castle through a lit window into a room, and back out. Only transform and opacity move.

const IN_MS = 650;
const OUT_MS = 550;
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

/** Runs `away`, hides the screen behind ink while `change` moves the page, then runs `toward`. A click jumps to the end. */
async function throughInk(away: () => Animation[], change: () => Promise<unknown>, toward: () => Animation[]) {
  if (flying) return;
  flying = true;
  const ink = document.body.appendChild(document.createElement("div"));
  ink.className = "fly-ink";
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
    await play([...leaving, ink.animate({ opacity: [0, 0, 1] }, { duration: IN_MS, fill: "forwards" })]);
    await change();
    leaving.forEach((animation) => animation.cancel());
    await play([...toward(), ink.animate({ opacity: [1, 0] }, { duration: OUT_MS, easing: "ease-out", fill: "forwards" })]);
  } finally {
    removeEventListener("pointerdown", skip);
    ink.remove();
    flying = false;
  }
}

/** Waits until a picture can be drawn, but not for long: the page must never hang on a slow connection. */
const shown = (picture: HTMLImageElement | null) =>
  Promise.race([picture?.decode().catch(() => {}), new Promise((done) => setTimeout(done, 1500))]);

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

export function flyOut() {
  return throughInk(
    () => [],
    async () => arrive("castle"),
    () => zoom(document.querySelector(".castle-view"), 1.5),
  );
}

const zoom = (view: Element | null, from: number) =>
  view ? [view.animate({ transform: [`scale(${from})`, "none"] }, { duration: OUT_MS + 150, easing: "cubic-bezier(.1,.6,.3,1)" })] : [];
