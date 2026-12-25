import SectionHeading from "@/components/SectionHeading";
import { patrons } from "@/data/site";

export default function Patrons() {
  return (
    <section className="patrons section-pad" id="patrons">
      <SectionHeading eyebrow={patrons.eyebrow} title={<>{patrons.title}<br /><em>{patrons.emphasis}</em></>} description={patrons.description} />
      <ul className="patron-grid">{patrons.slots.map((slot) => <li key={slot}><h3>{slot}</h3><p>{patrons.slotStatus}</p></li>)}</ul>
    </section>
  );
}
