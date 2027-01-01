"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type MouseEvent, useEffect, useRef } from "react";
import { psPage } from "@/content/problems-page";
import { HAS_ROOM } from "@/lib/scene/book/when";
import { flyFromBook } from "@/lib/scene/fly";
import { play } from "@/lib/sound";
import { cameFrom, stepBack } from "@/lib/trail";

/** The way out of the book: to the exact place people came from, or else to the room the book lies in. Also Escape. */
export default function BookBack({ flat = false }: { /** There is no 3D book to move out of */ flat?: boolean }) {
  const link = useRef<HTMLAnchorElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented || event.repeat || document.querySelector("dialog:modal")) return;
      link.current?.click();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const leave = (event: MouseEvent) => {
    play("page");
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const from = cameFrom();
    // Someone who opened the book directly has nothing of ours to go back to. The room takes the book's place, so that the browser's back button doesn't open it again.
    const go = () => (from ? stepBack() : router.replace(psPage.back.href));
    // The move out of the 3D book, on laptops. The flat one simply closes, which is faster.
    if (!flat && (from ?? "/") === "/" && matchMedia(HAS_ROOM).matches) void flyFromBook(new URL(psPage.back.href, location.href).hash.slice(1), go);
    else go();
  };

  return (
    <Link ref={link} className="tab tab-back" href={psPage.back.href} aria-keyshortcuts="Escape" onClick={leave}>
      {psPage.back.label}
    </Link>
  );
}
