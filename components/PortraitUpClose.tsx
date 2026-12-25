"use client";
import { useRef, useState } from "react";
import Icon from "@/components/Icon";
import Portrait from "@/components/Portrait";
import { people } from "@/data/site";
import type { IconName } from "@/data/types";

export type PersonLink = { site: IconName; label: string; href: string };
type Props = { frame: string; name: string; photo?: string; links: PersonLink[] };

const MOVE = { duration: 420, easing: "cubic-bezier(0.2, 0.75, 0.25, 1)" };

/** Where the picture hangs on the wall, seen from where it is now. */
function wayBack(wall: Element, near: HTMLElement) {
  const [a, b] = [wall.getBoundingClientRect(), near.getBoundingClientRect()];
  const x = a.x + a.width / 2 - b.x - b.width / 2;
  const y = a.y + a.height / 2 - b.y - b.height / 2;
  return `translate(${x}px, ${y}px) scale(${a.width / b.width})`;
}

/** A portrait on the wall that can be taken down and held close. A native modal dialog keeps the focus inside, closes on Escape and gives the focus back. */
export default function PortraitUpClose({ frame, name, photo, links }: Props) {
  const hook = useRef<HTMLButtonElement>(null);
  const sheet = useRef<HTMLDialogElement>(null);
  const near = useRef<HTMLDivElement>(null);
  const [away, setAway] = useState(false); // off the wall

  const fly = (back: boolean) => {
    if (!hook.current || !near.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const from = { transform: wayBack(hook.current, near.current) };
    const to = { transform: "none" };
    return near.current.animate(back ? [to, from] : [from, to], { ...MOVE, duration: back ? 260 : MOVE.duration, fill: back ? "forwards" : "none" });
  };

  const open = () => {
    if (sheet.current?.open) return;
    sheet.current?.showModal();
    setAway(true);
    fly(false);
  };

  const close = async () => {
    if (!sheet.current?.open || sheet.current.dataset.closing) return;
    sheet.current.dataset.closing = "";
    const flight = fly(true);
    await flight?.finished.catch(() => {});
    delete sheet.current.dataset.closing;
    sheet.current.close();
    flight?.cancel();
  };

  return (
    <>
      <button
        ref={hook}
        type="button"
        className="portrait-hook"
        data-away={away || undefined}
        aria-haspopup="dialog"
        aria-label={people.open.replace("{name}", name)}
        onClick={open}
      >
        <Portrait frame={frame} name={name} photo={photo} />
      </button>
      <dialog
        ref={sheet}
        className="portrait-close"
        aria-label={name}
        onCancel={(event) => {
          event.preventDefault();
          void close();
        }}
        onClose={() => setAway(false)}
        onClick={(event) => {
          // everything that isn't the picture or the words is outside
          if (!(event.target as Element).closest(".portrait-near, .portrait-words, button")) void close();
        }}
      >
        <button type="button" className="portrait-back" aria-label={people.close} onClick={() => void close()}>
          <Icon name="close" size={26} />
        </button>
        <div ref={near} className="portrait-near">
          {away && <Portrait frame={frame} name={name} photo={photo} />}
        </div>
        <div className="portrait-words">
          <h2>{name}</h2>
          {links.length > 0 && (
            <ul>
              {links.map(({ site, label, href }) => (
                <li key={site}>
                  <a href={href} aria-label={people.link.replace("{name}", name).replace("{site}", label)}>
                    <Icon name={site} size={24} />
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </dialog>
    </>
  );
}
