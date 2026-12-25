import type { CSSProperties } from "react";
import SectionHeading from "@/components/SectionHeading";
import { challenges } from "@/data/site";
import Icon from "@/components/Icon";

export default function Challenges() {
  return (
    <section className="challenges section-pad" id="challenges">
      <SectionHeading
        eyebrow="CHOOSE YOUR QUEST"
        title={
          <>
            Three paths.
            <br />
            <em>One extraordinary journey.</em>
          </>
        }
        description="Different disciplines. Different ways to shine. Find the challenge that calls to you."
      />
      <div className="challenge-grid">
        {challenges.map((item, i) => (
          <article
            className="challenge-card"
            key={item.name}
            style={{ "--accent": item.accent, "--delay": `${i * 100}ms` } as CSSProperties}
          >
            <div className="card-top">
              <span>{item.number} / CHALLENGE</span>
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
      <p className="section-footnote">
        DevJam is for first-years; CodeStart and Turing’s Playground are for
        first- and second-years.
      </p>
    </section>
  );
}
