import type { CSSProperties } from "react";
import { registerSection } from "@/data/site";

/** The candle is drawn with this many rings of wax. All of them have burnt once registration has closed. */
const RINGS = 14;

/** After registration closes, and in the built page, until the browser knows the date and shows the form. */
export default function ShutBook({ closed }: { closed: boolean }) {
  return (
    <div className="shut-book">
      <div className="shut-picture" aria-hidden="true">
        {/* oxlint-disable nextjs/no-img-element -- already sized and compressed */}
        <picture>
          <source media="(max-width: 54rem)" srcSet="/art/book-shut-tall.webp" />
          <img className="shut-cover" src="/art/book-shut-wide.webp" alt="" loading="lazy" decoding="async" />
        </picture>
        <img className="shut-seal" src="/art/seal.webp" alt="" loading="lazy" decoding="async" />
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
        <p className="notice">{closed ? registerSection.closed : registerSection.closes}</p>
        <noscript>
          <p>{registerSection.noScript}</p>
        </noscript>
      </div>
    </div>
  );
}
