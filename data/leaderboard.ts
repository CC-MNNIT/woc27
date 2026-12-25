import type { EventId, EventResults } from "./types";

// The results. This repo is public: push them only when they can be announced.
// To publish an event, list its teams and change its state to "published".
//
//   devjam: {
//     state: "published",
//     teams: [
//       { rank: 1, name: "First team", score: 94.5 },
//       { rank: 2, name: "Second team", score: 90 },
//       { rank: 2, name: "Another second team", score: 90 },
//     ],
//   },

export const leaderboard: Record<EventId, EventResults> = {
  devjam: { state: "waiting", teams: [] },
  codestart: { state: "waiting", teams: [] },
  turing: { state: "waiting", teams: [] },
};
