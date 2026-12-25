import Portrait from "@/components/Portrait";
import { people, speaker as confirmed, speakerSection } from "@/data/site";

const { name, line } = speakerSection.soon;
const soon = { name, role: "", about: [line], photo: undefined, links: [] };

// Until `speaker` is filled in, a candle burns in the frame.
export default function Speaker() {
  const speaker = confirmed ?? soon;
  return (
    <section id="speaker" className="speaker" aria-labelledby="speaker-name">
      <div className="wall" />
      <Portrait frame="great" name={speaker.name} photo={speaker.photo} />
      <div className="speaker-text">
        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
        <img className="speaker-lantern" src="/art/speaker-lantern.webp" alt="" loading="lazy" decoding="async" />
        <p className="story">{speakerSection.label}</p>
        <h2 id="speaker-name">{speaker.name}</h2>
        {speaker.role && <p className="speaker-role">{speaker.role}</p>}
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
