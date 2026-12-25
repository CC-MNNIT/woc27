"use client";
import { usePathname } from "next/navigation";
import { useLayoutEffect, useRef } from "react";
import { Director } from "@/lib/scene/book/director";

/** The 3D book behind the pages, on laptops. Its canvas is only decoration, and without it the flat book shows. */
export default function BookStage() {
  const host = useRef<HTMLDivElement>(null);
  const spread = useRef<HTMLDivElement>(null);
  const director = useRef<Director | null>(null);
  const path = usePathname();

  // Before paint, so neither book is ever seen in the wrong state.
  useLayoutEffect(() => {
    const now = (director.current = new Director(host.current!, spread.current!));
    return () => now.close();
  }, []);
  useLayoutEffect(() => {
    // Next.js leaves the page scrolled a little if its top is in sight, so coming from far down it would open at its end.
    if (window.scrollY < 130) window.scrollTo({ top: 0, behavior: "instant" });
    director.current?.show(path);
  }, [path]);

  return (
    <div className="desk-scene" aria-hidden="true">
      <div className="desk-canvas" ref={host}>
        <div className="desk-spread" ref={spread} />
      </div>
    </div>
  );
}
