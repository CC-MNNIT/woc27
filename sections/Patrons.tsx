import SectionHeading from "@/components/SectionHeading";

const slots = ["Guest speaker", "Title patron", "Platform partner"];

export default function Patrons() {
  return (
    <section className="patrons section-pad" id="patrons">
      <SectionHeading eyebrow="HONOURED GUESTS" title={<>Seats at<br /><em>the high table.</em></>} description="Our speaker and sponsors will be revealed soon." />
      <ul className="patron-grid">{slots.map((slot) => <li key={slot}><h3>{slot}</h3><p>To be announced</p></li>)}</ul>
    </section>
  );
}
