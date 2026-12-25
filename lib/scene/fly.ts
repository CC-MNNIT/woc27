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

/** From the library down to the open book on its desk. `spot` is the book, and `go` opens its page and waits for it. */
export function flyToBook(view: HTMLElement, spot: HTMLElement, go: () => Promise<unknown>) {
  const book = spot.getBoundingClientRect();
  const room = view.getBoundingClientRect();
  const [x, y] = [book.left + book.width / 2 - room.left, book.top + book.height / 2 - room.top];
  return throughInk(
    () => {
      view.style.transformOrigin = `${x}px ${y}px`;
      const middle = `translate(${room.width / 2 - x}px, ${room.height / 2 - y}px)`;
      const large = Math.min((room.width * 0.7) / book.width, (room.height * 0.8) / book.height);
      const words = view.closest(".room")!.querySelector(".room-sheet")!;
      return [
        words.animate({ opacity: 0 }, { duration: IN_MS / 2.5, fill: "forwards" }),
        view.animate({ transform: `${middle} scale(${large})` }, { duration: IN_MS, easing: "cubic-bezier(.5,0,.8,.7)", fill: "forwards" }),
      ];
    },
    async () => {
      await go();
      view.style.transformOrigin = ""; // the room's own moves are around its middle
    },
    () => [],
  );
}

/** Resolves once the room with `id` is shown and scrolled into the window, or after a while without it. */
const backIn = (id: string) =>
  new Promise<void>((done) => {
    const until = performance.now() + 1500;
    const check = () => {
      // The painting, not the room: rooms that climb are taller than the window, with the painting held still inside.
      const view = document.querySelector(`#${id} .room-view`);
      // A page Next.js keeps hidden has no boxes; and the browser puts the scroll back a moment after it shows.
      const there = view?.getClientRects().length && Math.abs(view.getBoundingClientRect().top) < innerHeight / 2;
      if (there || performance.now() > until) done();
      else requestAnimationFrame(check);
    };
    check();
  });

/** The way back from the book: ink, `go` changes the page, then the library pulls back from the book on its desk. The reverse of flyToBook. */
export function flyFromBook(room: string, go: () => void) {
  return throughInk(
    () => [],
    async () => {
      go();
      await backIn(room);
    },
    () => {
      const view = document.querySelector<HTMLElement>(`#${room} .room-view`);
      const spot = view?.querySelector(".room-spot");
      if (!view || !spot) return zoom(view, 1.14);
      const book = spot.getBoundingClientRect();
      const box = view.getBoundingClientRect();
      const [x, y] = [book.left + book.width / 2 - box.left, book.top + book.height / 2 - box.top];
      const large = Math.min((box.width * 0.7) / book.width, (box.height * 0.8) / book.height);
      view.style.transformOrigin = `${x}px ${y}px`;
      const back = view.animate(
        { transform: [`translate(${box.width / 2 - x}px, ${box.height / 2 - y}px) scale(${large})`, "none"] },
        { duration: OUT_MS + 350, easing: "cubic-bezier(.2,.6,.3,1)" },
      );
      void back.finished.finally(() => (view.style.transformOrigin = "")).catch(() => {});
      return [back];
    },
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
