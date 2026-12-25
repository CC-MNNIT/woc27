import { calm } from "@/lib/scene/fly";
import { play } from "@/lib/sound";

// A page of the book turns when the form goes to another step. The real page changes at once, and has the focus at once.
// What turns is a copy that can't be clicked, typed in or read out, and any key or click takes it away.

const TURN_MS = 380;
let stop = () => {};

/** Call it just before the form changes. `page` is the page that is about to change. */
export function turnPage(page: HTMLElement | null, forward: boolean) {
  stop();
  if (!page?.parentElement || calm()) return;
  try {
    play("page");
    turn(page, page.parentElement, forward);
  } catch {
    stop(); // only decoration: the form goes on without it
  }
}

function turn(page: HTMLElement, book: HTMLElement, forward: boolean) {
  const old = copyOf(page);
  const leaves = [old];
  const ended = new AbortController();
  let frame = 0;
  stop = () => {
    ended.abort();
    cancelAnimationFrame(frame);
    leaves.forEach((leaf) => leaf.remove());
    stop = () => {};
  };
  for (const kind of ["pointerdown", "keydown", "wheel", "touchmove"]) addEventListener(kind, () => stop(), { signal: ended.signal, capture: true, passive: true });

  // Going on, the old page lifts away from the new one. Going back, the new one comes down over the old one.
  book.append(old);
  const away = "perspective(2200px) rotateY(-104deg)";
  const flat = "perspective(2200px) rotateY(0deg)";
  const run = (leaf: HTMLElement, frames: Keyframe[], easing: string) => {
    void leaf.animate(frames, { duration: TURN_MS, easing, fill: "both" }).finished.then(() => stop(), () => {});
  };
  if (forward) {
    run(old, [{ transform: flat }, { opacity: 1, offset: 0.8 }, { transform: away, opacity: 0 }], "cubic-bezier(.45,.05,.6,.95)");
  } else {
    frame = requestAnimationFrame(() => {
      const next = copyOf(page);
      leaves.push(next);
      book.append(next);
      run(next, [{ transform: away, opacity: 0 }, { opacity: 1, offset: 0.2 }, { transform: flat }], "cubic-bezier(.3,.1,.4,1)");
    });
  }
}

/** Without names and ids, so a copied choice can't switch off the real one and a label can't point at the copy. */
function copyOf(page: HTMLElement) {
  const leaf = document.createElement("div");
  leaf.className = "page turning-page";
  leaf.inert = true;
  leaf.setAttribute("aria-hidden", "true");
  leaf.append(...page.cloneNode(true).childNodes);
  for (const element of leaf.querySelectorAll("*")) for (const name of ["id", "name", "for", "role", "aria-live"]) element.removeAttribute(name);
  return leaf;
}
