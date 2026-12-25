import type { CSSProperties } from "react";
import Icon from "@/components/Icon";
import Portrait from "@/components/Portrait";
import { people, team, teamSection } from "@/data/site";

const FRAMES = [1, 2, 3, 4, 5, 2, 1, 4, 3, 5, 4, 2]; // no two alike side by side or, mostly, one above the other
const SITES = ["linkedin", "instagram", "github"] as const;

/** Portraits on one flight of a wide screen: whichever of 4 and 5 leaves fewer gaps on the last flight. */
function perFlight(count: number) {
  const gaps = (n: number) => (n - (count % n)) % n;
  return gaps(4) < gaps(5) ? 4 : 5;
}

// Hidden until `team` is filled in. The stair winds up past the wall, one flight per row: styles/people.css
export default function Team({ members = team }) {
  if (members.length === 0) return null;
  return (
    <section id="team" className="team" style={{ "--wide": perFlight(members.length) } as CSSProperties} aria-labelledby="team-title">
      <div className="wall" />
      <div className="team-text">
        <h2 id="team-title">{teamSection.title}</h2>
        <p>{teamSection.intro}</p>
      </div>
      <div className="stair">
        <div className="stair-painting" />
        <ul>
          {members.map((member, i) => (
            <li key={member.name} style={{ "--i": i } as CSSProperties}>
              <Portrait frame={String(FRAMES[i % FRAMES.length])} name={member.name} photo={member.photo} />
              <h3>{member.name}</h3>
              <div className="team-links">
                {SITES.map((site) => {
                  const href = member[site];
                  return (
                    href && (
                      <a key={site} href={href} aria-label={people.link.replace("{name}", member.name).replace("{site}", people.sites[site])}>
                        <Icon name={site} size={24} />
                      </a>
                    )
                  );
                })}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
