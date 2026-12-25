import Icon from "@/components/Icon";
import SectionHeading from "@/components/SectionHeading";
import { journey } from "@/data/site";
export default function Journey() {
  return (
    <section className="journey section-pad" id="journey">
      <SectionHeading
        eyebrow="THE PROPHECY"
        title={
          <>
            Every legend has
            <br />
            <em>a beginning.</em>
          </>
        }
        description="Your journey through WOC 10.0, from the first invitation to the final reveal."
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
          The calendar is being written. <b>Follow our official channels</b> for
          confirmed dates and announcements.
        </p>
      </div>
    </section>
  );
}
