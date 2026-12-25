import Image from "next/image";
import Envelope from "@/components/Envelope";
import { faqs, faqSection } from "@/data/site";
import owl from "@/public/art/post/owl.webp";

// Two piles side by side on a laptop, one after the other on a phone.
const half = Math.ceil(faqs.length / 2);
const piles = [faqs.slice(0, half), faqs.slice(half)];

export default function Faq() {
  return (
    <section id="faq" className="place">
      <h2>{faqSection.title}</h2>
      <p className="post-intro">{faqSection.intro}</p>
      <div className="post">
        <Image className="post-owl" src={owl} alt="" unoptimized />
        {piles.map((pile, p) => (
          <ul key={p} className="post-pile">
            {pile.map((faq, i) => (
              // Each envelope lies on top of the next, so the letter that slides out of it does too.
              <li key={faq.question} style={{ zIndex: pile.length - i }}>
                <Envelope faq={faq} look={p * half + i} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}
