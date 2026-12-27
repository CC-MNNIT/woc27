"use client";
import { useEffect, useRef } from "react";

/** When the whole wall is lit and still, in hundredths of the window's height. The same as in styles/people.css */
const LIT = { from: 40, to: 80 };

/**
 * The dark over the team's wall, which scrolling takes away. Someone who comes by the Tab key, or who searches or prints the page, must
 * not end up in it.
 */
export default function TeamDark() {
  const sheet = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sheet.current!.closest<HTMLElement>(".team")!;
    const stop = new AbortController();
    const { signal } = stop;
    const light = () => (section.dataset.lit = "");

    // The light in the street waits unseen until the door is open. By then it must be there, and ready to be shown.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        section.querySelectorAll("img").forEach((picture) => {
          picture.loading = "eager";
          picture.decode().catch(() => {});
        });
      },
      { rootMargin: "100%" },
    );
    near.observe(section);

    const enter = (event: FocusEvent) => {
      const target = event.target as Element;
      if (!target.matches(".portrait-hook:focus-visible") || !sheet.current!.checkVisibility()) return;
      const at = (-section.getBoundingClientRect().top / innerHeight) * 100;
      if (at < LIT.from || at > LIT.to) section.scrollIntoView({ behavior: "instant" });
    };
    section.addEventListener("focusin", enter, { signal });
    addEventListener("beforeprint", light, { signal });
    // Before the page is searched, so the names are found in the light
    addEventListener("keydown", (event) => (event.key === "F3" || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "f")) && light(), { signal });
    return () => {
      stop.abort();
      near.disconnect();
    };
  }, []);

  return <div ref={sheet} className="team-dark" aria-hidden="true" />;
}
