"use client";
import { useRef, useState, type CSSProperties } from "react";
import { registerSection } from "@/content/registration";
import type { Phase } from "@/lib/registration/dates";
import { calm } from "@/lib/scene/fly";
import { play } from "@/lib/sound";
import { CRACK_MS, openBook } from "./open-book";

/** The candle is drawn with this many rings of wax. All of them have burnt once registration has closed. */
const RINGS = 14;

/** The book is shut until the visitor breaks its seal, before registration opens, and after it closes. `phase` is null in the built page. */
export default function ShutBook({ phase }: { phase: Phase | null }) {
  const closed = phase === "closed";
  // Sealed shut until 7 January: no seal to break.
  const locked = closed || phase === "before";
  const book = useRef<HTMLDivElement>(null);
  const [broken, setBroken] = useState(false);

  const breakSeal = () => {
    if (broken) return;
    setBroken(true);
    play("seal");
    setTimeout(() => book.current && openBook(book.current), calm() ? 0 : CRACK_MS);
  };

  return (
    <div ref={book} className="shut-book" data-broken={broken || undefined}>
      <div className="shut-picture" aria-hidden="true">
        {/* oxlint-disable nextjs/no-img-element -- already sized and compressed */}
        <picture>
          <source media="(max-width: 54rem)" srcSet="/art/book-shut-tall.webp" />
          <img className="shut-cover" src="/art/book-shut-wide.webp" alt="" loading="lazy" decoding="async" />
        </picture>
        {closed && <img className="shut-seal" src="/art/seal.webp" alt="" loading="lazy" decoding="async" />}
        {/* Unseen, so that it is ready when the book opens */}
        {!closed && <img className="shut-next" src="/art/book-cover.webp" alt="" loading="lazy" decoding="async" />}
        <div className="hour-candle" style={{ "--burnt": closed ? RINGS : 0 } as CSSProperties}>
          <div className="hour-wax">
            <img src="/art/book-wax.webp" alt="" loading="lazy" decoding="async" />
          </div>
          <img className="hour-dish" src="/art/book-dish.webp" alt="" loading="lazy" decoding="async" />
          {!closed && (
            <div className="hour-flame">
              <img src="/art/book-flame.webp" alt="" loading="lazy" decoding="async" />
            </div>
          )}
        </div>
        {/* oxlint-enable nextjs/no-img-element */}
      </div>
      <div className="shut-label">
        <h2>{registerSection.title}</h2>
        <p className="notice">{closed ? registerSection.closed : phase === "before" ? registerSection.notOpen : registerSection.closes}</p>
        {!locked && <p className="seal-hint">{registerSection.seal}</p>}
        <noscript>
          <p>{registerSection.noScript}</p>
        </noscript>
      </div>
      {!locked && (
        <button type="button" className="shut-seal" aria-label={registerSection.seal} onClick={breakSeal}>
          <i />
          <i />
        </button>
      )}
    </div>
  );
}
