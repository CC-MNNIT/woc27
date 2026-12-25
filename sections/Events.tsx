import Link from "next/link";
import RoomStage, { BackToCastle } from "@/components/RoomStage";
import { events, eventsSection, rooms } from "@/data/site";

const { labels, title } = eventsSection;

// Three paintings side by side. Swiping, the arrows and links such as /#devjam all just scroll,
// so this works without JavaScript. Flying in from the castle is added on top: lib/scene/fly.ts
export default function Events() {
  return (
    <section id="events" className="rooms" aria-label={title}>
      {events.map((event, i) => {
        const before = events[i - 1];
        const after = events[i + 1];
        return (
          <article key={event.id} id={event.id} className="room" tabIndex={-1} aria-labelledby={`${event.id}-name`}>
            <div className="room-painting">
              <div className="room-view">
                {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                <img src={`/art/room-${event.id}.webp`} alt="" loading="lazy" decoding="async" />
                <RoomStage id={event.id} />
              </div>
            </div>
            <div className="room-sheet">
              <p className="story">{event.room}</p>
              <h2 id={`${event.id}-name`}>{event.name}</h2>
              <p>{event.description}</p>
              <dl className="facts">
                <dt>{labels.who}</dt>
                <dd>{event.who}</dd>
                <dt>{labels.size}</dt>
                <dd>{event.size}</dd>
                <dt>{labels.dates}</dt>
                <dd>{event.dates}</dd>
              </dl>
              <p className="room-actions">
                <Link className="button" href={`/?event=${event.id}#register`} aria-label={`${labels.register}: ${event.name}`}>
                  {labels.register}
                </Link>
                {event.id === "turing" && <Link href={rooms.book.href}>{rooms.book.label}</Link>}
              </p>
              <nav className="room-ways" aria-label={rooms.label}>
                <BackToCastle />
                {before && (
                  <a href={`#${before.id}`} rel="prev">
                    <span aria-hidden="true">← </span>
                    {before.room}
                  </a>
                )}
                {after && (
                  <a href={`#${after.id}`} rel="next">
                    {after.room}
                    <span aria-hidden="true"> →</span>
                  </a>
                )}
              </nav>
            </div>
          </article>
        );
      })}
    </section>
  );
}
