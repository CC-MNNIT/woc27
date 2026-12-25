"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type MouseEvent, useEffect, useRef } from "react";
import { psPage } from "@/content/problems-page";
import { calm, flyFromBook } from "@/lib/scene/fly";
import { play } from "@/lib/sound";

type Entry = { index: number; url: string | null };
type Visits = { entries(): Entry[]; currentEntry: Entry | null };

/** How many steps back in this tab's history the page before the book is, or 0 if there is none (or no way to know) */
function stepsOut() {
  const visits = (window as { navigation?: Visits }).navigation;
  const now = visits?.currentEntry?.index ?? 0;
  const before = visits?.entries().findLast(({ index, url }) => index < now && url !== null && !/^\/ps(\/|$)/.test(new URL(url).pathname));
  return before ? now - before.index : 0;
}

let restoringInstantly = false;

/** Going back, the browser restores the old scroll position. Under the site's smooth scrolling it would glide past every room on the way. */
function instantRestore() {
  const html = document.documentElement;
  html.style.scrollBehavior = "auto";
  setTimeout(() => (html.style.scrollBehavior = ""), 1500);
}

/** The way out of the book: to the exact place people came from, or else to the room the book lies in. Also Escape. */
export default function BookBack() {
  const link = useRef<HTMLAnchorElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || event.repeat || document.querySelector("dialog:modal")) return;
      link.current?.click();
    };
    // Never removed: Next.js unmounts the book inside its own popstate listener, before this one would run.
    if (!restoringInstantly) window.addEventListener("popstate", instantRestore);
    restoringInstantly = true;
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const leave = (event: MouseEvent) => {
    play("page");
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const steps = stepsOut();
    const go = () => (steps ? history.go(-steps) : router.push(psPage.back.href));
    if (calm()) {
      if (!steps) return;
      event.preventDefault();
      go();
      return;
    }
    event.preventDefault();
    void flyFromBook(new URL(psPage.back.href, location.href).hash.slice(1), go);
  };

  return (
    <Link ref={link} className="tab tab-back" href={psPage.back.href} aria-keyshortcuts="Escape" onClick={leave}>
      {psPage.back.label}
    </Link>
  );
}
