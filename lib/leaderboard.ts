import type { EventResults, RankedTeam } from "../content/types.ts";

/** An event with no teams has nothing to announce, even if somebody marked it published. */
export const isPublished = ({ state, teams }: EventResults) => state === "published" && teams.length > 0;

export const byRank = (teams: RankedTeam[]) =>
  [...teams].sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name, "en", { sensitivity: "base" }));

/** One entry for each of the first three ranks that somebody holds. Teams that share a rank share its banner. */
export const topThree = (teams: RankedTeam[]) =>
  [1, 2, 3]
    .map((rank) => ({ rank, teams: byRank(teams).filter((team) => team.rank === rank) }))
    .filter((place) => place.teams.length > 0);

// Capitals, accents and extra spaces don't matter in a search.
const plain = (text: string) =>
  text.normalize("NFKD").replace(/\p{M}/gu, "").toLocaleLowerCase("en").replace(/\s+/g, " ").trim();

export function findTeams(teams: RankedTeam[], query: string) {
  const wanted = plain(query);
  return wanted ? teams.filter((team) => plain(team.name).includes(wanted)) : teams;
}
