// The castle and the rooms share one renderer. Whichever is at the middle of the window has it.

import { soundPlace } from "@/lib/sound";
import type { Place } from "@/lib/sound/mixer";
import { stage } from "./stage";

const SETTLE_MS = 120;

/** Calls `open` when `place` reaches the middle of the window, unless `host` has the renderer already. Returns a stop function. */
export function takeTurns(place: HTMLElement, host: HTMLElement, sound: Place, open: () => void) {
  let timer = 0;
  let here = false;
  const leave = () => {
    if (here) soundPlace("page");
    here = false;
  };
  const middle = new IntersectionObserver(
    ([entry]) => {
      clearTimeout(timer);
      // Wait a moment, so scrolling past quickly loads nothing.
      if (!entry.isIntersecting) return leave();
      timer = window.setTimeout(() => {
        here = true;
        soundPlace(sound);
        if (stage.host !== host) open();
      }, SETTLE_MS);
    },
    { rootMargin: "-49.9% -49.9%" },
  );
  middle.observe(place);
  return () => {
    clearTimeout(timer);
    middle.disconnect();
    leave();
    if (stage.host === host) stage.close();
  };
}
