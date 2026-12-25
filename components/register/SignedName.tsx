"use client";
import { useLayoutEffect, useRef } from "react";
import { calm } from "@/lib/scene/fly";
import { play } from "@/lib/sound";

const LETTER_MS = 48;
const LONGEST_MS = 1300; // however long the name is
const STAMP_MS = 240;

type Props = { name: string; event: string; write: boolean; onSigned: () => void };

/** The team's name, written with a pen, and a wax seal stamped beside it. With `write` off, both are simply there. */
export default function SignedName({ name, event, write, onSigned }: Props) {
  const box = useRef<HTMLDivElement>(null);
  const signed = useRef(!write); // once is enough, also when the visitor comes back from another page

  // Before the first paint, or the finished name would flash.
  useLayoutEffect(() => {
    if (signed.current) return;
    const words = box.current!.querySelector<HTMLElement>(".signed-name")!;
    const seal = box.current!.querySelector<HTMLElement>(".signed-seal")!;
    const steps: Animation[] = [];
    let sheet: HTMLElement | null = null;
    let left = false;

    const end = () => {
      if (left) return;
      left = signed.current = true;
      removeEventListener("pointerdown", end);
      removeEventListener("keydown", end);
      steps.forEach((step) => step.cancel());
      sheet?.remove();
      delete box.current?.dataset.writing;
      onSigned();
    };

    try {
      if (calm()) throw new Error("no motion");
      box.current!.dataset.writing = "";
      sheet = writeOver(words, steps);
      const written = Math.max(...steps.map((step) => Number(step.effect!.getComputedTiming().endTime)));
      const stamp = seal.animate(
        [{ opacity: 0, transform: "scale(1.9) rotate(4deg)" }, { opacity: 1, offset: 0.5 }, { opacity: 1, transform: "none" }],
        { delay: written, duration: STAMP_MS, easing: "cubic-bezier(.5,0,.9,.5)", fill: "both" },
      );
      steps.push(stamp);
      play("ink");
      addEventListener("pointerdown", end);
      addEventListener("keydown", end);
      stamp.finished.then(end, () => {});
    } catch {
      end(); // the name and the seal are already on the page
    }
    return () => {
      // Taken off the page half-way
      if (left) return;
      left = true;
      removeEventListener("pointerdown", end);
      removeEventListener("keydown", end);
      steps.forEach((step) => step.cancel());
      sheet?.remove();
    };
  }, [onSigned]);

  return (
    <div className="signed" ref={box}>
      <p className="signed-name" dir="auto">
        {name}
      </p>
      <p className="signed-event">{event}</p>
      {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
      <img className="signed-seal" src="/art/seal.webp" alt="" width={440} height={440} />
    </div>
  );
}

/**
 * Lays a copy of each line exactly over the name, and uncovers it from the side the script starts on.
 * A line is a window that slides one way with the words sliding the other way inside it, so the words stand still
 * and only `transform` moves. Lines are never cut inside, so joined scripts keep their shapes.
 */
function writeOver(words: HTMLElement, steps: Animation[]) {
  const sheet = document.createElement("div");
  sheet.className = "signed-sheet";
  sheet.setAttribute("aria-hidden", "true");
  words.parentElement!.append(sheet);
  const origin = sheet.getBoundingClientRect();
  const style = getComputedStyle(words);
  const backwards = style.direction === "rtl";
  const pad = parseFloat(style.fontSize) * 0.4; // slanted and tall letters reach outside their line
  const lines = linesOf(words);
  const letters = [...words.textContent!].length;
  const pace = Math.min(LETTER_MS, LONGEST_MS / letters);
  const whole = lines.reduce((sum, line) => sum + line.width, 0);
  const total = Math.max(350, pace * letters);

  const quill = document.createElement("img");
  quill.src = "/art/book-quill.webp";
  quill.alt = "";
  quill.className = "signed-quill";

  const path: Keyframe[] = [];
  let before = 0;
  for (const line of lines) {
    const [x, y, w, h] = [line.left - origin.left - pad, line.top - origin.top - pad, line.width + pad * 2, line.height + pad * 2];
    const hole = document.createElement("div");
    const text = document.createElement("span");
    text.textContent = line.text;
    text.dir = style.direction;
    text.style.cssText = `padding:${pad}px`;
    hole.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`;
    hole.append(text);
    sheet.append(hole);
    const from = backwards ? w : -w;
    const timing: KeyframeAnimationOptions = { delay: (before / whole) * total, duration: (line.width / whole) * total, fill: "both" };
    steps.push(hole.animate({ transform: [`translateX(${from}px)`, "translateX(0px)"] }, timing));
    steps.push(text.animate({ transform: [`translateX(${-from}px)`, "translateX(0px)"] }, timing));

    // The nib goes up and down as it writes, and lifts to the next line.
    const strokes = Math.max(2, Math.round(line.width / 13));
    for (let i = 0; i <= strokes; i++) {
      const along = (backwards ? 1 - i / strokes : i / strokes) * line.width;
      const up = i % 2 ? line.height * 0.42 : line.height * 0.72;
      path.push({
        offset: Math.min(1, (before + (line.width * i) / strokes) / whole),
        transform: `translate(${line.left - origin.left + along}px, ${line.top - origin.top + up}px)`,
      });
    }
    before += line.width;
  }
  sheet.append(quill);
  steps.push(quill.animate(path, { duration: total, fill: "both" }));
  steps.push(quill.animate({ opacity: [1, 0] }, { delay: total, duration: 160, fill: "both" }));
  return sheet;
}

type Line = { text: string; left: number; top: number; width: number; height: number };

/** Where the browser broke the name into lines. */
function linesOf(words: HTMLElement): Line[] {
  const node = words.firstChild as Text;
  const range = document.createRange();
  const lines: { from: number; to: number; middle: number }[] = [];
  let at = 0;
  for (const { segment } of new Intl.Segmenter(undefined, { granularity: "grapheme" }).segment(node.data)) {
    range.setStart(node, at);
    range.setEnd(node, at + segment.length);
    const box = range.getBoundingClientRect();
    const middle = box.top + box.height / 2;
    const line = lines.at(-1);
    if (line && (!box.height || Math.abs(line.middle - middle) < box.height / 2)) line.to = at + segment.length;
    else lines.push({ from: at, to: at + segment.length, middle });
    at += segment.length;
  }
  return lines.map(({ from, to }) => {
    range.setStart(node, from);
    range.setEnd(node, to);
    const { left, top, width, height } = range.getBoundingClientRect();
    return { text: node.data.slice(from, to).trimEnd(), left, top, width, height };
  });
}
