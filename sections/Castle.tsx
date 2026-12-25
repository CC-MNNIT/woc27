import Link from "next/link";
import CastleStage from "@/components/CastleStage";
import { castle, letter } from "@/data/site";

// Runs before the first paint: a first visit starts with the letter, unless the link goes to a section
// or the visitor asked for less motion. Without JavaScript the finished castle shows.
const firstVisit = `try{if(!localStorage.getItem("woc-seal")&&!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.opening="letter"}catch{}`;

export default function Castle() {
  return (
    <section className="castle">
      <script dangerouslySetInnerHTML={{ __html: firstVisit }} />
      <picture>
        <source media="(max-aspect-ratio: 105/100)" srcSet="/art/castle-tall.webp" />
        <img className="castle-picture" src="/art/castle-wide.webp" alt="" fetchPriority="high" />
      </picture>
      <CastleStage
        letter={
          <>
            <p className="letter-heading">
              {castle.title} <span className="castle-edition">{castle.edition}</span>
            </p>
            <p>{letter.greeting}</p>
            {letter.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
            <p className="letter-facts">{letter.facts}</p>
          </>
        }
      />
      <div className="castle-text">
        <h1>
          {castle.title} <span className="castle-edition">{castle.edition}</span>
        </h1>
        <p className="story">{castle.tagline}</p>
        <p>
          {castle.dates}
          <br />
          {castle.place}
        </p>
        <Link className="button" href={castle.register.href}>
          {castle.register.label}
        </Link>
      </div>
    </section>
  );
}
