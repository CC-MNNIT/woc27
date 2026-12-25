import Portrait from "@/components/Portrait";
import { people, speaker as confirmed, speakerSection } from "@/data/site";

// Hidden until `speaker` is filled in.
export default function Speaker({ speaker = confirmed }) {
  if (!speaker) return null;
  return (
    <section id="speaker" className="speaker" aria-labelledby="speaker-name">
      <div className="wall" />
      <Portrait frame="great" name={speaker.name} photo={speaker.photo} />
      <div className="speaker-text">
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
        <img className="speaker-lantern" src="/art/speaker-lantern.webp" alt="" loading="lazy" decoding="async" />
        <p className="story">{speakerSection.label}</p>
        <h2 id="speaker-name">{speaker.name}</h2>
        <p className="speaker-role">{speaker.role}</p>
        {speaker.about.map((line) => (
          <p key={line}>{line}</p>
        ))}
        {speaker.links.length > 0 && (
          <ul className="speaker-links">
            {speaker.links.map(({ label, href }) => (
              <li key={href}>
                <a href={href} aria-label={people.link.replace("{name}", speaker.name).replace("{site}", label)}>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
