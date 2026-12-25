import type { CSSProperties } from "react";
import Icon from "@/components/Icon";
import Portrait from "@/components/Portrait";
import { people, team, teamSection } from "@/data/site";
import type { TeamMember } from "@/data/types";

const FRAMES = [1, 2, 3, 4, 5, 2, 1, 4, 3, 5, 4, 2]; // no two alike side by side or, mostly, one above the other
const SITES = ["linkedin", "instagram", "github"] as const;

/** Portraits on one flight of a wide screen: whichever of 4 and 5 leaves fewer gaps on the last flight. */
function perFlight(count: number) {
  const gaps = (n: number) => (n - (count % n)) % n;
  return gaps(4) < gaps(5) ? 4 : 5;
}

const EMPTY = 8; // frames on the wall while `team` is empty: two flights on a laptop

// Until `team` is filled in, a candle burns in every frame. The stair winds up past the wall, one flight per row:
// styles/people.css
export default function Team() {
  const waiting = team.length === 0;
  const members: TeamMember[] = waiting ? Array.from({ length: EMPTY }, () => ({ name: "" })) : team;
  return (
    <section id="team" className="team" style={{ "--wide": perFlight(members.length) } as CSSProperties} aria-labelledby="team-title">
      <div className="wall" />
      <div className="team-text">
        <h2 id="team-title">{teamSection.title}</h2>
        <p>{teamSection.intro}</p>
        {waiting && <p>{teamSection.soon}</p>}
      </div>
      <div className="stair">
        <div className="stair-painting" />
        <ul aria-hidden={waiting || undefined}>
          {members.map((member, i) => (
            <li key={member.name || i} style={{ "--i": i } as CSSProperties}>
              <Portrait frame={String(FRAMES[i % FRAMES.length])} name={member.name} photo={member.photo} />
              {member.name && <h3>{member.name}</h3>}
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
