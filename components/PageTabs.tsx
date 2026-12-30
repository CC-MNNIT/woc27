"use client";
import Link from "next/link";
import { type MouseEvent, useEffect, useRef } from "react";
import Away from "@/components/Away";
import { psPage } from "@/content/problems-page";
import { swipe } from "@/lib/ps";
import { play } from "@/lib/sound";
import { cameFrom, stepBack } from "@/lib/trail";

type Turn = "previous" | "next" | "close";
type Props = { previous?: string; next?: string };

const keys: Record<string, Turn> = { ArrowLeft: "previous", ArrowRight: "next", Escape: "close" };

/** Set when a tab is pressed from the keyboard, so that focus is on the same tab after the page has turned. */
let pressed: Turn | null = null;

/** Jump to the end of the page turn and the ink. Leaves alone anything that is tied to scrolling. */
export function finishMotion() {
  for (const animation of document.getAnimations()) {
    const endless = animation.effect?.getComputedTiming().endTime === Infinity; // it has no end to jump to, and would throw
    if (animation instanceof CSSAnimation && animation.timeline === document.timeline && !endless) animation.finish();
  }
}

/**
 * Previous, Next and Close, as slips of paper on the edge of the page. Also the keys and swipes that do the same.
 * None of them adds to the history: from any problem, one step back is the contents, and one more is where people came from.
 */
export default function PageTabs({ previous, next }: Props) {
  const nav = useRef<HTMLElement>(null);

  useEffect(() => {
    const tab = (turn: Turn) => nav.current?.querySelector<HTMLAnchorElement>(`[data-turn="${turn}"]`);
    if (pressed) (tab(pressed) ?? tab("close"))?.focus({ preventScroll: true });
    pressed = null;

    const selecting = () => !window.getSelection()?.isCollapsed;
    let start: { x: number; y: number; at: number } | null = null;

    function onKey(event: KeyboardEvent) {
      finishMotion();
      const turn = keys[event.key];
      if (!turn || event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (document.querySelector("dialog:modal")) return; // the phone menu uses Escape too
      tab(turn)?.click();
    }
    function onTouchStart(event: TouchEvent) {
      const touch = event.touches[0];
      const zoomed = (window.visualViewport?.scale ?? 1) > 1.05;
      // The outer edges belong to the browser's own back gesture.
      const edge = touch.clientX < 24 || touch.clientX > window.innerWidth - 24;
      const busy = event.touches.length > 1 || zoomed || edge || selecting() || document.querySelector("dialog:modal");
      start = busy ? null : { x: touch.clientX, y: touch.clientY, at: event.timeStamp };
    }
    function onTouchEnd(event: TouchEvent) {
      const touch = event.changedTouches[0];
      const turn = start && !selecting() && swipe(touch.clientX - start.x, touch.clientY - start.y, event.timeStamp - start.at);
      start = null;
      if (turn) tab(turn)?.click();
    }

    const stop = new AbortController();
    const passive = { passive: true, signal: stop.signal };
    window.addEventListener("pointerdown", finishMotion, passive);
    window.addEventListener("keydown", onKey, { signal: stop.signal });
    window.addEventListener("touchstart", onTouchStart, passive);
    window.addEventListener("touchend", onTouchEnd, passive);
    window.addEventListener("touchcancel", () => (start = null), passive);
    return () => stop.abort();
  }, []);

  const link = (turn: Turn, href: string, key: string) => (
    <Link
      className={`tab tab-${turn}`}
      data-turn={turn}
      href={href}
      prefetch={true}
      replace
      transitionTypes={[turn]}
      aria-keyshortcuts={key}
      onClick={(event: MouseEvent<HTMLAnchorElement>) => {
        play("page");
        pressed = event.detail === 0 && event.currentTarget === document.activeElement ? turn : null;
        if (turn !== "close" || cameFrom() !== href || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        stepBack();
      }}
    >
      {psPage.nav[turn]}
    </Link>
  );

  return (
    <nav className="tabs" ref={nav} aria-label={psPage.nav.label}>
      {previous && link("previous", previous, "ArrowLeft")}
      {next && link("next", next, "ArrowRight")}
      {link("close", "/ps", "Escape")}
      <Away />
    </nav>
  );
}
