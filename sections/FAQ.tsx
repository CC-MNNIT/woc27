import SectionHeading from "@/components/SectionHeading";
import { faqSection, faqs } from "@/data/site";

export default function FAQ() {
  return (
    <section className="faq section-pad" id="faq">
      <SectionHeading
        eyebrow={faqSection.eyebrow}
        title={
          <>
            {faqSection.title}
            <br />
            <em>{faqSection.emphasis}</em>
          </>
        }
        description={faqSection.description}
      />
      <div className="faq-list">
        {faqs.map((item, i) => (
          <details
            className="faq-item"
            name="faq"
            key={item.question}
            open={i === 0}
          >
            <summary className="faq-question">
              <span>{item.question}</span>
              <i aria-hidden="true">+</i>
            </summary>
            <div className="faq-answer">
              <p>{item.answer}</p>
            </div>
          </details>
        ))}
      </div>
    </section>
  );
}
