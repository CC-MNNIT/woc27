// Watches how far the map has been drawn. The drawing itself is CSS that follows the page: styles/map.css.
// Everything that must land on a finished map (a link, find in page, a jump down the page) is handled here too.

/** Once it has been drawn it stays drawn, also when you come back from another page. A new visit starts again. */
let drawn = false;

const HASH = "#timeline";
/** Further than this in one frame, as a part of the window's height, is a jump and not scrolling. */
const JUMP = 0.7;

/** Shows the map finished and lying still on the page: no castle getting smaller, nothing held in place. Keeps what you were looking at where it is. */
function finish(section: HTMLElement) {
  drawn = true;
  if (section.hasAttribute("data-finished")) return;
  const root = document.documentElement;
  const map = section.querySelector<HTMLElement>(".map")!;
  const box = section.getBoundingClientRect();
  const seen = box.bottom <= 0 ? section.nextElementSibling! : box.top <= 0 ? map : null;
  const was = seen?.getBoundingClientRect().top ?? 0;
  // The browser would also try to keep the page still.
  root.style.overflowAnchor = "none";
  section.dataset.drawn = section.dataset.finished = "";
  if (seen) {
    const top = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    // While the castle is still getting smaller the map is much too big, so then it goes to its top.
    const goal = seen === map ? Math.min(was, top) : was;
    scrollBy({ top: seen.getBoundingClientRect().top - goal, behavior: "instant" });
  }
  requestAnimationFrame(() => root.style.removeProperty("overflow-anchor"));
}

/** Calls `move` with how far the pen is, from 0 to 1, now and whenever that changes. Returns a stop function. */
export function followPen(section: HTMLElement, pen: HTMLElement, move: (at: number) => void) {
  const stop = new AbortController();
  const { signal } = stop;
  let frame = 0;
  let last = scrollY;
  let near = false;
  let moved = -1;
  let pause = 0;

  const read = () => {
    frame = 0;
    const far = Math.abs(scrollY - last);
    last = scrollY;
    if (far > innerHeight * JUMP) {
      const box = section.getBoundingClientRect();
      if (box.top < 0 && box.bottom > innerHeight) drawn = near = true;
    }
    if (!near) return;
    // No animation: the map is simply finished.
    const at = pen.getAnimations()[0]?.effect?.getComputedTiming().progress ?? 1;
    if (at >= 1) drawn = true;
    // Letting go of all the animations takes a moment, so it waits until the page stands still.
    clearTimeout(pause);
    if (drawn && !("drawn" in section.dataset)) pause = window.setTimeout(() => (section.dataset.drawn = ""), 200);
    const now = drawn ? 1 : at;
    if (now !== moved) move((moved = now));
  };
  const soon = () => {
    frame ||= requestAnimationFrame(read);
  };

  if (location.hash === HASH) {
    // Coming from another page, the browser has already gone to the map, and finishing it would move it away again.
    const { top } = section.getBoundingClientRect();
    const here = top >= 0 && top < innerHeight / 2;
    finish(section);
    if (here) section.scrollIntoView({ behavior: "instant" });
  }
  // A little early, so that it is right when it comes into view
  const sight = new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      soon();
    },
    { rootMargin: "50%" },
  );
  sight.observe(section);

  addEventListener("scroll", soon, { passive: true, signal });
  addEventListener("resize", soon, { passive: true, signal });
  addEventListener("beforeprint", () => finish(section), { signal });
  for (const type of ["hashchange", "popstate"]) addEventListener(type, () => location.hash === HASH && finish(section), { signal });
  // Before the page is searched, or the words would be found where they aren't drawn yet
  addEventListener("keydown", (event) => (event.key === "F3" || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f")) && finish(section), { signal });
  // Links go through Next's router, which tells nobody. This runs before it scrolls.
  addEventListener("click", (event) => (event.target as Element).closest?.<HTMLAnchorElement>("a[href]")?.hash === HASH && finish(section), { capture: true, signal });

  return () => {
    stop.abort();
    sight.disconnect();
    cancelAnimationFrame(frame);
    clearTimeout(pause);
  };
}
