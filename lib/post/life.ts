// The owls in the wall and on the beam: they blink, turn their heads, ruffle their feathers, and one hops out of its hole. One timer
// wakes one of them at a time: roost.ts. It stops, and with it all that CSS keeps moving, while the room is off screen or the tab hidden.

import { nextMove, type Move, type Sitter } from "./roost.ts";

const NEAR = 190; // px from the mouse to the eyes in a dark hole

export function live(owlery: HTMLElement) {
  // The small pictures come when the visitor does
  const comes = new IntersectionObserver(([entry]) => entry.isIntersecting && (owlery.setAttribute("data-near", ""), comes.disconnect()), { rootMargin: "100%" });
  comes.observe(owlery);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => comes.disconnect();

  const stop = new AbortController();
  const { signal } = stop;
  const all = (name: string) => Array.from(owlery.querySelectorAll<HTMLElement>(name));
  const seen = (element: HTMLElement) => element.offsetParent !== null || element.getClientRects().length > 0;
  const number = (element: HTMLElement, name: string) => Number(getComputedStyle(element).getPropertyValue(name));
  const hopper = owlery.querySelector<HTMLElement>(".hopper")!;
  const lurkers = all(".lurker");
  let owls: (Sitter & { element: HTMLElement })[] = [];
  let shown = false;
  let timer = 0;
  let last: string | undefined;
  let out = false; // where the hopper is

  /** Who is here depends on how wide the window is. */
  function call() {
    owls = [
      ...all(".roost").filter(seen).map((element) => ({ element, id: element.dataset.owl!, sleepy: element.hasAttribute("data-sleepy"), sits: number(element, "--sits") })),
      { element: hopper, id: "hopper", sits: 0, hops: true },
      ...lurkers.filter(seen).map((element, i) => ({ element, id: `eyes-${i}`, sits: 0, lurks: true })),
    ];
    for (const { element } of owls) element.style.removeProperty("--pose");
  }

  const strip = (element: HTMLElement) => element.querySelector<HTMLElement>(":is(.roost-head, .hopping) img")!;
  const show = (element: HTMLElement, poses: { at: number; pose: number }[], duration: number, rest: number) => {
    const rows = number(element, "--row") / (matchMedia("(min-width: 72rem)").matches ? 7 : 4) || 0;
    strip(element).animate(poses.map(({ at, pose }) => ({ offset: at, transform: `translate(${(-100 / 7) * pose}%, ${-100 * rows}%)`, easing: "step-end" })), duration);
    element.style.setProperty("--pose", String(rest));
  };

  function turn({ element }: { element: HTMLElement }, { poses, takes, rest }: Move, from: number) {
    show(element, poses, takes, rest);
    const side = Math.sign(rest - from) || 1;
    // a head has weight: it swings a little too far
    element.querySelector(".roost-head")!.animate([{ transform: "none" }, { transform: `translate(${side * 2.5}%, 1%) rotate(${side * 5}deg)`, offset: 0.4 }, { transform: `rotate(${side * -1.5}deg)`, offset: 0.75 }, { transform: "none" }], { duration: takes + 260, easing: "ease-in-out" });
  }

  function ruffle(element: HTMLElement) {
    element.querySelector(".roost-puff")!.animate(
      [
        { opacity: 0, transform: "scale(0.88, 0.95)" },
        { opacity: 1, transform: "scale(0.95, 0.98)", offset: 0.06, easing: "ease-out" },
        { opacity: 1, transform: "scale(1.04, 1.01)", offset: 0.22 },
        ...[0.32, 0.42, 0.52, 0.62].map((offset, k) => ({ opacity: 1, offset, transform: `scale(${k % 2 ? 1.03 : 0.98}, 1) rotate(${k % 2 ? 1.6 : -1.6}deg)` })),
        { opacity: 1, transform: "scale(0.97, 1)", offset: 0.88, easing: "ease-in" },
        { opacity: 0, transform: "scale(0.88, 0.95)" },
      ],
      900,
    );
    element.querySelector(".roost-head")!.animate(
      [
        { transform: "none" },
        { transform: "translateY(5%)", offset: 0.12 },
        ...[0.24, 0.34, 0.44, 0.54, 0.64].map((offset, k) => ({ offset, transform: `translateY(3%) rotate(${(k % 2 ? 1 : -1) * (9 - k)}deg)` })),
        { transform: "translateY(-2%)", offset: 0.84 },
        { transform: "none" },
      ],
      { duration: 900, easing: "ease-in-out" },
    );
  }

  /** Down with its knees, up in a bow with its wings open, and down again on the edge or back inside. */
  function hop(takes: number) {
    const size = hopper.querySelector<HTMLElement>(".hopping")!.offsetHeight / 156;
    const place = (y: number, s: number) => `translateY(${y * size}px) scale(${s})`;
    const [inside, outside] = [[0, 1], [35, 1.2]];
    const [a, b] = out ? [outside, inside] : [inside, outside];
    const top = Math.min(a[0], b[0]) - 34;
    const body = hopper.querySelector<HTMLElement>(".hopping")!;
    body.animate(
      [
        { transform: place(a[0], a[1]), easing: "ease-in-out" },
        { transform: `${place(a[0] + 2, a[1])} scale(1.05, 0.93)`, offset: 0.24, easing: "cubic-bezier(0.2, 0.6, 0.5, 1)" },
        { transform: place(top, (a[1] + b[1]) / 2), offset: 0.5, easing: "cubic-bezier(0.5, 0, 0.8, 0.5)" },
        { transform: `${place(b[0] + 3, b[1])} scale(1.07, 0.9)`, offset: 0.76, easing: "ease-out" },
        { transform: `${place(b[0] - 1, b[1])} scale(0.98, 1.03)`, offset: 0.9 },
        { transform: place(b[0], b[1]) },
      ],
      takes,
    );
    body.style.transform = out ? "" : place(b[0], b[1]);
    show(hopper, [{ at: 0, pose: 4 }, { at: 0.26, pose: 6 }, { at: 0.36, pose: 5 }, { at: 0.64, pose: 6 }, { at: 0.8, pose: 4 }, { at: 1, pose: 0 }], takes, 0);
    out = !out;
  }

  let mouse: { x: number; y: number } | null = null;
  /** The eyes in the holes open for the mouse, and shut again when it has gone. */
  function peer() {
    for (const eyes of lurkers) {
      const { left, top } = eyes.getBoundingClientRect();
      eyes.toggleAttribute("data-open", mouse !== null && Math.hypot(mouse.x - left, mouse.y - top) < NEAR);
    }
  }

  function wait() {
    clearTimeout(timer);
    if (!shown) return;
    const move = nextMove(owls, last, Math.random);
    if (!move) return;
    timer = window.setTimeout(() => {
      const owl = owls.find(({ id }) => id === move.id)!;
      last = move.id;
      // In the dark nobody but the eyes is seen
      if (!owlery.hasAttribute("data-out")) {
        const from = owl.sits;
        owl.sits = move.rest;
        peer();
        if (move.what === "lurk") owl.element.setAttribute("data-open", "");
        else if (move.what === "hop") hop(move.takes);
        else if (move.what === "ruffle") ruffle(owl.element);
        else if (owl.hops) show(hopper, [{ at: 0, pose: 1 }, { at: 1, pose: 1 }], move.takes, [0, 0, 2, 3][Math.floor(Math.random() * 4)]);
        else turn(owl, move, from);
      }
      timer = window.setTimeout(wait, move.takes);
    }, move.wait);
  }

  let inView = false;
  function check() {
    shown = inView && !document.hidden;
    owlery.toggleAttribute("data-live", shown);
    wait();
  }
  const view = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    check();
  });
  call();
  view.observe(owlery);
  document.addEventListener("visibilitychange", check, { signal });
  matchMedia("(min-width: 72rem)").addEventListener("change", call, { signal });
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    addEventListener(
      "pointermove",
      (event) => {
        if (!shown || event.pointerType === "touch") return;
        mouse = { x: event.clientX, y: event.clientY };
        peer();
      },
      { signal, passive: true },
    );
  }

  return () => {
    stop.abort();
    view.disconnect();
    comes.disconnect();
    clearTimeout(timer);
    owlery.removeAttribute("data-live");
  };
}
