// Where people came from, so that the way out of the PS book is one step back in the browser's history, and the home page
// is found as it was left. components/Trail.tsx keeps it up to date. Needs no Navigation API, which older phones lack.

/**
 * The page one step back from `to`, after going there from `from`. Turning a page or closing one takes the place of the
 * page before (see components/PageTabs.tsx), so then it stays what it was: `before`. Null is nothing on this site.
 */
export const under = (from: string, to: string, before: string | null) => (/^\/ps\/./.test(from) && /^\/ps(\/|$)/.test(to) ? before : from);

const PLACES = "woc-places";
const HOLD_MS = 400;

let page: string | null = null;
let below: string | null = null;
let returning = false;
let going = false;

/** The page one step back from the one on the screen, or null if that isn't on this site */
export const cameFrom = () => below;

/** One step back. A second click before the first has worked does nothing. */
export function stepBack() {
  if (going) return;
  going = true;
  setTimeout(() => (going = false), 1000);
  history.back();
}

/** Which visit in the history this is, where the browser can tell */
const visit = () => (window as { navigation?: { currentEntry: { key: string } | null } }).navigation?.currentEntry?.key ?? "";

/** How far down the home page people were, for each visit in this tab */
function places(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(PLACES) ?? "{}");
  } catch {
    return {}; // private windows may refuse
  }
}

/** Call it once, before the router listens too. */
export function watchHistory() {
  const onPop = () => {
    going = false;
    if (location.pathname === page) return;
    // Under the site's smooth scrolling, the browser would glide past every room to the old place.
    const root = document.documentElement;
    root.style.scrollBehavior = "auto";
    setTimeout(() => root.style.removeProperty("scroll-behavior"), 1500);
    if (location.pathname !== "/" || !(visit() in places())) return;
    returning = true;
    // It would go to the #section in the address, and not to where people were.
    history.scrollRestoration = "manual";
  };
  addEventListener("popstate", onPop, { capture: true });
  return () => removeEventListener("popstate", onPop, { capture: true });
}

/** The page is now `path`. Call it before the browser paints. Returns what to do when it is left. */
export function arriveAt(path: string) {
  const from = page;
  page = path;
  const state = history.state as { below?: string | null } | null;
  // Each visit to the book remembers this itself, also when the page is loaded again.
  if (state?.below !== undefined) below = state.below;
  else {
    below = from === null || from === path ? null : under(from, path, below);
    if (path.startsWith("/ps")) history.replaceState({ ...state, below }, "");
  }
  if (path === "/") return keepPlace();
}

function keepPlace() {
  const stop = new AbortController();
  const { signal } = stop;
  if (returning) putBack(places()[visit()], signal);
  returning = false;
  let [now, y] = [visit(), scrollY];
  addEventListener("scroll", () => ([now, y] = [visit(), scrollY]), { passive: true, signal });
  const save = () => {
    try {
      sessionStorage.setItem(PLACES, JSON.stringify({ ...places(), [now]: Math.round(y) }));
    } catch {
      // Then the browser does what it can.
    }
  };
  return () => {
    stop.abort();
    save();
  };
}

/** Goes to `y` and stays there while the page settles, unless somebody scrolls. */
function putBack(y: number, signal: AbortSignal) {
  const done = new AbortController();
  const until = performance.now() + HOLD_MS;
  const hold = () => {
    if (done.signal.aborted) return;
    if (signal.aborted || performance.now() > until) return finish();
    if (Math.abs(scrollY - y) > 1) scrollTo({ top: y, behavior: "instant" });
    requestAnimationFrame(hold);
  };
  const finish = () => {
    done.abort();
    history.scrollRestoration = "auto";
  };
  for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) addEventListener(type, finish, { passive: true, signal: done.signal });
  hold();
}
