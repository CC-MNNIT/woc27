"use client";
import { useLayoutEffect, useRef } from "react";

/**
 * Puts data-away on the element it stands in while Next.js keeps it hidden, because someone has left the page. For rules such as
 * :has(.desk:not([data-away])). They must not look at style="display: none": then every move of every scene styles the whole page anew.
 */
export default function Away() {
  const mark = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const around = mark.current!.parentElement!;
    around.removeAttribute("data-away");
    return () => around.setAttribute("data-away", "");
  }, []);
  return <i ref={mark} hidden />;
}
