import type { CSSProperties } from "react";
import { speaker as confirmed, speakerSection } from "@/content/speaker";
import { people } from "@/content/team";
import type { Speaker as Person } from "@/content/types";
import { STRIPS, strips } from "@/lib/scene/cloth";

const unknown: Person = { name: speakerSection.unknown, role: "", about: [], photo: undefined, links: [] };

// oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed
const art = (src: string, className?: string, alt = "") => <img className={className} src={src} alt={alt} loading="lazy" decoding="async" />;

// A lantern finds one great painting, and scrolling pulls the cloth off it. The portrait is drawn, painted, and then real. Until `speaker` is
// filled in, or without a photo, a painted candle hangs there. The light is one dark sheet with a bright hole: styles/people.css
export default function Speaker({ speaker: person = confirmed }: { speaker?: Person | null }) {
  const speaker = person ?? unknown;
  const still = (kind: string) => `/people/${speaker.photo?.replace(/\.webp$/, `-${kind}.webp`)}`; // made by art/people/photo.mjs
  return (
    <section id="speaker" className="speaker" aria-labelledby="speaker-name">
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
      <div className="speaker-dark" aria-hidden="true">
        <div className="speaker-hole">
          <div className="speaker-light" />
        </div>
      </div>
      <div className="speaker-hand" aria-hidden="true">
        <div className="speaker-staff">
          <div className="speaker-bob">
            {art("/art/people-staff.webp", "speaker-crook")}
            {art("/art/people-lantern.webp", "speaker-carried")}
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
