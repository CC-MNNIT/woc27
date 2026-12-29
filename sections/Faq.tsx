import Dated from "@/components/Dated";
import OwlPost from "@/components/OwlPost";
import Room from "@/components/owlery/Room";
import Toys from "@/components/owlery/Toys";
import { contacts, faqs, faqSection } from "@/content/faq";

const { title, intro, subjects, subjectsLabel, last, toys } = faqSection;

const sorted = subjects.map((subject) => ({
  ...subject,
  letters: faqs
    .filter((faq) => faq.subject === subject.id)
    .map(({ question, answer }) => ({
      question,
      answer: (
        <p>
          <Dated text={answer} />
        </p>
      ),
    })),
}));

const contact = {
  question: last.question,
  answer: contacts.length ? (
    <>
      <p>{last.answer}</p>
      <ul className="post-links">
        {contacts.map(({ label, href }) => (
          <li key={href}>
            <a href={href}>{label}</a>
          </li>
        ))}
      </ul>
    </>
  ) : (
    <p>{last.soon}</p>
  ),
};

/** The owlery: the place is painted in art/owlery/ and laid out in styles/faq.css and owlery.css. */
export default function Faq() {
  return (
    <section id="faq" className="owlery" aria-labelledby="faq-title">
      <Room />
      <div className="owlery-words">
        <h2 id="faq-title">{title}</h2>
        <p className="owlery-intro">{intro}</p>
        <OwlPost subjects={sorted} last={contact} label={subjectsLabel} />
      </div>
      <Toys names={toys} />
    </section>
  );
}
