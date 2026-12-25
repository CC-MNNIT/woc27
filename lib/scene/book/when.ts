/** The 3D book is for laptops: room for it, a mouse, and nobody asking for less motion. Everyone else has the flat one. */
export const HAS_ROOM = "(min-width: 68.001rem) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)";

/** Runs before the first paint, so the flat book never flashes up before the 3D one. */
export const markBeforePaint = `try{if(matchMedia("${HAS_ROOM}").matches)document.documentElement.dataset.book="wait"}catch{}`;

let arriving = false;
let waiting: (() => void) | null = null;

/** Someone clicked the book in the library. Resolves when the 3D book is on the screen, or after a while without it. */
export function comeFromLibrary() {
  arriving = true;
  return new Promise<void>((done) => {
    waiting = done;
    setTimeout(done, 2500);
  });
}

/** Whether the camera should come in from the library */
export const isArriving = () => arriving;

/** The 3D book is on the screen, or it isn't coming. */
export function bookIsShown() {
  arriving = false;
  waiting?.();
  waiting = null;
}
