import type { Metadata } from "next";
import Image from "next/image";
import { notFound, redirect } from "next/navigation";
import type { CSSProperties } from "react";
import Leaf from "@/components/Leaf";
import PageTabs from "@/components/PageTabs";
import { problems } from "@/content/problems";
import { psPage } from "@/content/problems-page";
import { meta } from "@/content/site";
import { openAt, psLabel, splitLinks } from "@/lib/ps";

// Built once for each problem. Any other number is a real 404.
export const ensureStatic = "navigation";
// It needs at least one, so while there are no problems a number that none will have.
export const generateStaticParams = () => (problems.length ? problems : [{ number: 0 }]).map(({ number }) => ({ number: String(number) }));
// The links fetch whole pages ahead of time, so nothing has to stand in while one loads.
export const instant = false;

export async function generateMetadata({ params }: PageProps<"/ps/[number]">): Promise<Metadata> {
  if (!problems.length) return { title: psPage.metaTitle, description: psPage.description };
  const page = openAt(problems, (await params).number);
  if (!page) return { title: `${psPage.missing.title} | ${meta.ogTitle}`, description: psPage.missing.text };
  const { number, body } = page.problem;
  const title = `${psLabel(number)}: ${page.problem.title}`;
  const description = body[0].length > 160 ? `${body[0].slice(0, 160).replace(/\s+\S*$/, "")}…` : body[0];
  return { title: `${title} | ${meta.ogTitle}`, description, openGraph: { title, description, type: "article", images: "/opengraph-image.jpg" } };
}

const parts = Object.entries(psPage.parts) as [keyof typeof psPage.parts, string][];

export default async function ProblemPage({ params }: PageProps<"/ps/[number]">) {
  if (!problems.length) redirect("/ps"); // the sleeping book
  const page = openAt(problems, (await params).number);
  if (!page) notFound();
  const { problem, previous, next } = page;
  const words = problem.title.split(" ");

  return (
    <>
      <Leaf>
        <article className="ps">
          <div className="ps-corner">
            <p className="ps-number">{psLabel(problem.number)}</p>
          </div>
          <header className={`ps-head ${problem.picture ? "ps-head-picture" : ""}`}>
            <h1>
              {words.map((word, i) => (
                <span className="ink" key={i} style={{ "--at": i / words.length } as CSSProperties}>
                  {word}{" "}
                </span>
              ))}
            </h1>
            <div className="ps-story">
              {problem.story.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </div>
            {problem.picture && <Image className="ps-picture" {...problem.picture} unoptimized preload />}
          </header>
          {parts.map(([part, heading]) => {
            const text = problem[part];
            return (
              text && (
                <section className="ps-part" key={part}>
                  <h2>{heading}</h2>
                  <Text lines={text} list={part !== "body"} />
                </section>
              )
            );
          })}
        </article>
      </Leaf>
      <PageTabs previous={previous && `/ps/${previous.number}`} next={next && `/ps/${next.number}`} />
    </>
  );
}

function Text({ lines, list }: { lines: string[]; list: boolean }) {
  const words = lines.map((line) => splitLinks(line).map((part, i) => (part.link ? <a key={i} href={part.text}>{part.text}</a> : part.text)));
  if (list && lines.length > 1) return <ul>{words.map((line, i) => <li key={i}>{line}</li>)}</ul>;
  return <div>{words.map((line, i) => <p key={i}>{line}</p>)}</div>;
}
