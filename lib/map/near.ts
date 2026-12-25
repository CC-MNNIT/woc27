import { type Ink, openInk } from "./ink";

/** Gets the map's canvas ready when the map is a few screens away, and passes on how far the pen is. */
export function inkWhenNear(section: HTMLElement): Ink {
  const canvas = section.querySelector<HTMLCanvasElement>(".map-ink")!;
  const wide = matchMedia("(min-width: 75rem)");
  let ink: Ink | null = null;
  let at = 0;
  let abort = new AbortController();

  const open = () => {
    // With less motion, or without scroll-driven animations, the finished pictures show and there is nothing to draw.
    if (getComputedStyle(canvas).display === "none") return;
    const { signal } = (abort = new AbortController());
    openInk(canvas, wide.matches ? "wide" : "tall", signal).then(
      (made) => {
        ink = made;
        made.move(at);
      },
      () => {
        if (!signal.aborted) flat();
      },
    );
  };
  const shut = () => {
    abort.abort();
    ink?.close();
    ink = null;
  };
  const flat = () => {
    shut();
    section.dataset.flat = "";
  };
  const again = () => {
    if (!ink) return;
    shut();
    open();
  };

  const sight = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      sight.disconnect();
      open();
    },
    { rootMargin: "300%" },
  );
  sight.observe(section);
  wide.addEventListener("change", again);
  canvas.addEventListener("webglcontextlost", flat);

  return {
    move: (now) => {
      at = now;
      ink?.move(now);
    },
    close: () => {
      sight.disconnect();
      wide.removeEventListener("change", again);
      canvas.removeEventListener("webglcontextlost", flat);
      shut();
    },
  };
}
