// The words on the leaderboard page. The results themselves are in leaderboard.ts.
// How to edit safely: README.md in this folder.
// Kept apart from leaderboard.ts so that unpublished results never reach the browser.

export const leaderboardPage = {
  meta: {
    title: "Leaderboard | Weekend of Code 10.0",
    description: "Results of DevJam, CodeStart and Turing's Playground at Weekend of Code 10.0, MNNIT Allahabad.",
  },
  title: "Leaderboard",
  tabsLabel: "Events", // screen-reader label
  waiting: {
    title: "The hall is waiting",
    noResults: "has no results yet.", // follows the event's name
    // then when to expect them
    when: {
      devjam: "The final round is on {devjamFinals}.",
      codestart: "The contest is on {contest}.",
      turing: "The final presentations are on {turingFinals}.",
    },
  },
  results: "results", // follows the event's name
  topThree: "Top three", // screen-reader label
  places: ["First", "Second", "Third"],
  joint: ["Joint first", "Joint second", "Joint third"], // when teams share a place
  andMore: (count: number) => `and ${count} more`,
  columns: { rank: "Rank", team: "Team", score: "Score" },
  noScore: "No score",
  search: { label: "Find a team", none: "No team matches" },
  count: (shown: number, all: number) =>
    shown === all ? `${all} ${all === 1 ? "team" : "teams"}` : `${shown} of ${all} teams`,
};
