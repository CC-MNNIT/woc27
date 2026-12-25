import Link from "next/link";
import { events, eventsSection } from "@/data/site";

const { labels, title } = eventsSection;

export default function Events() {
  return (
    <section id="events" className="place">
      <h2>{title}</h2>
      {events.map((event) => (
        <article key={event.id} id={event.id} className="mb-16 max-w-2xl scroll-mt-24">
          <h3>{event.name}</h3>
          <p className="story">{event.room}</p>
          <p className="my-4">{event.description}</p>
          <dl className="facts">
            <dt>{labels.who}</dt>
            <dd>{event.who}</dd>
            <dt>{labels.size}</dt>
            <dd>{event.size}</dd>
            <dt>{labels.dates}</dt>
            <dd>{event.dates}</dd>
          </dl>
          <Link className="button mt-6" href="/#register" aria-label={`${labels.register}: ${event.name}`}>
            {labels.register}
          </Link>
        </article>
      ))}
    </section>
  );
}
