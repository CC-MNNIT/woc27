import type { CSSProperties } from "react";
import Icon from "@/components/Icon";
import Portrait from "@/components/Portrait";
import PortraitUpClose, { type PersonLink } from "@/components/PortraitUpClose";
import PortraitSwing from "@/components/PortraitSwing";
import TeamWalk, { TeamMan } from "@/components/TeamWalk";
import { socials } from "@/content/site";
import { people, team, teamSection } from "@/content/team";
import type { IconName, TeamMember } from "@/content/types";
import { hang, type Hung, type Place } from "@/lib/team-wall";

const SITES = ["linkedin", "instagram", "github"] as const;
const EMPTY = 16; // frames on the wall while `team` is empty
const TREADS = 2; // pieces of the painted stair, and of its balustrade
const RAILS = 7;
const WINDOWS = 5; // groups of windows in the street that light one after another

const linksOf = (member: TeamMember): PersonLink[] =>
  SITES.flatMap((site) => (member[site] ? [{ site, label: people.sites[site], href: member[site] }] : []));

const ours = (site: IconName) => socials.find((social) => social.icon === site)?.href;
const placeholder: TeamMember = { name: teamSection.placeholder, linkedin: ours("linkedin"), instagram: ours("instagram") };

const vars = (list: Record<string, number>) => list as CSSProperties;
const spot = ({ x, y, w }: Hung) => vars({ "--x": x, "--y": y, "--w": w });
const pieces = (count: number) => Array.from({ length: count }, (_, k) => <i key={k} style={vars({ "--k": k })} />);

// oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed
const art = (name: string, className?: string) => <img className={className} src={`/art/${name}.webp`} alt="" loading="lazy" decoding="async" />;

function Person({ member, place }: { member: TeamMember; place: Place }) {
  const links = linksOf(member);
  const frame = String(place.frame);
  return (
    <li className="team-person" style={{ ...spot(place), ...vars({ "--i": place.i }) }}>
      {member.photo || links.length > 0 ? (
        <PortraitUpClose frame={frame} name={member.name} photo={member.photo} links={links} />
      ) : (
        <Portrait frame={frame} name={member.name} />
      )}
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
    </li>
  );
}

// The team's portraits on one crowded wall, with a stair down across it and a door to the street. On a laptop the
// lamplighter comes down the stair, lights the wall and opens the door: lib/team-walk.ts. Everywhere else the frames follow each other down the page: styles/people.css
// Until `team` is filled in, every frame holds a candle and leads to the club's own accounts.
export default function Team({ members = team }: { members?: TeamMember[] }) {
  const all = members.length > 0 ? members : Array<TeamMember>(EMPTY).fill(placeholder);
  const { near, far, stills, candles } = hang(all.map((member) => member.name));
  const person = (place: Place) => <Person key={place.i} member={all[place.i]} place={place} />;
  return (
    <section id="team" className="team" aria-labelledby="team-title">
      <div className="team-scene">
        <div className="team-wall" aria-hidden="true">
          <div className="team-landing" />
          {stills.map((still, i) => (
            <div key={i} className="team-still" style={spot(still)}>
              <span className={`portrait portrait-${still.frame}`}>
                <span className="portrait-still">{art(still.art)}</span>
                {art(`people-frame-${still.frame}`, "portrait-frame")}
              </span>
            </div>
          ))}
          {candles.map(({ x, y }) => (
            <div key={x} className="team-candle" style={vars({ "--x": x, "--y": y })}>
              {art("people-sconce")}
            </div>
          ))}
        </div>
        <div className="team-text">
          <h2 id="team-title">{teamSection.title}</h2>
          <p>{teamSection.intro}</p>
        </div>
        <div className="team-people">
          <ul className="team-near">{near.map(person)}</ul>
          <ul className="team-far">{far.map(person)}</ul>
        </div>
        <div className="team-end" aria-hidden="true">
          <div className="team-door">
            <div className="team-street">
              {art("people-street")}
              {art("people-street-lamp", "team-lamp")}
              <div className="team-windows">{pieces(WINDOWS)}</div>
            </div>
            {art("people-arch", "team-arch")}
            <div className="team-leaf">{art("people-leaf")}</div>
          </div>
          <div className="team-gleam">{art("people-crack")}</div>
          <div className="team-stair">
            <div className="team-treads">{pieces(TREADS)}</div>
            <div className="team-ground" />
            {art("people-spill", "team-spill")}
          </div>
          <TeamMan />
          <div className="team-rail">
            {pieces(RAILS)}
            {art("people-newel", "team-newel")}
          </div>
        </div>
        <TeamWalk />
        <PortraitSwing />
      </div>
    </section>
  );
}
