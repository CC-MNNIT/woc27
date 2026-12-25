"use client";
import Image from "next/image";
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { play } from "@/lib/sound";
import envelope1 from "@/public/art/post/envelope-1.webp";
import envelope2 from "@/public/art/post/envelope-2.webp";
import envelope3 from "@/public/art/post/envelope-3.webp";
import envelope4 from "@/public/art/post/envelope-4.webp";
import seal1 from "@/public/art/post/seal-1.webp";
import seal2 from "@/public/art/post/seal-2.webp";
import seal3 from "@/public/art/post/seal-3.webp";
import seal4 from "@/public/art/post/seal-4.webp";
import strap from "@/public/art/post/strap.webp";

const papers = [envelope1, envelope3, envelope2, envelope4];
const waxes = [seal1, seal2, seal1, seal4, seal3];

// Opening a letter, in ms. The wax cracks and the flap lifts first: styles/faq.css. Then the paper comes out folded in
// half, and its lower half swings down. All of it only moves, turns or fades.
const LENGTH = 480;
const OUT = 0.36; // the paper starts to come out
const HALF = 0.66; // it is out, still folded
const OPENING = { duration: LENGTH, fill: "both" } as const;
const BACK = -1.4; // it goes back in a little faster

// The owl calls when the first letter of a visit is opened, not every time.
let owlCalled = false;

// Letters already read stay unsealed for this visit, also after a reload.
const READ = "woc-letters-read";
const readLetters = (): string[] => {
  try {
    return JSON.parse(sessionStorage.getItem(READ) ?? "[]");
  } catch {
    return []; // private windows may refuse
  }
};
const remember = (question: string) => {
  try {
    sessionStorage.setItem(READ, JSON.stringify([...new Set([...readLetters(), question])]));
  } catch {}
};

const never = () => () => {};

/** Everything lying lower in the pile than `item`. On a phone the second pile lies under the first. */
function below(item: Element) {
  const found: Element[] = [];
  for (let next = item.nextElementSibling; next; next = next.nextElementSibling) found.push(next);
  const pile = item.parentElement;
  const other = pile?.nextElementSibling;
  if (pile && other && other.getBoundingClientRect().left < pile.getBoundingClientRect().right) found.push(other);
  return found;
}

/** Makes the moves of one opening. The page takes its new height at once, and the pile slides to meet it. */
function unfold(box: HTMLElement, item: HTMLElement) {
  const sheet = box.firstElementChild as HTMLElement;
  const withLetter = item.offsetHeight;
  box.style.display = "none";
  const shift = item.offsetHeight - withLetter;
  box.style.display = "";
  sheet.dataset.folded = "";
  const down = (part: number) => `translateY(${shift * part}px)`;
  const slide = [
    { transform: down(1), offset: 0 },
    { transform: down(1), offset: OUT, easing: "cubic-bezier(0.3, 0, 0.5, 1)" },
    { transform: down(0.5), offset: HALF, easing: "cubic-bezier(0.4, 0, 0.3, 1)" },
    { transform: down(0), offset: 1 },
  ];
  return [
    // Two letters above this one can be on the move at once, so their shifts are added up.
    ...below(item).map((element) => element.animate(slide, { ...OPENING, composite: "add" })),
    sheet.animate(
      [
        { transform: "translateY(-52%)", offset: 0 },
        { transform: "translateY(-52%)", offset: OUT, easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" },
        { transform: "none", offset: HALF },
        { transform: "none", offset: 1 },
      ],
      OPENING,
    ),
    sheet.querySelector(".answer-foot")!.animate(
      [
        { transform: "rotateX(180deg)", offset: 0 },
        { transform: "rotateX(180deg)", offset: HALF - 0.08, easing: "cubic-bezier(0.4, 0, 0.3, 1)" },
        { transform: "rotateX(0deg)", offset: 1 },
      ],
      OPENING,
    ),
    sheet.querySelector(".answer-shade")!.animate(
      [
        { opacity: 0.5, offset: 0 },
        { opacity: 0.5, offset: HALF },
        { opacity: 0, offset: 1 },
      ],
      OPENING,
    ),
    sheet.querySelector(".answer-words")!.animate(
      [
        { opacity: 0, offset: 0 },
        { opacity: 0, offset: 0.78 },
        { opacity: 1, offset: 1 },
      ],
      OPENING,
    ),
  ];
}

/** `look` picks the paper, the wax and the tilt. */
export default function Envelope({ question, look, children }: { question: string; look: number; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [opened, setOpened] = useState(false);
  // The server can't know which letters were read.
  const read = useSyncExternalStore(never, () => readLetters().includes(question), () => false);
  const broken = opened || read; // the wax stays cracked after the letter goes back in
  const letter = useRef<HTMLDivElement>(null);
  const moves = useRef<Animation[]>([]);
  const atOnce = useRef(false);

  function toggle(next: boolean) {
    setOpen(next);
    if (!next) return;
    setOpened(true);
    remember(question);
  }

  function press() {
    play(broken ? "page" : "seal");
    if (!owlCalled) play("owl");
    owlCalled = true;
    toggle(!open);
  }

  // React can't write hidden="until-found", which lets the browser's search look inside a closed letter and
  // open it. So this effect owns the attribute. Browsers that don't know the value get a plain `hidden`.
  useLayoutEffect(() => {
    const box = letter.current;
    const item = box?.closest("li");
    if (!box || !item) return;
    const still = atOnce.current || matchMedia("(prefers-reduced-motion: reduce)").matches;
    atOnce.current = false;

    const settle = () => {
      moves.current.forEach((move) => move.cancel());
      moves.current = [];
      delete (box.firstElementChild as HTMLElement).dataset.folded;
      if (open) box.removeAttribute("hidden");
      else box.setAttribute("hidden", "onbeforematch" in box ? "until-found" : "");
    };

    const wasOpen = !box.hasAttribute("hidden");
    // Nothing to move if it is already as it should be, such as when the visitor comes back to this page.
    if (still || (!moves.current.length && (open === wasOpen || !broken))) return settle();

    // Pressed again half-way: the same moves run back from where they are.
    if (!moves.current.length) {
      box.removeAttribute("hidden");
      moves.current = unfold(box, item);
      if (!open) for (const move of moves.current) move.currentTime = LENGTH;
    }
    for (const move of moves.current) {
      move.updatePlaybackRate(open ? 1 : BACK);
      move.play();
    }
    moves.current[0].onfinish = settle;
  }, [open, broken]);

  // Leaving the page half-way must not leave a letter half open.
  useEffect(
    () => () => {
      moves.current.forEach((move) => move.finish());
    },
    [],
  );

  // The browser's search has found something in here. It scrolls to it next, so open without sliding.
  useEffect(() => {
    const box = letter.current;
    const reveal = () => {
      atOnce.current = true;
      flushSync(() => toggle(true));
    };
    box?.addEventListener("beforematch", reveal);
    return () => box?.removeEventListener("beforematch", reveal);
  });

  const paper = papers[look % papers.length];
  const wax = waxes[look % waxes.length];

  return (
    <div className="post-item" data-tilt={look % 5} data-broken={broken ? "" : undefined}>
      <h3>
        <button type="button" className="envelope" aria-expanded={open} aria-controls={id} onClick={press}>
          <Image src={paper} alt="" fill unoptimized />
          <span className="envelope-address">{question}</span>
          {/* Half of the wax stays on the envelope, and half lifts with the flap. */}
          <Image className="envelope-wax" src={wax} alt="" unoptimized />
          <span className="envelope-flap">
            <Image className="envelope-strap" src={strap} alt="" unoptimized />
            <Image className="envelope-wax" src={wax} alt="" unoptimized />
          </span>
        </button>
      </h3>
      <div ref={letter} id={id} className="answer">
        <div className="answer-sheet">
          <span className="answer-top" />
          <span className="answer-foot">
            <span className="answer-shade" />
          </span>
          <div className="answer-words">{children}</div>
        </div>
      </div>
    </div>
  );
}
