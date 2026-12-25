import { useId, useState } from "react";
import { leaderboardPage } from "@/content/leaderboard-page";
import type { RankedTeam } from "@/content/types";
import { byRank, findTeams } from "@/lib/leaderboard";

const { columns, count, noScore, results, search } = leaderboardPage;

export default function Results({ event, teams }: { event: string; teams: RankedTeam[] }) {
  const [query, setQuery] = useState("");
  const id = useId();
  const found = byRank(findTeams(teams, query));
  const scored = teams.some((team) => team.score !== undefined);

  return (
    <div className="results">
      <h2 id={`${id}-title`}>
        {event} {results}
      </h2>
      <div className="results-search">
        <label htmlFor={`${id}-search`}>{search.label}</label>
        <input
          id={`${id}-search`}
          type="search"
          autoComplete="off"
          spellCheck={false}
          value={query}
          onChange={(change) => setQuery(change.target.value)}
        />
        <output>{found.length > 0 ? count(found.length, teams.length) : `${search.none} “${query.trim()}”.`}</output>
      </div>
      {found.length > 0 && (
        <table aria-labelledby={`${id}-title`}>
          <thead>
            <tr>
              <th scope="col">{columns.rank}</th>
              <th scope="col">{columns.team}</th>
              {scored && <th scope="col">{columns.score}</th>}
            </tr>
          </thead>
          <tbody>
            {found.map((team, i) => (
              <tr key={i}>
                <td>{team.rank}</td>
                <th scope="row">{team.name}</th>
                {scored && <td>{team.score ?? noScore}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
