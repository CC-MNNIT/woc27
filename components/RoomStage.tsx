"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { rooms } from "@/data/site";
import type { EventId } from "@/data/types";
import { calm, flyOut } from "@/lib/scene/fly";
import { boxOnScreen } from "@/lib/scene/rooms/camera";
import { ROOMS } from "@/lib/scene/rooms";
import { stage } from "@/lib/scene/stage";
import { takeTurns } from "@/lib/scene/turns";

type Spot = ReturnType<typeof boxOnScreen>;

/** The moving painting of a room, over its finished picture. In the library, the book can be clicked. */
export default function RoomStage({ id }: { id: EventId }) {
  const host = useRef<HTMLDivElement>(null);
  const [spot, setSpot] = useState<Spot | null>(null);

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
      const measure = () => place && setSpot(boxOnScreen(roomView(box.clientWidth, box.clientHeight, across()), place));
      measure();
      sizes.disconnect();
      if (place) sizes = new ResizeObserver(measure);
      sizes.observe(box);
      const scene = new RoomScene(id, painted, across);
      look = scene.look.bind(scene);
      await stage.open(scene, box);
    };
    let sizes = new ResizeObserver(() => {});
    // The finished picture stays under the canvas, so the page still works if this fails.
    const stop = takeTurns(room.querySelector<HTMLElement>(".room-here")!, box, id, () => void open().catch(console.warn));

    const follow = (event: PointerEvent) => {
      if (event.pointerType === "mouse") look?.((event.clientX / innerWidth) * 2 - 1, (event.clientY / innerHeight) * 2 - 1);
    };
    // Someone moving with the Tab key must see the room they are in, not the one still in front of it.
    const enter = (event: FocusEvent) => {
      if (event.target === room || !(event.target as Element).matches(":focus-visible")) return;
      const { top, bottom } = room.querySelector(".room-here")!.getBoundingClientRect();
      if (top > innerHeight / 2 || bottom < innerHeight / 2) room.scrollIntoView({ behavior: "instant" });
    };
    room.addEventListener("pointermove", follow);
    room.addEventListener("focusin", enter);
    return () => {
      closed = true;
      stop();
      sizes.disconnect();
      room.removeEventListener("pointermove", follow);
      room.removeEventListener("focusin", enter);
    };
  }, [id]);

  return (
    <>
      <div ref={host} className="room-canvas" />
      {spot && (
        <Link className="room-spot" href={rooms.book.href} aria-label={rooms.book.label} style={spot}>
          <span>{rooms.book.label}</span>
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
