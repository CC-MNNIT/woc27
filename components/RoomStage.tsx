"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { rooms } from "@/content/events";
import type { EventId } from "@/content/types";
import { getBookReady } from "@/lib/scene/book/ready";
import { comeFromLibrary, HAS_ROOM } from "@/lib/scene/book/when";
import { calm, flyOut, flyToBook } from "@/lib/scene/fly";
import { boxOnScreen } from "@/lib/scene/rooms/camera";
import { ROOMS } from "@/lib/scene/rooms";
import { stage } from "@/lib/scene/stage";
import { takeTurns } from "@/lib/scene/turns";

/** When scrolling climbs from room to room: the same as in styles/walk.css */
const CLIMB = "(min-aspect-ratio: 105/100) and (min-height: 35rem) and (prefers-reduced-motion: no-preference)";

type Spot = ReturnType<typeof boxOnScreen>;

/** The moving painting of a room, over its finished picture. In the library, the book can be clicked. */
export default function RoomStage({ id, soon = false }: { id: EventId; /** There are no problem statements yet */ soon?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<Spot | null>(null);
  const router = useRouter();

  useEffect(() => {
    const box = host.current!;
    const room = box.closest<HTMLElement>(".room")!;
    const across = () => Number(getComputedStyle(box).getPropertyValue("--across"));
    let look: ((x: number, y: number) => void) | null = null;
    let closed = false;

    const open = async () => {
      const [{ RoomScene }, { room: painted, spot: place }, { roomView }] = await Promise.all([
        import("@/lib/scene/rooms/scene"),
        ROOMS[id](),
        import("@/lib/scene/rooms/camera"),
      ]);
      if (closed) return;
      const measure = () => place && box.clientWidth && setSpot(boxOnScreen(roomView(box.clientWidth, box.clientHeight, across()), place));
      measure();
      sizes.disconnect();
      if (place) sizes = new ResizeObserver(measure);
      sizes.observe(box);
      const scene = new RoomScene(id, painted, across);
      look = scene.look.bind(scene);
      await stage.open(scene, box);
      if (place && !closed && !soon) getBookReady();
    };
    let sizes = new ResizeObserver(() => {});
    // The finished picture stays under the canvas, so the page still works if this fails.
    const stop = takeTurns(room.querySelector<HTMLElement>(".room-here")!, box, id, () => void open().catch(console.warn));

    const follow = (event: PointerEvent) => {
      if (event.pointerType === "mouse") look?.((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1);
    };
    // Pictures that wait outside the window for the climb count as hidden, so the browser would load them too late.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        const after = room.nextElementSibling?.matches(".passage") ? room.nextElementSibling : null;
        for (const part of [room, after]) part?.querySelectorAll("img").forEach((picture) => (picture.loading = "eager"));
      },
      { rootMargin: "100%" },
    );
    if (matchMedia(CLIMB).matches) near.observe(room);

    // Someone moving with the Tab key must see the room they are in, not the one still in front of it.
    const enter = (event: FocusEvent) => {
      if (event.target === room || !(event.target as Element).matches(":focus-visible")) return;
      const { left, top, width, height } = (event.target as Element).getBoundingClientRect();
      const front = document.elementFromPoint(left + width / 2, top + height / 2);
      if (!front || !room.contains(front)) room.scrollIntoView({ behavior: "instant" });
    };
    room.addEventListener("pointermove", follow);
    room.addEventListener("focusin", enter);
    return () => {
      closed = true;
      stop();
      near.disconnect();
      sizes.disconnect();
      room.removeEventListener("pointermove", follow);
      room.removeEventListener("focusin", enter);
    };
  }, [id, soon]);

  // On a laptop, both links to the book move in on it until it is the 3D one on its own page.
  useEffect(() => {
    if (soon) return;
    const view = host.current!.closest<HTMLElement>(".room-view")!;
    const room = view.closest<HTMLElement>(".room")!;
    const readBook = (event: MouseEvent) => {
      const book = view.querySelector<HTMLElement>(".room-spot");
      if (!book || !(event.target as Element).closest(`a[href="${rooms.book.href}"]`)) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || !matchMedia(HAS_ROOM).matches || !stage.available()) return;
      event.preventDefault(); // the link sees this, and leaves it to us
      getBookReady(); // a head start, if they were too quick for the one above
      void flyToBook(view, book, () => {
        const there = comeFromLibrary();
        router.push(rooms.book.href);
        return there;
      });
    };
    room.addEventListener("click", readBook);
    return () => room.removeEventListener("click", readBook);
  }, [router, soon]);

  const label = soon ? rooms.book.soon : rooms.book.label;

  return (
    <>
      <div ref={host} className="room-canvas" />
      {spot && (
        <Link className="room-spot" href={rooms.book.href} prefetch={true} aria-label={label} style={spot}>
          <span>{label}</span>
        </Link>
      )}
    </>
  );
}

/** A plain link to the top of the page that flies back out of the window. */
export function BackToCastle() {
  return (
    <a
      href="#castle"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || calm()) return;
        event.preventDefault();
        void flyOut();
      }}
    >
      {rooms.back}
    </a>
  );
}
