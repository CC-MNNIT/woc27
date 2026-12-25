import { timeline, timelineSection } from "@/data/site";

export default function Timeline() {
  return (
    <section id="timeline" className="place">
      <h2>{timelineSection.title}</h2>
      <ol className="grid gap-6">
        {timeline.map((stop) => (
          <li key={stop.title}>
            <h3>{stop.title}</h3>
            <p>{stop.when}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
