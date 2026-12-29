"use client";
import { useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { keepCornerFree } from "@/lib/post/aside";
import { courier } from "@/lib/post/courier";
import { lying, nextTab, press } from "@/lib/post/desk";
import { watch } from "@/lib/post/gaze";
import { letterRack, type How } from "@/lib/post/letters";
import { onRead, readLetters, remember } from "@/lib/post/read";
import { play } from "@/lib/sound";

type Letter = { question: string; answer: ReactNode };
type Subject = { id: string; name: string; short?: string; letters: Letter[] };

const DESK = "(min-width: 72rem)"; // as in styles/faq.css
const onDesk = (change: () => void) => {
  const wide = matchMedia(DESK);
  wide.addEventListener("change", change);
  return () => wide.removeEventListener("change", change);
};

// The owl calls when the first letter of a visit is opened, not every time.
let owlCalled = false;

/** One question on its shelf, and its answer. The answer comes right after it in the page, wherever it is seen. */
function Shelf({ letter: { question, answer }, as: Heading, open, read, onPress }: { letter: Letter; as: "h3" | "h4"; open: boolean; read: boolean; onPress: () => void }) {
  const id = useId();
  return (
    <>
      <Heading className="shelf">
        <button type="button" aria-expanded={open} aria-controls={id} onClick={onPress}>
          <span className="shelf-hole" data-read={open || read || undefined}>
            <span className="post-feather" />
          </span>
          <span className="shelf-words">{question}</span>
        </button>
      </Heading>
      <div id={id} className="post-box" data-letter={question}>
        <div className="post-letter">
          <span className="post-paper" />
          <span className="post-shade" />
          <div className="post-words">
            <p className="post-title" aria-hidden="true">
              {question}
            </p>
            {answer}
          </div>
        </div>
      </div>
    </>
  );
}

/** The letter rack: a subject at a time, and `last` below every one of them. As HTML all letters lie open, for a page without script. */
export default function OwlPost({ subjects, last, label }: { subjects: Subject[]; last: Letter; label: string }) {
  const id = useId();
  const [at, setAt] = useState(0);
  const [opened, setOpened] = useState<Record<string, string[]>>({});
  const desk = useSyncExternalStore(onDesk, () => matchMedia(DESK).matches, () => false);
  const read: string[] = JSON.parse(useSyncExternalStore(onRead, readLetters, () => "[]"));

  const rack = useRef<HTMLDivElement>(null);
  const letters = useRef<ReturnType<typeof letterRack>>(null);
  const owl = useRef<ReturnType<typeof courier>>(null);
  const how = useRef<How>("now");
  const flies = useRef<"bring" | "leave" | null>(null); // what the owl does about the letter that opens next

  const { id: subject, letters: here } = subjects[at];
  const room = { desk, first: here[0].question };
  const open = lying(opened[subject], room);
  const lies = JSON.stringify(open);

  // This effect owns every `hidden` in the rack: React can't write hidden="until-found".
  useLayoutEffect(() => {
    letters.current ??= letterRack(rack.current!);
    owl.current ??= courier(rack.current!.closest("section")!.querySelector<HTMLElement>(".owlery-room")!);
    letters.current.arrange({ subject, open: JSON.parse(lies), desk, how: how.current });
    const box = Array.from(rack.current!.querySelectorAll<HTMLElement>("[data-letter]")).find(({ dataset }) => dataset.letter === JSON.parse(lies)[0]);
    if (flies.current && box) {
      const letter = box.querySelector<HTMLElement>(".post-letter")!.getBoundingClientRect();
      if (flies.current === "leave") owl.current.leave(letter);
      else owl.current.bring(box.closest("[data-shelf]")!.querySelector(".shelf-hole")!.getBoundingClientRect(), letter);
    } else if (how.current !== "press") owl.current.vanish();
    flies.current = null;
    how.current = "now";
  }, [subject, lies, desk]);

  useEffect(() => {
    const stop = watch(rack.current!.closest("section")!);
    return () => {
      stop();
      letters.current?.settle();
      owl.current?.stop();
    };
  }, []);

  // Without a desk the words are as wide as the screen.
  useEffect(() => {
    if (!desk) return keepCornerFree(rack.current!.parentElement!.querySelectorAll(".owlery-intro, .owlery-subjects, .owlery-rack"));
  }, [desk]);

  // The browser's search has found something in here, and scrolls to it next. So it opens without moving.
  useEffect(() => {
    const box = rack.current!;
    const reveal = ({ target }: Event) => {
      const found = target as HTMLElement;
      const panel = found.closest<HTMLElement>("[data-panel]")?.dataset.panel ?? subject;
      const letter = found.dataset.letter;
      how.current = "now";
      flushSync(() => {
        setAt(subjects.findIndex((one) => one.id === panel));
        if (letter) setOpened((before) => ({ ...before, [panel]: [...(before[panel] ?? []).filter((other) => other !== letter), letter] }));
      });
    };
    box.addEventListener("beforematch", reveal);
    return () => box.removeEventListener("beforematch", reveal);
  }, [subject, subjects]);

  function pressLetter(question: string) {
    if (desk && open.includes(question)) return; // it lies there already
    const next = press(opened[subject], question, room);
    play(read.includes(question) ? "page" : "seal");
    if (!owlCalled) play("owl");
    if (desk && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const does = owl.current!.press(!owlCalled);
      if (does === "vanish") owl.current!.vanish();
      else if (does !== "keep") flies.current = does;
    }
    owlCalled = true;
    remember(question, ...open);
    how.current = flies.current === "bring" ? "bring" : "press";
    setOpened({ ...opened, [subject]: next });
  }

  function turnTo(next: number) {
    if (next === at) return;
    if (open.length) remember(...open); // also the one that lay there from the start
    how.current = "turn";
    setAt(next);
  }

  function key(event: KeyboardEvent<HTMLButtonElement>) {
    const next = nextTab(event.key, at, subjects.length);
    if (next === null || event.altKey || event.ctrlKey || event.metaKey) return;
    event.preventDefault();
    turnTo(next);
    (event.currentTarget.parentElement!.children[next] as HTMLElement).focus();
  }

  const shelf = (letter: Letter, as: "h3" | "h4") => (
    <Shelf letter={letter} as={as} open={open.includes(letter.question)} read={read.includes(letter.question)} onPress={() => pressLetter(letter.question)} />
  );

  return (
    <>
      <div role="tablist" aria-label={label} className="owlery-subjects">
        {subjects.map(({ id: one, name, short }, i) => (
          <button key={one} type="button" role="tab" id={`${id}-${one}`} aria-selected={i === at} aria-controls={`${id}-${one}-letters`} tabIndex={i === at ? 0 : -1} onClick={() => turnTo(i)} onKeyDown={key}>
            {short ? (
              <>
                <span className="subject-long">{name}</span>
                <span className="subject-short">{short}</span>
              </>
            ) : (
              name
            )}
          </button>
        ))}
      </div>
      <div ref={rack} className="owlery-rack">
        {subjects.map((one) => (
          <div key={one.id} role="tabpanel" id={`${id}-${one.id}-letters`} aria-labelledby={`${id}-${one.id}`} data-panel={one.id}>
            <h3 className="rack-subject">{one.name}</h3>
            <ul>
              {one.letters.map((letter) => (
                <li key={letter.question} data-shelf data-slides>
                  {shelf(letter, "h4")}
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div className="rack-last" data-shelf data-slides>
          {shelf(last, "h3")}
        </div>
        <div className="rack-foot" data-slides />
      </div>
    </>
  );
}
