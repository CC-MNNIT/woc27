"use client";
import { useEffect, useRef } from "react";

const SURE = 6; // px: a finger that trembles doesn't turn him around

/** While the page is scrolled back up, the street has data-back, and the lamplighter turns around: styles/village.css. */
export default function WayBack() {
  const here = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const street = here.current!.closest<HTMLElement>(".village")!;
    let from = 0;
    const turn = () => {
      const moved = scrollY - from;
      if (Math.abs(moved) < SURE) return;
      from = scrollY;
      street.toggleAttribute("data-back", moved < 0);
    };
    const near = new IntersectionObserver(([entry]) => {
      from = scrollY;
      if (entry.isIntersecting) addEventListener("scroll", turn, { passive: true });
      else removeEventListener("scroll", turn);
    });
    near.observe(street);
    return () => {
      near.disconnect();
      removeEventListener("scroll", turn);
    };
  }, []);

  return <span ref={here} hidden />;
}
