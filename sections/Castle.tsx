import { io } from "next/cache";
import Link from "next/link";
import { Suspense } from "react";
import CastleStage, { TeamLights } from "@/components/CastleStage";
import { castle, letter } from "@/data/site";
import { getTeamCount } from "@/db/queries/teams";
import { windowOf } from "@/lib/scene/castle/windows";

// Runs before the first paint: a first visit starts with the letter, unless the link goes to a section
// or the visitor asked for less motion. Without JavaScript the finished castle shows.
const firstVisit = `try{if(!localStorage.getItem("woc-seal")&&!location.hash&&!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.opening="letter"}catch{}`;

export default function Castle() {
  return (
    <section id="castle" className="castle-walk" tabIndex={-1} aria-label={castle.title} style={windowOf("devjam", "in")}>
      <div className="castle-here" aria-hidden="true" />
      <div className="castle">
        <script dangerouslySetInnerHTML={{ __html: firstVisit }} />
        <CastleStage
          picture={
            <picture>
              <source media="(max-aspect-ratio: 105/100)" srcSet="/art/castle-tall.webp" />
              <img className="castle-picture" src="/art/castle-wide.webp" alt="" fetchPriority="high" />
            </picture>
          }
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
        <Suspense>
          <Teams />
        </Suspense>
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
      </div>
    </section>
  );
}

async function Teams() {
  await io();
  // Without the database the castle just stays dark. The page must still open.
  const teams = await getTeamCount().catch(() => 0);
  return <TeamLights teams={teams} />;
}
