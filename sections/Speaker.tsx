import type { CSSProperties } from "react";
import { people, speaker as confirmed, speakerSection } from "@/data/site";
import type { Speaker as Person } from "@/data/types";
import { STRIPS, strips } from "@/lib/scene/cloth";

const { name, line } = speakerSection.soon;
const soon: Person = { name, role: "", about: [line], photo: undefined, links: [] };

// oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed
const art = (src: string, className?: string, alt = "") => <img className={className} src={src} alt={alt} loading="lazy" decoding="async" />;

// A lantern finds one great painting. Until `speaker` is filled in it stays under its cloth. After that, scrolling pulls the cloth off, and the
// portrait is drawn, painted, and then real. The light itself belongs to the team's stair, where the walk goes on: styles/people.css
export default function Speaker({ speaker: person = confirmed }: { speaker?: Person | null }) {
  const speaker = person ?? soon;
  const still = (kind: string) => `/people/${speaker.photo?.replace(/\.webp$/, `-${kind}.webp`)}`; // made by art/people/photo.mjs
  return (
    <section id="speaker" className="speaker" data-covered={!person || undefined} aria-labelledby="speaker-name">
      <div className="speaker-scene">
        <div className="speaker-wall" />
        <div className="portrait portrait-great">
          {speaker.photo ? (
            <div className="portrait-canvas">
              {art(still("ink"), "speaker-ink")}
              {art(still("wash"), "speaker-wash")}
              {art(`/people/${speaker.photo}`, "speaker-photo", people.photo.replace("{name}", speaker.name))}
            </div>
          ) : (
            <div className="portrait-candle">{art("/art/people-candle.webp")}</div>
          )}
          {art("/art/speaker-frame.webp", "portrait-frame")}
          <div className="speaker-cloth" aria-hidden="true" style={{ "--strips": STRIPS } as CSSProperties}>
            {strips.map((style, i) => (
              <i key={i} style={style as CSSProperties} />
            ))}
          </div>
        </div>
      </div>
      <div className="speaker-text">
        {art("/art/speaker-lantern.webp", "speaker-lantern")}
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
