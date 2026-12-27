// Moves a scene after the page: a notch of a mouse wheel becomes a movement and not a leap. It rests when nothing moves, and far from
// the scene nothing listens. Times are hundredths of the window's height.

const LAG = 0.12; // seconds the scene is behind the page
const FAR = 90; // further than this it doesn't glide

/** One step after the page. The same on a 60 and a 120 Hz screen. */
export function follow(shown: number, goal: number, dt: number) {
  const left = goal - shown;
  if (Math.abs(left) < 0.01 || Math.abs(left) > FAR) return goal;
  return shown + left * (1 - Math.exp(-dt / LAG));
}

type Scene = {
  /** The screens it plays on */
  media: MediaQueryList;
  /** How far from the window it wakes up, as a rootMargin */
  margin: string;
  /** The first time it is near, and after every new size of the window */
  measure?: () => void;
  /** The time the page is at */
  goal: () => number;
  draw: (time: number) => void;
  /** Takes everything off that draw() has put on */
  clear: () => void;
  /** When it comes near: the place to get pictures ready */
  near?: () => void;
};

/** Plays a scene while `section` is near the window, which then has data-around. Returns what stops it. */
export function glide(section: HTMLElement, { media, margin, measure, goal, draw, clear, near }: Scene) {
  const stop = new AbortController();
  const { signal } = stop;
  let shown = Number.NaN;
  let frame = 0;
  let last = 0;
  let drawn = false;

  const step = (time: number) => {
    const to = goal();
    const before = shown;
    shown = Number.isNaN(shown) ? to : follow(shown, to, Math.min(0.05, (time - last) / 1000));
    last = time;
    if (shown !== before) {
      draw(shown);
      drawn = true;
    }
    frame = shown === to ? 0 : requestAnimationFrame(step);
  };
  const wake = () => {
    if (frame || !media.matches) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  const fit = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    shown = Number.NaN;
    if (!media.matches) {
      if (drawn) clear();
      drawn = false;
      return;
    }
    measure?.();
    wake();
  };

  let around = false;
  const watch = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting === around) return;
      around = entry.isIntersecting;
      section.toggleAttribute("data-around", around);
      if (!around) return removeEventListener("scroll", wake);
      addEventListener("scroll", wake, { signal, passive: true });
      fit();
      near?.();
    },
    { rootMargin: margin },
  );
  watch.observe(section);
  addEventListener("resize", () => around && fit(), { signal });
  media.addEventListener("change", () => around && fit(), { signal });
  return () => {
    stop.abort();
    watch.disconnect();
    cancelAnimationFrame(frame);
  };
}
