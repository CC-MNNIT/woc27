import Icon from "@/components/Icon";
import SectionHeading from "@/components/SectionHeading";
import { journey, journeySection } from "@/data/site";
export default function Journey() {
  return (
    <section className="journey section-pad" id="journey">
      <SectionHeading
        eyebrow={journeySection.eyebrow}
        title={
          <>
            {journeySection.title}
            <br />
            <em>{journeySection.emphasis}</em>
          </>
        }
        description={journeySection.description}
      />
      <div className="journey-track">
        {journey.map((item) => (
          <article className="journey-step" key={item.step}>
            <div className="journey-node">
              <span>{item.step}</span>
            </div>
            <div className="journey-content">
              <span className="journey-date">{item.date}</span>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </div>
          </article>
        ))}
      </div>
      <div className="journey-note">
        <Icon name="feather" size={24} />
        <p>
          {journeySection.noteBefore} <b>{journeySection.noteBold}</b>{" "}
          {journeySection.noteAfter}
        </p>
      </div>
    </section>
  );
}
