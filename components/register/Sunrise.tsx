"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { registerSection } from "@/content/registration";
import { getLit, serverLit, subscribeLit } from "@/lib/registration/windows";
import places from "@/public/art/sunrise-windows.json";

/**
 * The castle over the lake. Scrolling turns the night into morning and lifts the sun, in styles/sunrise.css.
 * Without that the morning picture simply shows.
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

/** The windows of the teams registered in this browser. They are lit only here: nobody else sees them. */
function TeamWindows() {
  const { events, waiting, newest } = useSyncExternalStore(subscribeLit, getLit, serverLit);
  const lit = events.filter((event) => event !== waiting).length;
  return (
    <>
      {events.map((event, i) => places[i] && <WindowLight key={event} number={i + 1} at={places[i]} state={event === waiting ? "waiting" : event === newest ? "new" : "lit"} />)}
      {lit > 0 && <p className="dawn-note">{lit > 1 ? registerSection.castleNote.many : registerSection.castleNote.one}</p>}
    </>
  );
}

/** The light is on the page, unseen, while it waits, so that its picture is ready in time. */
function WindowLight({ number, at: [left, top, width], state }: { number: number; at: number[]; state: "waiting" | "new" | "lit" }) {
  const light = useRef<HTMLSpanElement>(null);

  // A new window waits until it can be seen, so nobody misses it.
  useEffect(() => {
    const element = light.current!;
    if (state !== "new") return;
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      element.dataset.new = "lit";
      seen.disconnect();
    });
    seen.observe(element);
    return () => seen.disconnect();
  }, [state]);

  return (
    <span
      ref={light}
      className="dawn-window"
      data-new={state === "lit" ? undefined : "dark"}
      style={{ left: `${left * 100}%`, top: `${top * 100}%`, width: `${width * 100}%`, backgroundImage: `url("/art/sunrise-window-${number}.webp")` }}
    />
  );
}
