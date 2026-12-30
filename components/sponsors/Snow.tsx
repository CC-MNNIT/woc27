"use client";
import { useEffect, useRef } from "react";

/** It snows on the street, behind the signs. While the street is off screen or the tab hidden, the snow and the lantern's flicker stand
    still: the section has data-live only then. styles/village.css */
export default function Snow() {
  const here = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const street = here.current!.closest<HTMLElement>(".village")!;
    let near = false;
    const look = () => street.toggleAttribute("data-live", near && !document.hidden);
    const view = new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      look();
    });
    view.observe(street);
    document.addEventListener("visibilitychange", look);
    return () => {
      view.disconnect();
      document.removeEventListener("visibilitychange", look);
    };
  }, []);

  return (
    <div className="village-snow" ref={here}>
      <i />
      <i />
    </div>
  );
}
