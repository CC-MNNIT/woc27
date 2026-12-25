import type { CSSProperties } from "react";
import Icon from "@/components/Icon";
import Portrait from "@/components/Portrait";
import PortraitUpClose, { type PersonLink } from "@/components/PortraitUpClose";
import { socials } from "@/content/site";
import { people, team, teamSection } from "@/content/team";
import type { IconName, TeamMember } from "@/content/types";

const FRAMES = [1, 2, 3, 4, 5, 2, 1, 4, 3, 5, 4, 2]; // no two alike side by side
const HIGHER = [0, 52, 16, 74, 30]; // nobody hangs pictures quite level
const SITES = ["linkedin", "instagram", "github"] as const;
const EMPTY = 8; // frames on the wall while `team` is empty
const PER_PIECE = 3; // people along one piece of the painted stair

const linksOf = (member: TeamMember): PersonLink[] =>
  SITES.flatMap((site) => (member[site] ? [{ site, label: people.sites[site], href: member[site] }] : []));

const ours = (site: IconName) => socials.find((social) => social.icon === site)?.href;
const placeholder: TeamMember = { name: teamSection.placeholder, linkedin: ours("linkedin"), instagram: ours("instagram") };

const vars = (list: Record<string, number>) => list as CSSProperties;

// oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed
const art = (name: string, className: string) => <img className={className} src={`/art/${name}.webp`} alt="" loading="lazy" decoding="async" />;

// The way down from the speaker's wall to the street. On a laptop you walk down one long stair with a lantern, and it lights the portraits
// one by one. Everywhere else the stair winds down the page: styles/people.css
// Until `team` is filled in, every frame holds a candle and leads to the club's own accounts.
export default function Team({ members = team }: { members?: TeamMember[] }) {
  const hung = members.length > 0 ? members : Array<TeamMember>(EMPTY).fill(placeholder);
  const pieces = Math.ceil((hung.length + 1) / PER_PIECE);
  return (
    <section id="team" className="team" style={vars({ "--n": hung.length })} aria-labelledby="team-title">
      {/* The lantern is carried from the speaker's painting all the way down, so its box begins up there. */}
      <div className="team-carry" aria-hidden="true">
        <div className="team-dark">
          <div className="team-night">
            <div className="team-sheet">
              <div className="team-hole">
                <div className="team-onward">
                  <div className="team-light" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="team-hand">
          <div className="team-lower">
            <div className="team-onward">
              <div className="team-staff">
                <div className="team-bob">
                  {art("people-staff", "team-crook")}
                  {art("people-lantern", "team-lantern")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="team-walk" aria-hidden="true" />
      <div className="team-view">
        <div className="team-back" aria-hidden="true">
          <div className="team-wall" />
          <div className="team-landing" />
          <div className="team-treads">
            {Array.from({ length: pieces }, (_, k) => (
              <i key={k} style={vars({ "--k": k })} />
            ))}
          </div>
        </div>
        <div className="team-text">
          <h2 id="team-title">{teamSection.title}</h2>
          <p>{teamSection.intro}</p>
        </div>
        <div className="team-front">
          <ul>
            {hung.map((member, i) => {
              const frame = String(FRAMES[i % FRAMES.length]);
              const links = linksOf(member);
              return (
                <li key={`${i} ${member.name}`} style={vars({ "--i": i, "--higher": HIGHER[i % HIGHER.length] })}>
                  <div className="team-pool" />
                  <div className="team-sconce">
                    {art("people-sconce", "team-unlit")}
                    {art("people-sconce-lit", "team-lit")}
                  </div>
                  <div className="team-person">
                    {member.photo || links.length > 0 ? (
                      <PortraitUpClose frame={frame} name={member.name} photo={member.photo} links={links} />
                    ) : (
                      <Portrait frame={frame} name={member.name} />
                    )}
                    <div className="team-name">
                      <h3>{member.name}</h3>
                      {links.length > 0 && (
                        <div className="team-links">
                          {links.map(({ site, label, href }) => (
                            <a key={site} href={href} aria-label={people.link.replace("{name}", member.name).replace("{site}", label)}>
                              <Icon name={site} size={24} />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="team-end">
            <div className="team-floor" />
            {art("people-door", "team-door")}
          </div>
        </div>
      </div>
    </section>
  );
}
