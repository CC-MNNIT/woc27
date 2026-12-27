import type { EventInfo } from "./types";

// The three events and the rooms they are shown in. How to edit safely: README.md in this folder.

export const eventsSection = {
  title: "Three rooms are lit", // draft
  labels: { who: "Who can join", size: "Team size", dates: "Dates" },
  // The other side of each parchment
  details: {
    open: "Details and rules",
    back: "Turn back",
    about: "What it's about",
    schedule: "Dates",
    marks: "How it's judged",
    rules: "Rules",
    soon: "The rules will be announced soon.",
  },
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
      "A development-focused event exclusively for first-year BTech and MCA students. Channel your creativity to build impactful projects and learn new technologies.",
    years: [1],
    who: "1st year only (BTech and MCA)",
    team: { min: 2, max: 4 },
    size: "2 to 4",
    dates: "Development from 14 January, 11\u00a0AM, to 20 January, 11\u00a0AM. Mid evaluation on 17 and 18 January. Round 2 from 22 January. Final round on 26 and 27 January.",
    details: {
      story: "The laws of the workshop", // draft
      about: [
        "Your team has six days to turn an idea into a working project. On the way there is an online mid evaluation, which carries marks and is also there to help teams that are stuck.",
        "After Level 1 comes a second round. What it is stays a mystery until the briefing.",
      ],
      schedule: [
        { when: "14 January, 11\u00a0AM", what: "Inauguration on campus, and development starts" },
        { when: "15 January, 11:59\u00a0PM", what: "Last moment for the abstract. The team leader sends it under My Team" }, // the same as abstractCloses in lib/teams/dates.ts
        { when: "17 and 18 January", what: "Mid evaluation, online" },
        { when: "20 January, 11\u00a0AM", what: "Development ends, and projects are submitted" },
        { when: "20 and 21 January", what: "Level 1 final evaluation" },
        { when: "22 to 26 January", what: "Round 2, a mystery. A briefing will be conducted" },
        { when: "26 and 27 January", what: "Presentation round for the top teams" },
      ],
      marks: {
        intro: "Level 1 has 50 marks, 10 for each of these:",
        items: ["Idea and problem", "Functionality", "Code quality", "Scalability and feasibility", "Deployment, README and docs"],
      },
      rules: [
        "Only first-year BTech and MCA students can take part.",
        "A team has 2 to 4 members, counting the leader.",
        "Level 1 is judged twice: at the mid evaluation and at the final evaluation.",
        "Submit your project on 20 January, before 11\u00a0AM. After the development period, you can't commit to your own repository.",
        "Hosting your project is not compulsory, but hosted projects get extra points.",
        "No team is eliminated after Level 1. Every team goes on to Round 2.",
        "Results are declared only after Round 2.",
      ],
    },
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
    dates: "Contest on Codeforces, 17 January. The time will be announced.",
    details: {
      story: "The duelling code", // draft
      about: ["A competitive coding contest on Codeforces, for first and second-year students. Every member of the team needs a Codeforces handle."],
      rules: [], // one sentence per rule, as for DevJam above. Until then the page says that they are coming
    },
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
    details: {
      story: "The library's laws", // draft
      about: ["An event about artificial intelligence and machine learning, for first and second-year students. Your team chooses one of the problem statements and builds a project for it."],
      schedule: [
        { when: "14 January, 9\u00a0AM", what: "Development starts" },
        { when: "15 January, 11:59\u00a0PM", what: "Last moment for the abstract. The team leader sends it under My Team" }, // the same as abstractCloses in lib/teams/dates.ts
        { when: "18 January", what: "Mid evaluation" },
        { when: "24 January", what: "Development ends" },
        { when: "25 and 26 January", what: "Final presentations" },
      ],
      rules: [], // one sentence per rule, as for DevJam above. Until then the page says that they are coming
    },
  },
];
