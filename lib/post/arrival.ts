// The post arrives: the owl flies in and the letters fall into their piles, once. A letter falls when its place comes into
// view, so nothing is missing from the part of the page someone is looking at for more than about a second.
//
// While it waits or falls, `data-air` on its <li> hides the letter or lifts it over the others: styles/faq.css. The <li>
// itself never moves, so a click on a letter's place finds it even while it is still falling.

import { DIP, letterAt, owlAt, TALL, WIDE } from "./flight";

const FALL = 560; // ms
const APART = 70; // between two letters
const STEPS = 40;

const PICTURES = ["envelope-1", "envelope-2", "envelope-3", "envelope-4", "letter"];

const frames = (pose: (t: number) => Keyframe) => Array.from({ length: STEPS + 1 }, (_, k) => pose(k / STEPS));
const play = (element: Element, length: number, delay: number, pose: (t: number) => Keyframe) =>
  element.animate(frames(pose), { duration: length, delay, fill: "both" });

/** Calls `landed` when everything lies in its place, which may be at once. Returns a way to stop. */
export function arrive(post: HTMLElement, landed: () => void) {
  const owl = post.querySelector<HTMLElement>(".post-owl")!;
  const letters = Array.from(post.querySelectorAll<HTMLLIElement>(".post-pile > li"));
  const line = innerHeight * 0.94;
  // Someone who comes by a link, or whose browser puts them back in or below this place, finds it finished.
  const finished =
    matchMedia("(prefers-reduced-motion: reduce)").matches || location.hash === `#${post.closest("section")?.id}` || post.getBoundingClientRect().top < line;
  if (finished) {
    landed();
    return () => {};
  }

  const stop = new AbortController();
  const moves = new Map<Element, Animation[]>(); // of the owl and of every letter in the air
  const waiting = new Set(letters);
  let flight = { start: 0, route: innerWidth > 864 ? WIDE : TALL, over: true };
  const last = [0, 0]; // when the last letter of each pile was let go

  post.dataset.post = "waiting";
  for (const letter of letters) letter.dataset.air = "wait";

  function land(element: Element) {
    moves.get(element)?.forEach((move) => move.cancel());
    moves.delete(element);
    waiting.delete(element as HTMLLIElement);
    if (element === owl) {
      flight.over = true;
      delete post.dataset.post;
    } else delete (element as HTMLElement).dataset.air;
    if (!moves.size && !waiting.size) end();
  }

  function end() {
    if (stop.signal.aborted) return;
    stop.abort();
    seen.disconnect();
    near.disconnect();
    for (const element of [owl, ...letters]) land(element);
    landed();
  }

  function fly() {
    const run = owl.offsetLeft;
    const size = owl.offsetWidth;
    const { route } = flight;
    flight = { start: performance.now(), route, over: false };
    post.dataset.post = "flying";
    const at = (t: number) => owlAt(route, t, run, size);
    const part = (name: string, pose: (t: number) => Keyframe) => play(owl.querySelector(name)!, route.length, 0, pose);
    const gone = route.drops[1] + 0.06; // the last letters it holds are let go
    const set = [
      play(owl, route.length, 0, (t) => {
        const p = at(t);
        return { transform: `translate(${p.x}px, ${p.y}px) rotate(${p.roll}deg) scale(${p.s}, ${p.s * p.squat})`, opacity: Math.min(1, t / 0.1) };
      }),
      part(".owl-wings", (t) => ({ opacity: at(t).folded })),
      part(".owl-bundle", (t) => ({ opacity: t < gone ? 1 : 0 })),
    ];
    for (const [side, way] of [["left", 1], ["right", -1]] as const) {
      set.push(
        part(`.owl-open-${side}`, (t) => {
          const p = at(t);
          return { transform: `rotate(${p.arm * way}deg) scaleX(${p.spread})`, opacity: p.open };
        }),
        part(`.owl-open-${side} .owl-hand`, (t) => ({ transform: `rotate(${at(t).hand * way}deg)` })),
      );
    }
    moves.set(owl, set);
    set[0].onfinish = () => land(owl);
  }

  function drop(letter: HTMLLIElement) {
    waiting.delete(letter);
    const now = performance.now();
    const pile = letter.parentElement!;
    const p = pile.previousElementSibling?.tagName === "UL" ? 1 : 0;
    const { route, start, over } = flight;
    // On a phone the second pile is the end of the first, and waits for it.
    const before = route === TALL ? Math.max(...last) : last[p];
    const release = Math.max(now, before + APART, over ? 0 : start + route.drops[p] * route.length);
    last[p] = release;

    // From the owl's claws while it flies, and from the dark just above for the letters further down.
    const paper = letter.firstElementChild!;
    const middle = letter.offsetLeft + pile.offsetLeft + letter.offsetWidth / 2;
    const top = letter.offsetTop + pile.offsetTop + letter.offsetHeight / 2;
    const n = letters.indexOf(letter);
    const turn = (n % 2 ? -1 : 1) * (15 + ((n * 7) % 11));
    let from = { dx: turn * 3, dy: -230, size: 0.72 };
    const moment = (release - start) / route.length;
    if (!over && moment < route.drops[1] + 0.12) {
      const claws = owlAt(route, moment, owl.offsetLeft, owl.offsetWidth);
      from = { dx: owl.offsetLeft + owl.offsetWidth / 2 + claws.x - middle, dy: owl.offsetTop + owl.offsetHeight + claws.y - top, size: 0.24 };
    }
    // How far it reaches under the letter above. The first has none, and only settles.
    const under = -(parseFloat(getComputedStyle(letter).marginTop) || parseFloat(getComputedStyle(pile).marginTop));
    const tuck = under > 0 ? under * 1.15 : 7;

    letter.dataset.air = "fall";
    letter.style.setProperty("--air", String(20 + n));
    const fall = play(paper, FALL, release - now, (t) => {
      const p = letterAt(t, { ...from, tuck, turn, sway: letter.offsetWidth * 0.09 });
      return { transform: `translate(${p.x}px, ${p.y}px) rotate(${p.turn}deg) scale(${p.s})`, opacity: p.ink };
    });
    moves.set(letter, [fall]);
    fall.onfinish = () => land(letter);
    // At its lowest it is clear of the letter above, so nobody sees it go from over the pile to under it.
    setTimeout(() => letter.dataset.air && (letter.dataset.air = "tuck"), release - now + FALL * DIP);
  }

  const seen = new IntersectionObserver(
    (entries) => {
      const come = entries.filter((entry) => waiting.has(entry.target as HTMLLIElement));
      // Seen from below, or passed in one jump: it is simply there.
      const above = come.filter((entry) => entry.boundingClientRect.top < 0);
      if (above.length && post.dataset.post === "waiting") return end();
      for (const { target } of above) land(target);
      const now = come.filter((entry) => entry.isIntersecting && waiting.has(entry.target as HTMLLIElement));
      if (now.length && post.dataset.post === "waiting") {
        if (owl.getBoundingClientRect().bottom > 0) fly();
        else land(owl);
      }
      for (const { target } of now) drop(target as HTMLLIElement);
    },
    { rootMargin: "0px 0px -6% 0px" },
  );
  for (const letter of letters) seen.observe(letter);

  // Have every picture ready before it is needed: a wing that loads in mid-air would be missed.
  const near = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      near.disconnect();
      for (const picture of post.querySelectorAll("img")) {
        picture.loading = "eager";
        picture.decode().catch(() => {});
      }
      for (const name of PICTURES) new Image().src = `/art/post/${name}.webp`;
    },
    { rootMargin: "150% 0px" },
  );
  near.observe(post);

  // The keyboard, and the browser's search inside a letter, need a letter that is there now.
  const { signal } = stop;
  post.addEventListener("focusin", () => post.querySelector(":focus-visible") && end(), { signal });
  post.addEventListener("beforematch", end, { signal, capture: true });
  addEventListener("beforeprint", end, { signal });
  post.addEventListener(
    "click",
    (event) => {
      if (!(event.target as Element).matches("li[data-air]")) return;
      // Places overlap like the letters do, and the upper one counts.
      const letter = letters.find((one) => {
        const box = one.getBoundingClientRect();
        return one.dataset.air && event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
      });
      if (!letter) return;
      land(letter);
      letter.querySelector("button")?.click();
    },
    { signal },
  );

  return () => {
    if (stop.signal.aborted) return;
    stop.abort();
    seen.disconnect();
    near.disconnect();
    for (const element of [owl, ...letters]) land(element);
  };
}
