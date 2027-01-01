import Link from "next/link";
import ClimbMan from "@/components/ClimbMan";
import Dated, { DatedRows } from "@/components/Dated";
import Icon from "@/components/Icon";
import RoomStage, { BackToCastle } from "@/components/RoomStage";
import SheetBack from "@/components/SheetBack";
import { events, eventsSection, rooms } from "@/content/events";
import { problems } from "@/content/problems";
import type { EventDetails, EventId } from "@/content/types";
import type { Stair } from "@/lib/climb";
import { windowOf } from "@/lib/scene/castle/windows";

const { labels, tentative, title } = eventsSection;
/** Until they are announced, /ps is a sleeping book. */
const soon = problems.length === 0;

// What the climb passes on its way up into a room, drawn in art/climb: the stairwell behind, and the wall it is cut into.
// Over each lies the same picture with the lamp out, which fades as the lamp is lit.
const climbs: Partial<Record<EventId, readonly [name: string, back: Stair, front: string]>> = {
  codestart: ["climb-floor", "stairwell", "floor"],
  turing: ["climb-tower", "spiral", "tower"],
};

const dated = ({ about, schedule, rules, ...details }: EventDetails) => ({
  ...details,
  about: about.map((line) => <Dated key={line} text={line} />),
  schedule: schedule && <DatedRows rows={schedule} />,
  rules: rules.map((rule) => <Dated key={rule} text={rule} />),
});

// One room after another down the page. On a laptop scrolling climbs from one up to the next: styles/walk.css. The arrows and links such as /#devjam only scroll, so this works without JavaScript.
// Flying in from the castle is added on top: lib/scene/fly.ts
export default function Events() {
  return (
    <section id="events" className="rooms" aria-label={title} style={windowOf("turing", "out")}>
      {events.map((event, i) => {
        const before = events[i - 1];
        const after = events[i + 1];
        const climb = climbs[event.id];
        const stair = climb?.[1];
        return (
          <article key={event.id} id={event.id} className="room" tabIndex={-1} aria-labelledby={`${event.id}-name`}>
            <div className="room-here" aria-hidden="true" />
            <div className="room-scene">
              <div className="room-painting">
                <div className="room-view">
                  {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
                  <img src={`/art/room-${event.id}.webp`} alt="" loading="lazy" decoding="async" />
                  <RoomStage id={event.id} soon={soon} />
                </div>
                {climb && (
                  <div className={`climb ${climb[0]}`} aria-hidden="true">
                    <div className="climb-well">
                      <div className="climb-back">
                        {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
                        <img src={`/art/climb-${climb[1]}.webp`} alt="" loading="lazy" decoding="async" />
                        {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
                        <img className="climb-dark" src={`/art/climb-${climb[1]}-dark.webp`} alt="" loading="lazy" decoding="async" />
                        {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
                        <img className="climb-flame" src={`/art/climb-${climb[1]}-flame.webp`} alt="" loading="lazy" decoding="async" />
                        {stair && <ClimbMan stair={stair} />}
                        {/* What he walks behind: pieces of the same pictures */}
                        {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
                        <img className="climb-before" src={`/art/climb-${climb[1]}-before.webp`} alt="" loading="lazy" decoding="async" />
                      </div>
                    </div>
                    {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
                    <img src={`/art/climb-${climb[2]}.webp`} alt="" loading="lazy" decoding="async" />
                    {climb[2] === "floor" && (
                      // oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed
                      <img className="climb-candle" src="/art/climb-floor-candle.webp" alt="" loading="lazy" decoding="async" />
                    )}
                    {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
                    <img className="climb-dark" src={`/art/climb-${climb[2]}-dark.webp`} alt="" loading="lazy" decoding="async" />
                  </div>
                )}
              </div>
              <div className="room-sheet">
                <div className="room-leaf">
                  <p className="story">{event.room}</p>
                  <h2 id={`${event.id}-name`}>{event.name}</h2>
                  <p>{event.description}</p>
                  <dl className="facts">
                    <dt>{labels.who}</dt>
                    <dd>{event.who}</dd>
                    <dt>{labels.size}</dt>
                    <dd>{event.size}</dd>
                    <dt>{labels.dates}</dt>
                    <dd>
                      <Dated text={event.dates} />
                      <small className="room-tentative">{tentative}</small>
                    </dd>
                  </dl>
                  <div className="room-actions">
                    <SheetBack id={event.id} name={event.name} details={dated(event.details)} />
                    {event.id === "turing" && <Link href={rooms.book.href} prefetch={true}>{soon ? rooms.book.soon : rooms.book.label}</Link>}
                  </div>
                  <nav className="room-ways" aria-label={rooms.label}>
                    <BackToCastle />
                    {before && (
                      <a href={`#${before.id}`} rel="prev" title={`${rooms.previous}: ${before.room}`} aria-label={`${rooms.previous}: ${before.room}`}>
                        <Icon name="back" size={30} />
                      </a>
                    )}
                    {after && (
                      <a href={`#${after.id}`} rel="next" title={`${rooms.next}: ${after.room}`} aria-label={`${rooms.next}: ${after.room}`}>
                        <Icon name="forward" size={30} />
                      </a>
                    )}
                  </nav>
                </div>
              </div>
            </div>
          </article>
        );
      })}
      <div className="passage passage-out" aria-hidden="true">
        <div className="passage-scene">
          <div className="passage-view">
            {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
            <img className="castle-picture" src="/art/castle-wide.webp" alt="" loading="lazy" decoding="async" />
          </div>
          {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
          <img className="passage-towers" src="/art/climb-towers.webp" alt="" loading="lazy" decoding="async" />
          {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
          <img className="passage-near" src="/art/climb-window.webp" alt="" loading="lazy" decoding="async" />
        </div>
      </div>
      <div className="rooms-frame" aria-hidden="true">
        <div />
      </div>
    </section>
  );
}
