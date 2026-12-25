"use client";
import Image from "next/image";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { FaqItem } from "@/data/types";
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

const SLIDE = { duration: 380, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)", fill: "both" } as const;

// The owl calls when the first letter of a visit is opened, not every time.
let owlCalled = false;

/** Everything lying lower in the pile than `item`. On a phone the second pile lies under the first. */
function below(item: Element) {
  const found: Element[] = [];
  for (let next = item.nextElementSibling; next; next = next.nextElementSibling) found.push(next);
  const pile = item.parentElement;
  const other = pile?.nextElementSibling;
  if (pile && other && other.getBoundingClientRect().left < pile.getBoundingClientRect().right) found.push(other);
  return found;
}

/** `look` picks the paper, the wax and the tilt. */
export default function Envelope({ faq, look }: { faq: FaqItem; look: number }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [broken, setBroken] = useState(false); // the wax stays cracked after the letter goes back in
  const letter = useRef<HTMLDivElement>(null);
  const atOnce = useRef(false);

  function toggle(next: boolean) {
    setOpen(next);
    if (next) setBroken(true);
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
    const hide = () => box.setAttribute("hidden", "onbeforematch" in box ? "until-found" : "");
    const still = atOnce.current || matchMedia("(prefers-reduced-motion: reduce)").matches;
    atOnce.current = false;

    const wasOpen = !box.hasAttribute("hidden");

    if (open) box.removeAttribute("hidden");
    else if (!broken || still) return hide();
    // Nothing to move if it is already as it should be, such as when the visitor comes back to this page.
    if (still || open === wasOpen) return;

    // Only transforms move: the page takes its new height at once, and the pile slides to meet it.
    const withLetter = item.offsetHeight;
    box.style.display = "none";
    const shift = `translateY(${item.offsetHeight - withLetter}px)`;
    box.style.display = "";
    const frames = (away: string) => (open ? [{ transform: away }, { transform: "none" }] : [{ transform: "none" }, { transform: away }]);
    const moves = [
      ...below(item).map((element) => element.animate(frames(shift), SLIDE)),
      ...Array.from(box.children, (sheet) => sheet.animate(frames("translateY(-100%)"), SLIDE)),
    ];
    const end = () => moves.forEach((move) => move.cancel());
    moves[0].onfinish = () => {
      if (!open) hide();
      end();
    };
    return end;
  }, [open, broken]);

  // The browser's search has found something in here. It scrolls to it next, so open without sliding.
  useEffect(() => {
    const box = letter.current;
    const reveal = () => {
      atOnce.current = true;
      flushSync(() => toggle(true));
    };
    box?.addEventListener("beforematch", reveal);
    return () => box?.removeEventListener("beforematch", reveal);
  }, []);

  const paper = papers[look % papers.length];
  const wax = waxes[look % waxes.length];

  return (
    <div className="post-item" data-tilt={look % 5} data-broken={broken ? "" : undefined}>
      <h3>
        <button type="button" className="envelope" aria-expanded={open} aria-controls={id} onClick={press}>
          <Image src={paper} alt="" fill unoptimized />
          <span className="envelope-address">{faq.question}</span>
          <Image className="envelope-strap" src={strap} alt="" unoptimized />
          <span className="envelope-seal">
            <Image src={wax} alt="" unoptimized />
            <Image src={wax} alt="" unoptimized />
          </span>
        </button>
      </h3>
      <div ref={letter} id={id} className="letter">
        <div className="letter-sheet">
          <p>{faq.answer}</p>
        </div>
      </div>
    </div>
  );
}
