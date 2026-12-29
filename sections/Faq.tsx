import Dated from "@/components/Dated";
import Owl from "@/components/Owl";
import OwlPost from "@/components/OwlPost";
import { contacts, faqs, faqSection } from "@/content/faq";

const { title, intro, subjects, subjectsLabel, last } = faqSection;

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

/** A layer of the painting, for wide and for small screens. */
function Layer({ name }: { name: string }) {
  return (
    <picture className={`owlery-${name}`}>
      {name !== "near" && <source media="(max-width: 71.99rem)" srcSet={`/art/owlery-tall-${name}.webp`} />}
      {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
      <img src={`/art/owlery-${name}.webp`} alt="" loading="lazy" decoding="async" />
    </picture>
  );
}

/** The owlery: the place is painted in art/owlery/ and laid out in styles/faq.css. */
export default function Faq() {
  return (
    <section id="faq" className="owlery" aria-labelledby="faq-title">
      <div className="owlery-room">
        {["sky", "wall", "roof", "near", "front"].map((name) => (
          <Layer key={name} name={name} />
        ))}
        <div className="owlery-owl">
          <Owl />
        </div>
      </div>
      <div className="owlery-words">
        <h2 id="faq-title">{title}</h2>
        <p className="owlery-intro">{intro}</p>
        <OwlPost subjects={sorted} last={contact} label={subjectsLabel} />
      </div>
    </section>
  );
}
