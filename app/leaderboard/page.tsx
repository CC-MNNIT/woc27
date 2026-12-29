import type { Metadata } from "next";
import Dated from "@/components/Dated";
import Leaderboard from "@/components/leaderboard/Leaderboard";
import { leaderboard } from "@/content/leaderboard";
import { leaderboardPage } from "@/content/leaderboard-page";
import { isPublished } from "@/lib/leaderboard";
import tall from "@/public/art/hall/tall.webp";
import small from "@/public/art/hall/wide-1600.webp";
import large from "@/public/art/hall/wide-2400.webp";
import SiteFooter from "@/sections/SiteFooter";

const { title, description } = leaderboardPage.meta;
const { devjam, codestart, turing } = leaderboardPage.waiting.when;

export const metadata: Metadata = { title, description, openGraph: { title, description, type: "website", images: "/opengraph-image.jpg" } };

export default function LeaderboardPage() {
  // An event that isn't published sends no team names to the browser, even if the list is already filled in.
  const results = Object.fromEntries(
    Object.entries(leaderboard).map(([id, event]) => [id, isPublished(event) ? event.teams : []]),
  );

  return (
    <div className="hall parchment">
      <picture className="hall-picture">
        <source media="(max-width: 48rem)" srcSet={tall.src} width={tall.width} height={tall.height} />
        <img
          src={small.src}
          srcSet={`${small.src} ${small.width}w, ${large.src} ${large.width}w`}
          sizes="100vw"
          width={large.width}
          height={large.height}
          alt=""
          fetchPriority="high"
        />
      </picture>
      <Leaderboard results={results} when={{ devjam: <Dated text={devjam} />, codestart: <Dated text={codestart} />, turing: <Dated text={turing} /> }} />
      <SiteFooter />
    </div>
  );
}
