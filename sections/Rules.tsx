import type { IconName } from "@/data/types";
import Icon from "@/components/Icon";
import SectionHeading from "@/components/SectionHeading";

const rules: { icon: IconName; title: string; text: string }[] = [
  { icon: "book", title: "Enrolled students", text: "DevJam is for first years. CodeStart and Turing’s Playground are for first and second years." },
  { icon: "star", title: "Free to enter", text: "There is no fee, but registration on the official platform is mandatory." },
  { icon: "duel", title: "Enter more than one", text: "Join every challenge you are eligible for, and plan your time across them." },
  { icon: "compass", title: "Finals on campus", text: "The opening ceremony is online. Final evaluations and prizes are at MNNIT Allahabad." },
];

export default function Rules() {
  return (
    <section className="rules section-pad" id="rules">
      <SectionHeading eyebrow="THE HOUSE RULES" title={<>Read this<br /><em>before you enter.</em></>} />
      <ul className="rule-grid">
        {rules.map((rule) => (
          <li key={rule.title}><Icon name={rule.icon} size={30} /><h3>{rule.title}</h3><p>{rule.text}</p></li>
        ))}
      </ul>
    </section>
  );
}
