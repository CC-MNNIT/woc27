import SectionHeading from "@/components/SectionHeading";
import Icon from "@/components/Icon";
import { story } from "@/data/site";

export default function Story() {
  return (
    <section className="story section-pad" id="story">
      <div className="story-layout">
        <div className="story-copy">
          <SectionHeading
            eyebrow={story.eyebrow}
            title={
              <>
                {story.title}
                <br />
                <em>{story.emphasis}</em>
              </>
            }
            align="left"
          />
          <p className="story-lead">{story.lead}</p>
          <p className="body-copy">{story.body}</p>
          <div className="signature">
            <span className="signature-mark">{story.signatureMark}</span>
            <span>
              <b>{story.signatureName}</b>
              <small>{story.signaturePlace}</small>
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
              {story.bookTitle}
              <br />
              <i>{story.bookTitleItalic}</i>
            </div>
            <div className="book-subtitle">{story.bookSubtitle}</div>
          </div>
          <div className="quill">
            <span />
          </div>
          <div className="art-caption">
            {story.artCaptionLeft} <i /> {story.artCaptionRight}
          </div>
        </div>
      </div>
      <div className="pillar-grid">
        {story.pillars.map(({ icon, title, text }, i) => (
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
