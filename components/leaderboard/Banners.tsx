import Image from "next/image";
import { leaderboardPage } from "@/content/leaderboard-page";
import type { RankedTeam } from "@/content/types";
import { topThree } from "@/lib/leaderboard";
import first from "@/public/art/hall/first.webp";
import second from "@/public/art/hall/second.webp";
import third from "@/public/art/hall/third.webp";

const { andMore, columns, joint, places, topThree: label } = leaderboardPage;
const cloths = [first, second, third];

/** Three names fit on a banner. The rest of a big tie is in the table. */
const ROOM = 3;

export default function Banners({ teams }: { teams: RankedTeam[] }) {
  return (
    <ol className="hall-banners" aria-label={label}>
      {topThree(teams).map(({ rank, teams: holders }) => {
        const cloth = cloths[rank - 1];
        // When four or more tie, the last line says how many more there are.
        const named = holders.length > ROOM ? holders.slice(0, ROOM - 1) : holders;
        const scores = new Set(holders.map((team) => team.score));
        const [score] = scores;
        return (
          <li key={rank} className="hall-banner" data-place={rank} data-tied={holders.length > 1 ? "" : undefined}>
            <div className="hall-cloth">
              <Image src={cloth} alt="" unoptimized loading="eager" />
              <p className="hall-place">{(holders.length > 1 ? joint : places)[rank - 1]}</p>
              {named.map((team, i) => (
                <p key={i} className="hall-name">
                  {team.name}
                </p>
              ))}
              {named.length < holders.length && <p>{andMore(holders.length - named.length)}</p>}
              {scores.size === 1 && score !== undefined && (
                <p>
                  {columns.score} {score}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
