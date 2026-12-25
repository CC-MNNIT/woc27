import type { CSSProperties } from "react";
import SectionHeading from "@/components/SectionHeading";
import { challenges, challengesSection } from "@/data/site";
import Icon from "@/components/Icon";

export default function Challenges() {
  return (
    <section className="challenges section-pad" id="challenges">
      <SectionHeading
        eyebrow={challengesSection.eyebrow}
        title={
          <>
            {challengesSection.title}
            <br />
            <em>{challengesSection.emphasis}</em>
          </>
        }
        description={challengesSection.description}
      />
      <div className="challenge-grid">
        {challenges.map((item, i) => (
          <article
            className="challenge-card"
            key={item.name}
            style={{ "--accent": item.accent, "--delay": `${i * 100}ms` } as CSSProperties}
          >
            <div className="card-top">
              <span>{item.number} / {challengesSection.cardLabel}</span>
            </div>
            <div className="card-emblem">
              <span>
                <Icon name={item.icon} size={46} />
              </span>
            </div>
            <p className="card-house">{item.house}</p>
            <h3>{item.name}</h3>
            <p className="card-type">{item.type}</p>
            <p className="card-description">{item.description}</p>
            <div className="card-bottom">
              <span>{item.detail}</span>
            </div>
          </article>
        ))}
      </div>
      <p className="section-footnote">{challengesSection.footnote}</p>
    </section>
  );
}
