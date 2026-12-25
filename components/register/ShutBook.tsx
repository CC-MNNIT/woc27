import type { CSSProperties } from "react";
import { registerSection } from "@/data/site";
import type { Phase } from "@/lib/registration/dates";
import { daysLeft } from "@/lib/registration/days-left";

/** The candle has a ring in its wax for each of the last days. */
const RINGS = 14;

/** Before registration opens and after it closes. `phase` and `days` are null in the built page, which can't know the date. */
export default function ShutBook({ phase, days }: { phase: Phase | null; days: number | null }) {
  const closed = phase === "closed";
  const burning = closed ? 0 : Math.min(Math.max(days ?? RINGS, 0), RINGS);
  return (
    <div className="shut-book">
      <div className="shut-picture" aria-hidden="true">
        {/* oxlint-disable nextjs/no-img-element -- already sized and compressed */}
        <picture>
          <source media="(max-width: 54rem)" srcSet="/art/book-shut-tall.webp" />
          <img className="shut-cover" src="/art/book-shut-wide.webp" alt="" loading="lazy" decoding="async" />
        </picture>
        <img className="shut-seal" src="/art/seal.webp" alt="" loading="lazy" decoding="async" />
        <div className="hour-candle" style={{ "--burnt": RINGS - burning } as CSSProperties}>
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
        {closed ? (
          <p className="notice">{registerSection.closed}</p>
        ) : (
          <>
            {/* Its line is there from the start, so nothing moves when the browser fills it in. */}
            <p className="days-left">{days !== null && daysLeft(days)}</p>
            <p className="notice">{registerSection.notOpen}</p>
            <p>{registerSection.closes}</p>
          </>
        )}
        <noscript>
          <p>{registerSection.noScript}</p>
        </noscript>
      </div>
    </div>
  );
}
