"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { registerSection } from "@/content/registration";
import { phaseAt, untilClosed } from "@/lib/registration/dates";
import { calm } from "@/lib/scene/fly";
import { play } from "@/lib/sound";
import { CRACK_MS, openBook, openBookToPage } from "./open-book";

/** The candle is drawn with this many rings of wax. All of them have burnt once registration has closed. */
const RINGS = 14;

/** The book is shut until the visitor breaks its seal, and again after registration closes. */
export default function ShutBook({
  closed: closedProp,
  redirectTo,
  pretendNow = null,
}: {
  closed?: boolean;
  redirectTo?: string;
  pretendNow?: number | null;
}) {
  const book = useRef<HTMLDivElement>(null);
  const cleanupPortal = useRef<(() => void) | null>(null);
  const crackTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const router = useRouter();
  const [broken, setBroken] = useState(false);

  const clientClosed = useSyncExternalStore(
    (changed) => {
      if (closedProp !== undefined || pretendNow !== null) return () => {};
      let timer: ReturnType<typeof setTimeout>;
      const wait = () => {
        clearTimeout(timer);
        const left = untilClosed(Date.now());
        if (left !== null) timer = setTimeout(tick, left);
      };
      const tick = () => (changed(), wait());
      wait();
      document.addEventListener("visibilitychange", tick);
      return () => {
        clearTimeout(timer);
        document.removeEventListener("visibilitychange", tick);
      };
    },
    () => (closedProp !== undefined ? closedProp : phaseAt(pretendNow ?? Date.now()) === "closed"),
    () => closedProp ?? false,
  );

  const closed = closedProp ?? clientClosed;

  useEffect(() => {
    if (!redirectTo) return;
    if (!closed) router.prefetch(redirectTo);
    const reset = (event: PageTransitionEvent) => {
      if (event.persisted) {
        cleanupPortal.current?.();
        cleanupPortal.current = null;
        setBroken(false);
      }
    };
    window.addEventListener("pageshow", reset);
    return () => {
      window.removeEventListener("pageshow", reset);
      if (crackTimer.current) clearTimeout(crackTimer.current);
    };
  }, [redirectTo, closed, router]);

  const breakSeal = () => {
    if (broken) return;
    setBroken(true);
    play("seal");
    const delay = calm() ? 0 : CRACK_MS;
    if (redirectTo) {
      crackTimer.current = setTimeout(() => {
        if (book.current) {
          cleanupPortal.current = openBookToPage(book.current, () => router.push(redirectTo));
        } else {
          router.push(redirectTo);
        }
      }, delay);
    } else {
      setTimeout(() => book.current && openBook(book.current), delay);
    }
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
        {!closed && (
          <img className="shut-next" src="/art/book-cover.webp" alt="" loading="lazy" decoding="async" />
        )}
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
        {!closed && <p className="seal-hint">{registerSection.seal}</p>}
        <noscript>
          {redirectTo ? (
            <p>
              <Link href={redirectTo}>{registerSection.portal.button}</Link>
            </p>
          ) : (
            <p>{registerSection.noScript}</p>
          )}
        </noscript>
      </div>
      {!closed && (
        <button type="button" className="shut-seal" aria-label={registerSection.seal} onClick={breakSeal}>
          <i />
          <i />
        </button>
      )}
    </div>
  );
}
