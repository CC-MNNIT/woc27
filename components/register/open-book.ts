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
