import Link from "next/link";
import { Fragment } from "react";
import RoomStage, { BackToCastle } from "@/components/RoomStage";
import { events, eventsSection, rooms } from "@/data/site";
import { windowOf } from "@/lib/scene/castle/windows";

const { labels, title } = eventsSection;

// One room after another down the page. On a laptop scrolling flies in and out of them: styles/walk.css. The arrows and links such as /#devjam only scroll, so this works without JavaScript.
// Flying in from the castle is added on top: lib/scene/fly.ts
export default function Events() {
  return (
    <section id="events" className="rooms" aria-label={title}>
      {events.map((event, i) => {
        const before = events[i - 1];
        const after = events[i + 1];
        return (
          <Fragment key={event.id}>
            {before && (
              <div className="passage" aria-hidden="true" style={{ ...windowOf(before.id, "out"), ...windowOf(event.id, "in") }}>
                <div className="passage-scene">
                  <div className="passage-view">
                    {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
                    <img className="castle-picture" src="/art/castle-wide.webp" alt="" loading="lazy" decoding="async" />
                  </div>
                </div>
              </div>
            )}
            <article id={event.id} className="room" tabIndex={-1} aria-labelledby={`${event.id}-name`}>
              <div className="room-here" aria-hidden="true" />
              <div className="room-scene">
                <div className="room-painting">
                  <div className="room-view">
                    {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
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
              </div>
            </article>
          </Fragment>
        );
      })}
    </section>
  );
}
