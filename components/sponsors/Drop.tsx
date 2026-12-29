"use client";
import { useEffect, useRef } from "react";

/** Once the windows of a house are lit, its shop has data-down, and the plank with the address drops out from behind the sign: styles/village.css.
    Scrolling lights the windows, and their animation tells when it starts and ends. */
export default function Drop() {
  const here = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const shop = here.current!.closest<HTMLElement>(".shop")!;
    const windows = shop.querySelector<HTMLElement>(".shop-windows")!;
    const look = () => shop.toggleAttribute("data-down", getComputedStyle(windows).opacity === "1");
    look();
    windows.addEventListener("animationstart", look);
    windows.addEventListener("animationend", look);
    return () => {
      windows.removeEventListener("animationstart", look);
      windows.removeEventListener("animationend", look);
    };
  }, []);

  return <span ref={here} hidden />;
}
