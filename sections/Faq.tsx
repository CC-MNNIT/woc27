import Dated from "@/components/Dated";
import Owl from "@/components/Owl";
import { faqs, faqSection } from "@/content/faq";
import { subjects } from "@/content/owlery";
import type { FaqItem } from "@/content/types";

// So far only the place itself, with the first questions and one open letter to judge it by.
const shown = faqs.slice(0, 6);
const open = 2;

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

function Letter({ faq: { question, answer } }: { faq: FaqItem }) {
  return (
    <div className="owlery-letter">
      <h3>{question}</h3>
      <p>
        <Dated text={answer} />
      </p>
    </div>
  );
}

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
        <h2 id="faq-title">{faqSection.title}</h2>
        <p className="owlery-intro">{faqSection.intro}</p>
        <ul className="owlery-subjects">
          {subjects.map((subject, i) => (
            <li key={subject} data-on={i === 0 || undefined}>
              {subject}
            </li>
          ))}
        </ul>
        <ul className="owlery-rack">
          {shown.map(({ question }, i) => (
            <li key={question} data-open={i === open || undefined}>
              <span>{question}</span>
              {i === open && <Letter faq={shown[open]} />}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
