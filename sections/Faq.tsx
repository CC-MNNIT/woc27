import Image from "next/image";
import type { ReactNode } from "react";
import Envelope from "@/components/Envelope";
import { contacts, faqs, faqSection } from "@/data/site";
import owl from "@/public/art/post/owl.webp";

const { last } = faqSection;

const letters: { question: string; answer: ReactNode }[] = [
  ...faqs.map(({ question, answer }) => ({ question, answer: <p>{answer}</p> })),
  {
    question: last.question,
    answer: contacts.length ? (
      <>
        <p>{last.answer}</p>
        <ul className="answer-links">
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
  },
];

// Two piles side by side on a laptop, one after the other on a phone.
const half = Math.ceil(letters.length / 2);
const piles = [letters.slice(0, half), letters.slice(half)];

export default function Faq() {
  return (
    <section id="faq" className="place">
      <h2>{faqSection.title}</h2>
      <p className="post-intro">{faqSection.intro}</p>
      <div className="post">
        <Image className="post-owl" src={owl} alt="" unoptimized />
        {piles.map((pile, p) => (
          <ul key={p} className="post-pile">
            {pile.map(({ question, answer }, i) => (
              // Each envelope lies on top of the next, so the letter that slides out of it does too.
              <li key={question} style={{ zIndex: letters.length - p * half - i }}>
                <Envelope question={question} look={p * half + i}>
                  {answer}
                </Envelope>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
