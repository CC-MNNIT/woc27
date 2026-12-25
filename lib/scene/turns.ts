// The castle and the rooms share one renderer. Whichever is at the middle of the window has it.

import { stage } from "./stage";

const SETTLE_MS = 120;

/** Calls `open` when `place` reaches the middle of the window, unless `host` has the renderer already. Returns a stop function. */
export function takeTurns(place: HTMLElement, host: HTMLElement, open: () => void) {
  let timer = 0;
  const middle = new IntersectionObserver(
    ([entry]) => {
      clearTimeout(timer);
      // Wait a moment, so scrolling past quickly loads nothing.
      if (entry.isIntersecting) timer = window.setTimeout(() => stage.host === host || open(), SETTLE_MS);
    },
    { rootMargin: "-49.9% -49.9%" },
  );
  middle.observe(place);
  return () => {
    clearTimeout(timer);
    middle.disconnect();
    if (stage.host === host) stage.close();
  };
}
