import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import BookBack from "@/components/BookBack";
import ComingSoon from "@/components/ComingSoon";
import Leaf from "@/components/Leaf";
import { problems } from "@/content/problems";
import { psPage } from "@/content/problems-page";
import { psLabel } from "@/lib/ps";
import tower from "@/public/book/tower.webp";

export const metadata: Metadata = {
  title: psPage.metaTitle,
  description: psPage.description,
  openGraph: { title: psPage.metaTitle, description: psPage.description, type: "website", images: "/opengraph-image.jpg" },
};

export default function Contents() {
  if (!problems.length) return <ComingSoon />;
  // A short list has the right-hand page to itself. A long one starts under the title and runs over.
  const long = problems.length > 9;
  return (
    <Leaf>
      <BookBack />
      <div className={`spread ${long ? "spread-long" : ""}`}>
        <header className="title-page">
          <h1>{psPage.title}</h1>
          <p className="title-event">{psPage.event}</p>
          <Image className="title-picture" src={tower} alt="" unoptimized preload />
          <p className="story">{psPage.story}</p>
          <p className="title-note">{psPage.note}</p>
        </header>
        <nav className="index" aria-labelledby="contents">
          <h2 id="contents">{psPage.contents}</h2>
          <ol>
            {problems.map((problem) => (
              <li key={problem.number}>
                <Link href={`/ps/${problem.number}`} prefetch={true} transitionTypes={["open"]}>
                  <span className="index-number">{psLabel(problem.number)}</span>{" "}
                  <span className="index-title">{problem.title}</span>
                </Link>
              </li>
            ))}
          </ol>
        </nav>
      </div>
    </Leaf>
  );
}
