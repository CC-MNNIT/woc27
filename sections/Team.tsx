import Icon from "@/components/Icon";
import SectionHeading from "@/components/SectionHeading";
import { team, teamSection } from "@/data/site";

const initials = (name: string) => name.split(" ").filter((part) => !part.endsWith(".")).map((part) => part[0]).slice(0, 2).join("");

export default function Team() {
  return (
    <section className="team section-pad" id="team">
      <SectionHeading eyebrow={teamSection.eyebrow} title={<>{teamSection.title}<br /><em>{teamSection.emphasis}</em></>} description={teamSection.description} />
      <ul className="team-grid">
        {team.map(({ name, linkedin, instagram }) => (
          <li key={name} className="member">
            <span className="member-crest" aria-hidden="true">{initials(name)}</span>
            <h3>{name}</h3>
            <div>
              {([["linkedin", linkedin], ["instagram", instagram]] as const).filter(([, url]) => url).map(([network, url]) => (
                <a key={network} href={url} target="_blank" rel="noreferrer" aria-label={`${name} on ${network}`}><Icon name={network} /></a>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
