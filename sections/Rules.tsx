import Icon from "@/components/Icon";
import SectionHeading from "@/components/SectionHeading";
import { rulesSection } from "@/data/site";

export default function Rules() {
  return (
    <section className="rules section-pad" id="rules">
      <SectionHeading eyebrow={rulesSection.eyebrow} title={<>{rulesSection.title}<br /><em>{rulesSection.emphasis}</em></>} />
      <ul className="rule-grid">
        {rulesSection.rules.map((rule) => (
          <li key={rule.title}><Icon name={rule.icon} size={30} /><h3>{rule.title}</h3><p>{rule.text}</p></li>
        ))}
      </ul>
    </section>
  );
}
