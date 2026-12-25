import assert from "node:assert/strict";
import { test } from "node:test";
import { byRank, findTeams, isPublished, topThree } from "./leaderboard.ts";

const team = (rank: number, name: string, score?: number) => ({ rank, name, score });

test("an event is published only when it says so and has teams", () => {
  assert.equal(isPublished({ state: "waiting", teams: [team(1, "A")] }), false);
  assert.equal(isPublished({ state: "published", teams: [] }), false);
  assert.equal(isPublished({ state: "published", teams: [team(1, "A")] }), true);
});

test("teams are listed by rank, then by name, and the original list is left alone", () => {
  const teams = [team(2, "b"), team(10, "x"), team(2, "A"), team(1, "z")];
  assert.deepEqual(byRank(teams).map((t) => t.name), ["z", "A", "b", "x"]);
  assert.equal(teams[0].name, "b");
});

test("teams that share a rank share a banner, and a rank nobody holds has none", () => {
  const ranks = (teams: ReturnType<typeof team>[]) => topThree(teams).map((p) => [p.rank, p.teams.length]);
  assert.deepEqual(ranks([team(1, "a"), team(2, "b"), team(3, "c"), team(4, "d")]), [[1, 1], [2, 1], [3, 1]]);
  assert.deepEqual(ranks([team(1, "a"), team(1, "b"), team(3, "c")]), [[1, 2], [3, 1]]);
  assert.deepEqual(ranks([team(1, "a")]), [[1, 1]]);
});

test("search ignores capitals, accents and spaces", () => {
  const teams = [team(1, "Café  Coders"), team(2, "Null Pointers")];
  assert.deepEqual(findTeams(teams, " cafe coders ").map((t) => t.rank), [1]);
  assert.deepEqual(findTeams(teams, "NULL").map((t) => t.rank), [2]);
  assert.equal(findTeams(teams, "  ").length, 2);
  assert.equal(findTeams(teams, "zzz").length, 0);
});
