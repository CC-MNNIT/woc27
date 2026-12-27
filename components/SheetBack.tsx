"use client";
import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { eventsSection } from "@/content/events";
import type { EventDetails, EventId } from "@/content/types";
import { calm } from "@/lib/scene/fly";
import { play } from "@/lib/sound";

/** The dates in these come from the server. */
type Details = Omit<EventDetails, "schedule" | "rules"> & { schedule?: { when: ReactNode; what: string }[]; rules: ReactNode[] };
type Props = { id: EventId; name: string; details: Details };

const words = eventsSection.details;

// One turn of the sheet, in ms: the front turns away until only its edge is seen, then the back comes round.
const AWAY = 210;
const ROUND = 330;
const DEEP = "perspective(1700px)";

/** The moves of one turn, from the place where the front is now to the place of the back. Backwards they turn it back. */
function turnOver(front: HTMLElement, back: HTMLElement) {
  const [a, b] = [front.getBoundingClientRect(), back.getBoundingClientRect()];
  const x = a.x + a.width / 2 - b.x - b.width / 2;
  const y = a.y + a.height / 2 - b.y - b.height / 2;
  return [
    front.animate(
      { transform: [`${DEEP} rotateY(0deg)`, `${DEEP} rotateY(-90deg)`] },
      { duration: AWAY, endDelay: ROUND, easing: "cubic-bezier(0.45, 0, 0.8, 0.5)", fill: "both" },
    ),
    back.animate(
      { transform: [`translate(${x}px, ${y}px) ${DEEP} rotateY(90deg) scale(${a.height / b.height})`, `translate(0px, 0px) ${DEEP} rotateY(0deg) scale(1)`] },
      { duration: ROUND, delay: AWAY, easing: "cubic-bezier(0.18, 0.65, 0.3, 1)", fill: "both" },
    ),
  ];
}

/**
 * The button on an event's parchment that turns it over, and the other side with the details and rules. A native modal
 * dialog keeps the focus inside, closes on Escape and gives the focus back. The `command` attributes open and close it
 * without JavaScript, only without the turn.
 */
export default function SheetBack({ id, name, details }: Props) {
  const button = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const page = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const moves = useRef<Animation[]>([]);

  const front = () => button.current!.closest<HTMLElement>(".room-leaf")!;

  const turn = async (back: boolean) => {
    front().dataset.turned = "half";
    const now = (moves.current = turnOver(front(), page.current!));
    if (back) now.forEach((move) => move.reverse());
    const finished = await Promise.all(now.map((move) => move.finished)).then(() => true, () => false);
    if (!finished || !dialog.current) return;
    if (dialog.current.dataset.closing !== undefined) return dialog.current.close();
    front().dataset.turned = "over";
    now.forEach((move) => move.cancel());
    moves.current = [];
  };

  const open = () => {
    if (dialog.current!.open) return;
    dialog.current!.showModal();
    title.current!.parentElement!.scrollTop = 0;
    title.current!.focus({ preventScroll: true }); // screen readers start here, and the arrow keys scroll the text
    play("page");
    if (calm()) front().dataset.turned = "over";
    else void turn(false);
  };

  const close = () => {
    const { open, dataset } = dialog.current!;
    if (!open || dataset.closing !== undefined) return;
    play("page");
    if (calm()) return dialog.current!.close();
    dataset.closing = "";
    // Still turning over: it goes back from where it is.
    if (moves.current.length) moves.current.forEach((move) => move.reverse());
    else void turn(true);
  };

  // Also after a second Escape, when the browser closes it at once
  const closed = () => {
    moves.current.forEach((move) => move.cancel());
    moves.current = [];
    delete dialog.current?.dataset.closing;
    if (button.current) delete front().dataset.turned;
  };

  // The browser's back button leads to another room or page, where this sheet has no place.
  useEffect(() => {
    const sheet = dialog.current!;
    const leave = () => sheet.close();
    window.addEventListener("hashchange", leave);
    return () => {
      window.removeEventListener("hashchange", leave);
      leave();
    };
  }, []);

  const closes = {
    type: "button",
    ...{ command: "close", commandfor: `${id}-details` },
    onClick: (event: MouseEvent) => {
      event.preventDefault();
      close();
    },
  } as const;

  return (
    <>
      <button
        ref={button}
        type="button"
        className="button room-turn"
        aria-haspopup="dialog"
        aria-label={`${words.open}: ${name}`}
        {...{ command: "show-modal", commandfor: `${id}-details` }}
        onClick={(event) => {
          event.preventDefault();
          open();
        }}
      >
        {words.open}
      </button>
      <dialog
        ref={dialog}
        id={`${id}-details`}
        className="room-over"
        aria-labelledby={`${id}-details-name`}
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClose={closed}
      >
        <button className="room-outside" tabIndex={-1} aria-hidden="true" {...closes} />
        <div ref={page} className="room-page">
          {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- it scrolls, so the keyboard must reach it */}
          <section className="room-words" tabIndex={0} aria-labelledby={`${id}-details-name`}>
            <p className="story">{details.story}</p>
            <h2 ref={title} id={`${id}-details-name`} tabIndex={-1}>{name}</h2>
            <div className="room-columns">
              <div>
                <section>
                  <h3>{words.about}</h3>
                  {details.about.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </section>
                {details.schedule && (
                  <section>
                    <h3>{words.schedule}</h3>
                    <dl className="room-dates">
                      {details.schedule.map(({ when, what }) => (
                        <div key={what}>
                          <dt>{when}</dt>
                          <dd>{what}</dd>
                        </div>
                      ))}
                    </dl>
                  </section>
                )}
              </div>
              <div>
                {details.marks && (
                  <section>
                    <h3>{words.marks}</h3>
                    <p>{details.marks.intro}</p>
                    <ul className="room-marks">
                      {details.marks.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </section>
                )}
                <section>
                  <h3>{words.rules}</h3>
                  {details.rules.length ? (
                    <ol className="room-rules">
                      {details.rules.map((rule, i) => (
                        <li key={i}>{rule}</li>
                      ))}
                    </ol>
                  ) : (
                    <p>{words.soon}</p>
                  )}
                </section>
              </div>
            </div>
          </section>
          <div className="room-foot">
            <button {...closes}>{words.back}</button>
          </div>
        </div>
      </dialog>
    </>
  );
}
