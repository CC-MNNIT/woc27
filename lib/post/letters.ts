// Opens and shuts the letters of the owl post. The page takes its new shape at once, and what moves only catches up with it:
// transform and opacity, nothing else. How each part looks: styles/faq.css.

const FLY = 480; // ms: out of the wall, over to the desk, and open
const BACK = 260;
const SLIDE = 300; // on a phone: out from under its shelf
const FADE = 150;

export type How = "now" | "press" | "turn";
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

  /** Where the sheet starts: small and folded, in the pigeonhole of its shelf. */
  function inWall(box: HTMLElement, sheet: Element) {
    const hole = box.closest("[data-shelf]")!.querySelector(".shelf-hole")!.getBoundingClientRect();
    const desk = sheet.getBoundingClientRect();
    const size = (hole.width * 0.7) / desk.width;
    const x = hole.left + hole.width / 2 - (desk.left + desk.width / 2);
    return `translate(${x}px, ${hole.top + hole.height * 0.3 - desk.top}px) rotate(-7deg) scale(${size}, ${(hole.height * 0.4) / desk.height})`;
  }

  function toDesk(box: HTMLElement) {
    const [sheet, words] = [box.querySelector(".post-paper")!, box.querySelector(".post-words")!];
    const wall = inWall(box, sheet);
    move(
      sheet,
      [
        { transform: wall, opacity: 0, offset: 0, easing: "cubic-bezier(0.4, 0.1, 0.25, 1)" },
        { opacity: 1, offset: 0.1 },
        { transform: "translate(0, 0) rotate(0deg) scale(1, 0.36)", offset: 0.58, easing: "cubic-bezier(0.3, 0, 0.2, 1)" }, // still folded
        { transform: "none", opacity: 1, offset: 1 },
      ],
      FLY,
    );
    move(words, [{ opacity: 0 }, { opacity: 0, offset: 0.62 }, { opacity: 1 }], FLY);
  }

  function toWall(box: HTMLElement) {
    const [sheet, words] = [box.querySelector(".post-paper")!, box.querySelector(".post-words")!];
    move(words, [{ opacity: 1 }, { opacity: 0, offset: 0.25 }, { opacity: 0 }], BACK);
    move(sheet, [{ transform: "none", opacity: 1, easing: "cubic-bezier(0.5, 0, 0.7, 0.6)" }, { opacity: 1, offset: 0.8 }, { transform: inWall(box, sheet), opacity: 0 }], BACK);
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
        if (desk) toDesk(box);
        else underShelf(box, true);
        continue;
      }
      // It is on its way out: another one takes its place, or it goes back where it came from.
      if (!desk) underShelf(box, false);
      else if (open.length) move(box, [{ opacity: 1 }, { opacity: 0 }], FADE);
      else toWall(box);
      finish.push(() => shut(box));
    }
    // Nothing is kept once it lies still, so the browser can forget the layers.
    const these = moves;
    Promise.allSettled(these.map((one) => one.finished)).then(() => these === moves && settle());
  }

  return { arrange, settle };
}
