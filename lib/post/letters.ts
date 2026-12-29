// Opens and shuts the letters of the owl post. The page takes its new shape at once, and what moves only catches up with it:
// transform and opacity, nothing else. How each part looks: styles/faq.css.

import { BRING, LETTER, OPENED } from "./delivery.ts";

const BACK = 260; // ms
const SLIDE = 300; // on a phone: out from under its shelf
const FADE = 150;

/** "bring": the owl is on its way with the letter, so it opens a little later: delivery.ts */
export type How = "now" | "press" | "bring" | "turn";
type Wanted = { subject: string; open: string[]; desk: boolean; how: How };

/** Shut, but the browser's search still finds the words and opens it. Browsers that don't know the value simply hide it. */
const shut = (element: HTMLElement) => element.setAttribute("hidden", "onbeforematch" in element ? "until-found" : "");

/** `rack` holds the subjects, `[data-panel]`, and the letters, `[data-letter]`, each on its `[data-shelf]`. */
export function letterRack(rack: HTMLElement) {
  const all = (selector: string) => Array.from(rack.querySelectorAll<HTMLElement>(selector));
  let moves: Animation[] = [];
  let finish: (() => void)[] = []; // what is left to do when they stop

  function settle() {
    for (const move of moves) move.cancel();
    for (const end of finish) end();
    moves = [];
    finish = [];
  }

  const move = (element: Element, frames: Keyframe[], duration: number) => {
    moves.push(element.animate(frames, { duration, fill: "both" }));
  };

  /** The owl has just put it down, still folded, and it opens. */
  function unfold(box: HTMLElement) {
    const [sheet, words] = [box.querySelector(".post-paper")!, box.querySelector(".post-words")!];
    move(
      sheet,
      [
        { transform: "translateY(-3%) rotate(-1.2deg) scale(0.96, 0.42)", opacity: 0, easing: "cubic-bezier(0.2, 0.5, 0.2, 1)" },
        { opacity: 1, offset: 0.25 },
        { transform: "none", opacity: 1 },
      ],
      OPENED,
    );
    move(words, [{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], LETTER);
  }

  /** The owl drops it as an envelope. Its seal breaks, and it unfolds: first to both sides, then down. */
  function dropped(box: HTMLElement) {
    const [sheet, words] = [box.querySelector(".post-paper")!, box.querySelector(".post-words")!];
    const { width, height } = sheet.getBoundingClientRect();
    const unit = width / 740;
    const at = (ms: number) => ms / BRING.read;
    const folded = `translate(${-20 * unit}px, ${34 * unit}px) rotate(-3deg) scale(0.15, ${(62 * unit) / height})`;
    move(
      sheet,
      [
        { transform: folded, opacity: 0, offset: 0 },
        { transform: folded, opacity: 0, offset: at(BRING.drop + 30), easing: "cubic-bezier(0.3, 0, 0.3, 1)" },
        { transform: `translate(0, ${8 * unit}px) rotate(0.6deg) scale(1.01, ${(120 * unit) / height})`, opacity: 1, offset: at(BRING.drop + 130), easing: "cubic-bezier(0.3, 0, 0.2, 1)" },
        { transform: "none", opacity: 1, offset: at(BRING.read - 30) },
        { transform: "none", opacity: 1, offset: 1 },
      ],
      BRING.read,
    );
    move(words, [{ opacity: 0 }, { opacity: 0, offset: at(BRING.read - 120) }, { opacity: 1 }], BRING.read);
  }

  /** One light feather that the owl lost: down through the pigeonhole and behind the letter, never over words. Nobody waits for it. */
  function feather(box: HTMLElement) {
    const hole = box.closest("[data-shelf]")!.querySelector<HTMLElement>(".shelf-hole")!;
    const [w, h] = [hole.offsetWidth, hole.offsetHeight];
    const at = (x: number, y: number, turn: number) => `translate(${x * w}px, ${y * h}px) rotate(${turn}deg)`;
    hole.firstElementChild!.animate(
      [
        { transform: at(0.1, -0.2, -24), opacity: 0, easing: "ease-out" },
        { transform: at(0.34, 0.08, 14), opacity: 1, offset: 0.25, easing: "ease-in-out" },
        { transform: at(0.08, 0.42, -16), opacity: 1, offset: 0.6, easing: "ease-in-out" },
        { transform: at(0.3, 1.04, 12), opacity: 1 },
      ],
      1300,
    );
  }

  /** The letter and all that lies below it on the rack, from under the shelf or back. */
  function underShelf(box: HTMLElement, out: boolean) {
    const up = { transform: `translateY(${-box.offsetHeight}px)` };
    const frames = out ? [up, { transform: "none" }] : [{ transform: "none" }, up];
    const below = all("[data-slides]").filter((part) => part.offsetParent && box.compareDocumentPosition(part) & Node.DOCUMENT_POSITION_FOLLOWING);
    for (const part of [box.firstElementChild!, ...below]) move(part, frames.map((frame) => ({ ...frame, easing: "cubic-bezier(0.3, 0.1, 0.2, 1)" })), out ? SLIDE : BACK);
  }

  function arrange({ subject, open, desk, how }: Wanted) {
    settle();
    rack.dataset.ready = "";
    for (const panel of all("[data-panel]")) {
      if (panel.dataset.panel === subject) panel.removeAttribute("hidden");
      else shut(panel);
    }
    const still = how === "now" || matchMedia("(prefers-reduced-motion: reduce)").matches;
    for (const box of all("[data-letter]")) {
      const panel = box.closest<HTMLElement>("[data-panel]");
      const here = !panel || panel.dataset.panel === subject;
      const wanted = here && open.includes(box.dataset.letter!);
      const was = !box.hasAttribute("hidden");
      if (wanted) box.removeAttribute("hidden");
      if (still || !here || wanted === was) {
        if (!wanted) shut(box);
        continue;
      }
      if (how === "turn") {
        if (!wanted) shut(box);
        else if (desk) move(box, [{ opacity: 0 }, { opacity: 1 }], FADE);
        continue;
      }
      if (wanted) {
        if (!desk) {
          underShelf(box, true);
          feather(box);
        } else if (how === "bring") dropped(box);
        else unfold(box);
        continue;
      }
      // It is on its way out: on a desk another one takes its place.
      if (!desk) underShelf(box, false);
      else if (how === "bring") move(box, [{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0, offset: 0.85 }, { opacity: 0 }], BRING.drop);
      else move(box, [{ opacity: 1 }, { opacity: 0 }], FADE);
      finish.push(() => shut(box));
    }
    // Nothing is kept once it lies still, so the browser can forget the layers.
    const these = moves;
    Promise.allSettled(these.map((one) => one.finished)).then(() => these === moves && settle());
  }

  return { arrange, settle };
}
