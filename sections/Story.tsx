import type { IconName } from "@/data/types";
import SectionHeading from "@/components/SectionHeading";
import Icon from "@/components/Icon";

const pillars: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "book",
    title: "Learn by doing",
    text: "Go beyond tutorials. Explore unfamiliar ideas, make mistakes, and leave with skills you can carry forward.",
  },
  {
    icon: "compass",
    title: "Find your people",
    text: "Meet fellow builders, problem-solvers, and curious minds who make the journey worth taking.",
  },
  {
    icon: "feather",
    title: "Make it matter",
    text: "Turn imagination into something tangible. The best ideas are the ones you bring to life.",
  },
];
export default function Story() {
  return (
    <section className="story section-pad" id="story">
      <div className="story-layout">
        <div className="story-copy">
          <SectionHeading
            eyebrow="A NOTE FROM THE HEADMASTER"
            title={
              <>
                The magic is
                <br />
                <em>in the making.</em>
              </>
            }
            align="left"
          />
          <p className="story-lead">
            Every great journey begins with a blank page — and the courage to
            write the first line.
          </p>
          <p className="body-copy">
            Weekend of Code is a celebration of the makers, thinkers, and
            tinkerers who believe technology can shape a better tomorrow. Across
            challenges in code, product building, and intelligent systems, WOC
            invites you to learn deeply, build fearlessly, and discover what you
            are capable of.
          </p>
          <div className="signature">
            <span className="signature-mark">W</span>
            <span>
              <b>Computer Coding Club</b>
              <small>MNNIT Allahabad</small>
            </span>
          </div>
        </div>
        <div
          className="story-art"
          aria-hidden="true"
        >
          <div className="art-halo" />
          <div className="book-shadow" />
          <div className="spellbook">
            <div className="book-spine" />
            <div className="book-corner c1" />
            <div className="book-corner c2" />
            <div className="book-corner c3" />
            <div className="book-corner c4" />
            <div className="book-sigil">
              <Icon name="star" size={38} />
            </div>
            <div className="book-title">
              ARS
              <br />
              <i>CREANDI</i>
            </div>
            <div className="book-subtitle">THE ART OF MAKING</div>
          </div>
          <div className="quill">
            <span />
          </div>
          <div className="art-caption">
            VOL. X <i /> THE ART OF POSSIBILITY
          </div>
        </div>
      </div>
      <div className="pillar-grid">
        {pillars.map(({ icon, title, text }, i) => (
          <article className="pillar" key={title}>
            <span className="pillar-index">0{i + 1}</span>
            <Icon name={icon} size={28} />
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
