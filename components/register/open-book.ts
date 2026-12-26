import { flushSync } from "react-dom";
import { focusStep } from "@/lib/registration/open";
import { setSaved } from "@/lib/registration/saved";
import { calm } from "@/lib/scene/fly";
import { play } from "@/lib/sound";

// The shut book turns into the open one. The form is on the page, with the focus, from the first moment.
// What moves on top of it is a copy of the shut book, which fades, and a cover, which swings open.

/** Where the leather is in the picture of the shut book: its left edge, top and width, as parts of the picture. */
const LEATHER = { wide: [0.03, 0.02, 0.67], tall: [0.03, 0.02, 0.88] };
const OPEN_MS = 750;
/** How long the halves of the seal fall before the book opens. */
export const CRACK_MS = 480;

export function openBook(shut: HTMLElement) {
  const from = shut.getBoundingClientRect();
  const ghost = shut.cloneNode(true) as HTMLElement;
  flushSync(() => setSaved({ opened: true }));
  focusStep();

  const book = document.querySelector<HTMLElement>("#register .book");
  if (!book || calm()) return;
  play("page");

  // focusStep may scroll in the next frame. Both move together, so the places stay right.
  const to = book.getBoundingClientRect();
  const [x, y, width] = LEATHER[matchMedia("(max-width: 54rem)").matches ? "tall" : "wide"];
  const scale = (from.width * width) / to.width;
  const start = `translate(${from.left + from.width * x - to.left}px, ${from.height * y}px) scale(${scale})`;

  const cover = document.createElement("div");
  cover.className = "book-cover";
  cover.setAttribute("aria-hidden", "true");
  book.append(cover);

  ghost.classList.add("shut-ghost");
  ghost.style.setProperty("--fallen", `-${CRACK_MS}ms`); // the halves go on falling
  ghost.inert = true;
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, { left: `${book.offsetLeft + from.left - to.left}px`, top: `${book.offsetTop}px`, width: `${from.width}px`, height: `${from.height}px` });
  book.after(ghost);

  const clear = (element: Element) => () => element.remove();
  const swing = "perspective(2600px) rotateY";
  book.animate([{ transform: start, transformOrigin: "0 0" }, { transform: "none", transformOrigin: "0 0" }], { duration: OPEN_MS, easing: "cubic-bezier(.3,.05,.25,1)" });
  ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, easing: "ease-in", fill: "forwards" }).finished.then(clear(ghost), clear(ghost));
  cover
    .animate([{ transform: `${swing}(0deg)` }, { opacity: 1, offset: 0.8 }, { transform: `${swing}(-100deg)`, opacity: 0 }], { delay: 160, duration: OPEN_MS, easing: "cubic-bezier(.45,.05,.55,.95)", fill: "both" })
    .finished.then(clear(cover), clear(cover));
}

const PORTAL_MS = 900;

/**
 * Plays a book-opening and enlarging transition from the shut book's leather rect
 * until its parchment fills the screen, then invokes `onDone` to navigate.
 * Returns a cleanup function that removes the overlay immediately.
 */
export function openBookToPage(shut: HTMLElement, onDone: () => void): () => void {
  if (calm()) {
    onDone();
    return () => {};
  }

  play("page");

  const from = shut.getBoundingClientRect();
  const [x, y, widthPart] = LEATHER[matchMedia("(max-width: 54rem)").matches ? "tall" : "wide"];
  const left = from.left + from.width * x;
  const top = from.top + from.height * y;
  const width = from.width * widthPart;
  const height = from.height * 0.92;

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  // End slightly larger than the viewport so the parchment covers edge-to-edge.
  const endScale = Math.max(vw / width, vh / height) * 1.12;
  const endLeft = (vw - width * endScale) / 2;
  const endTop = (vh - height * endScale) / 2;
  const dx = endLeft - left;
  const dy = endTop - top;

  const stage = document.createElement("div");
  stage.className = "book-portal-stage";
  stage.setAttribute("aria-hidden", "true");

  const backdrop = document.createElement("div");
  backdrop.className = "book-portal-backdrop";

  const portal = document.createElement("div");
  portal.className = "book-portal";
  Object.assign(portal.style, {
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
    transformOrigin: "0 0",
  });

  const spread = document.createElement("div");
  spread.className = "book-portal-spread";

  const cover = document.createElement("div");
  cover.className = "book-portal-cover";

  portal.append(spread, cover);
  stage.append(backdrop, portal);
  document.body.append(stage);

  let finished = false;
  let removeTimer: ReturnType<typeof setTimeout> | undefined;
  const cleanup = () => {
    clearTimeout(removeTimer);
    stage.remove();
  };

  backdrop.animate(
    [{ opacity: 0 }, { opacity: 1 }],
    { duration: PORTAL_MS * 0.65, easing: "ease-out", fill: "forwards" },
  );

  // Fade the original shut book out quickly underneath the flying portal copy.
  const ghostAnim = shut.animate(
    [{ opacity: 1 }, { opacity: 0 }],
    { duration: 220, easing: "ease-in", fill: "forwards" },
  );

  const swing = "perspective(2600px) rotateY";
  cover.animate(
    [
      { transform: `${swing}(0deg)`, opacity: 1 },
      { opacity: 1, offset: 0.72 },
      { transform: `${swing}(-112deg)`, opacity: 0 },
    ],
    { duration: PORTAL_MS * 0.78, easing: "cubic-bezier(.42,.04,.58,.96)", fill: "forwards" },
  );

  const zoom = portal.animate(
    [
      { transform: "translate(0px, 0px) scale(1)" },
      { transform: `translate(${dx}px, ${dy}px) scale(${endScale})` },
    ],
    { delay: 80, duration: PORTAL_MS - 80, easing: "cubic-bezier(.32,.05,.2,1)", fill: "forwards" },
  );

  zoom.finished
    .then(() => {
      if (finished) return;
      finished = true;
      onDone();
      // Keep the parchment overlay briefly while Next.js swaps in /dashboard, then fade it out cleanly.
      stage
        .animate([{ opacity: 1 }, { opacity: 0 }], { delay: 220, duration: 280, easing: "ease-out", fill: "forwards" })
        .finished.then(() => {
          ghostAnim.cancel();
          cleanup();
        }, () => {
          ghostAnim.cancel();
          cleanup();
        });
    })
    .catch(() => {
      ghostAnim.cancel();
      cleanup();
    });

  // Safety net in case the animation promise never settles.
  removeTimer = setTimeout(() => {
    if (!finished) {
      finished = true;
      onDone();
    }
    ghostAnim.cancel();
    cleanup();
  }, PORTAL_MS + 1400);

  return () => {
    finished = true;
    ghostAnim.cancel();
    cleanup();
  };
}
