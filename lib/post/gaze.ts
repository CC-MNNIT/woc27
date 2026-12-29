// The owl on its perch: it blinks now and then, its eyes follow the mouse, and its head turns to the shelf that is pressed
// and then to the open letter.
// Nothing runs while it is still, off screen, or with "reduce motion" on.

const FIRST = 420; // ms it looks at the shelf that was pressed
const HOLD = 2200; // and then at the open letter
const BLINK = { duration: 170, easing: "linear" };

export function watch(post: HTMLElement) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};
  const owl = post.querySelector<HTMLElement>(".post-owl")!;
  const [head, face, pupils, shut] = [".owl-turn", ".owl-look", ".owl-pupils", ".owl-shut"].map((name) => owl.querySelector<HTMLElement>(name)!);
  const stop = new AbortController();
  const { signal } = stop;

  let mouse: { x: number; y: number } | null = null; // on the screen
  let letter: Element | null = null; // the one it turns to
  let shown = false;
  let frame = 0;
  let before = 0;
  let timer = 0;
  let back = 0;
  const now = { x: 0, y: 0, turn: 0, nod: 0 };

  /** How far to look, from -1 to 1 each way. */
  function towards(x: number, y: number) {
    const box = owl.getBoundingClientRect();
    const dx = x - (box.left + box.width * 0.5);
    const dy = y - (box.top + box.height * 0.29); // its eyes
    const far = Math.hypot(dx, dy) || 1;
    const much = Math.min(1, far / (box.width * 1.2));
    return { x: (dx / far) * much, y: (dy / far) * much };
  }

  function draw(time: number) {
    const dt = Math.min(0.05, (time - before) / 1000 || 0.016);
    before = time;
    const eyes = { x: 0, y: 0 };
    let turn = 0;
    let nod = 0;
    if (letter) {
      const box = letter.getBoundingClientRect();
      Object.assign(eyes, towards(box.left + box.width * 0.45, box.top + box.height * 0.6));
      turn = Math.max(-1, Math.min(1, eyes.x * 1.25));
      nod = Math.max(0.25, eyes.y);
    } else if (mouse) {
      Object.assign(eyes, towards(mouse.x, mouse.y));
      turn = eyes.x * 0.4;
      nod = eyes.y * 0.25;
    }
    const quick = 1 - Math.exp(-16 * dt);
    const slow = 1 - Math.exp(-8.5 * dt);
    const left = [eyes.x - now.x, eyes.y - now.y, turn - now.turn, nod - now.nod];
    now.x += left[0] * quick;
    now.y += left[1] * quick;
    now.turn += left[2] * slow;
    now.nod += left[3] * slow;

    // In hundredths of each part's own size
    head.style.transform = `translate(${now.turn * 1.4}%, ${now.nod * 0.7}%) rotate(${now.turn * 9}deg)`;
    face.style.transform = `translate(${now.turn * 2.7}%, ${now.nod * 1.1}%) scaleX(${1 - Math.abs(now.turn) * 0.06})`;
    pupils.style.transform = `translate(${now.x * 6.4}%, ${now.y * 11 + 1}%)`;
    frame = shown && left.some((d) => Math.abs(d) > 0.004) ? requestAnimationFrame(draw) : 0;
  }

  function wake() {
    if (frame || !shown) return;
    before = performance.now();
    frame = requestAnimationFrame(draw);
  }

  function blink(twice = false) {
    shut.animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], { ...BLINK, iterations: twice ? 2 : 1 });
  }

  function rest() {
    clearTimeout(timer);
    if (!shown) return;
    timer = window.setTimeout(() => {
      blink(Math.random() < 0.2);
      rest();
    }, 2600 + Math.random() * 4200);
  }

  const seen = new IntersectionObserver(([entry]) => {
    shown = entry.isIntersecting;
    rest();
    wake();
  });
  seen.observe(owl);

  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    addEventListener(
      "pointermove",
      (event) => {
        if (!shown || event.pointerType === "touch") return;
        mouse = { x: event.clientX, y: event.clientY };
        wake();
      },
      { signal, passive: true },
    );
    document.documentElement.addEventListener("pointerleave", () => ((mouse = null), wake()), { signal });
  }

  post.addEventListener(
    "click",
    (event) => {
      const shelf = (event.target as Element).closest("button")?.closest("[data-shelf]");
      if (!shelf) return;
      const look = (at: Element | null) => ((letter = at), wake());
      look(shelf.querySelector("button"));
      if (shown) blink();
      clearTimeout(back);
      back = window.setTimeout(() => {
        look(shelf.querySelector("[data-letter]:not([hidden]) .post-words"));
        back = window.setTimeout(() => look(null), HOLD);
      }, FIRST);
    },
    { signal },
  );

  return () => {
    stop.abort();
    seen.disconnect();
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    clearTimeout(back);
  };
}
