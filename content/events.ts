import type { EventInfo } from "./types";

// The three events and the rooms they are shown in. How to edit safely: README.md in this folder.

export const eventsSection = {
  title: "Three rooms are lit", // draft
  labels: { who: "Who can join", size: "Team size", dates: "Dates", register: "Register" },
};

export const rooms = {
  label: "Ways out of this room",
  back: "Back to the castle",
  // The arrows. The name of the room is added after the colon.
  previous: "Previous room",
  next: "Next room",
  book: { label: "Read the problem statements", href: "/ps" },
};

export const events: EventInfo[] = [
  {
    id: "devjam",
    name: "DevJam",
    room: "The workshop",
    description:
      "A development-focused event exclusively for first-year students. Channel your creativity to build impactful projects and learn new technologies.",
    years: [1],
    who: "1st year only",
    team: { min: 2, max: 4 },
    size: "2 to 4",
    dates: "Development from 14 January, 9\u00a0AM, to 24 January. Mid evaluation on 18 January. Final presentations on 25 and 26 January.",
  },
  {
    id: "codestart",
    name: "CodeStart",
    room: "The duelling hall",
    description:
      "A competitive coding competition open to both first and second-year students. Test your algorithmic skills and problem-solving abilities.",
    years: [1, 2],
    who: "1st and 2nd year",
    team: { min: 1, max: 3 },
    size: "1 to 3",
    dates: "Contest on Codeforces, 13 January, 8\u00a0PM.",
  },
  {
    id: "turing",
    name: "Turing's Playground",
    room: "The library",
    description:
      "An AI/ML-focused event for first and second-year students. Explore artificial intelligence and machine learning through innovative projects.",
    years: [1, 2],
    who: "1st and 2nd year",
    team: { min: 2, max: 4 },
    size: "2 to 4",
    dates: "Development from 14 January, 9\u00a0AM, to 24 January. Mid evaluation on 18 January. Final presentations on 25 and 26 January.",
  },
];
