import { faqs, faqSection } from "@/data/site";

export default function Faq() {
  return (
    <section id="faq" className="place">
      <h2>{faqSection.title}</h2>
      <div className="max-w-2xl">
        {faqs.map((faq) => (
          <details key={faq.question} className="py-2">
            <summary className="cursor-pointer py-2 text-xl">{faq.question}</summary>
            <p className="pb-4">{faq.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
