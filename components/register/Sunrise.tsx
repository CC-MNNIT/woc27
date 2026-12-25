"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { registerSection } from "@/data/site";
import { getLit, placeOf, serverLit, subscribeLit } from "@/lib/registration/windows";
import places from "@/public/art/sunrise-windows.json";

/**
 * The castle over the lake. Scrolling turns the night into morning and lifts the sun, in styles/sunrise.css.
 * Without that the morning picture simply shows, and the night is never downloaded.
 */
export default function Sunrise() {
  return (
    <div className="dawn">
      {/* oxlint-disable nextjs/no-img-element -- already sized and compressed */}
      <img className="dawn-day" src="/art/sunrise.webp" alt="" width={1920} height={1330} loading="lazy" decoding="async" />
      <div className="dawn-hole">
        <img className="dawn-sun" src="/art/sunrise-sun.webp" alt="" width={260} height={260} loading="lazy" decoding="async" />
      </div>
      <img className="dawn-night" src="/art/sunrise-night.webp" alt="" width={1920} height={1330} loading="lazy" decoding="async" />
      {/* oxlint-enable nextjs/no-img-element */}
      <TeamWindows />
    </div>
  );
}

/** The windows of the teams registered in this browser. They are lit only here: nobody else sees which ones they are. */
function TeamWindows() {
  const { windows, waiting, newest } = useSyncExternalStore(subscribeLit, getLit, serverLit);
  const lit = windows.filter((name) => name !== waiting && placeOf(name, places));
  if (!lit.length) return null;
  return (
    <>
      {lit.map((name) => (
        <WindowLight key={name} at={placeOf(name, places)!} isNew={name === newest} />
      ))}
      <p className="dawn-note">{lit.length > 1 ? registerSection.castleNote.many : registerSection.castleNote.one}</p>
    </>
  );
}

function WindowLight({ at: [x, y], isNew }: { at: number[]; isNew: boolean }) {
  const light = useRef<HTMLSpanElement>(null);

  // A new window waits until it can be seen, so nobody misses it.
  useEffect(() => {
    const element = light.current!;
    if (!isNew) return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      element.dataset.new = "lit";
      seen.disconnect();
    });
    seen.observe(element);
    return () => seen.disconnect();
  }, [isNew]);

  return <span ref={light} className="dawn-window" data-new={isNew ? "dark" : undefined} style={{ left: `${x * 100}%`, top: `${y * 100}%` }} />;
}
