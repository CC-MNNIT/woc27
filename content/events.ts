import type { EventInfo } from "./types";

// The three events and the rooms they are shown in. How to edit safely: README.md in this folder.

export const eventsSection = {
  title: "Three rooms are lit", // draft
  labels: { who: "Who can join", size: "Team size", dates: "Dates" },
  tentative: "All dates are tentative and may change.", // under the dates of every room, on both sides of the parchment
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
  book: { label: "Read the problem statements", soon: "Problem statements: coming soon", href: "/ps" }, // `soon` until problems.ts has some,
};

export const events: EventInfo[] = [
  {
    id: "devjam",
    name: "DevJam",
    room: "The workshop",
    description:
      "A development-focused event exclusively for first-year BTech and MCA students. Channel your creativity to build impactful projects and learn new technologies.",
    years: [1],
    courses: ["btech", "mca"],
    oneYear: true,
    who: "1st year only (BTech and MCA)",
    team: { min: 2, max: 4 },
    size: "2 to 4",
    dates: "Development from {devjamStarts}, to {devjamCloses}. Mid evaluation on {devjamMid}. Round 2 from {devjamRound2Starts}. Final round on {devjamFinals}.",
    details: {
      story: "The laws of the workshop", // draft
      about: [
        "Your team has {devjamDays} days to turn an idea into a working project. On the way there is an online mid evaluation, which carries marks and is also there to help teams that are stuck.",
        "After Level 1 comes a second round. What it is stays a mystery until the briefing.",
      ],
      schedule: [
        { when: "{inauguration}", what: "Inauguration on campus" },
        { when: "{devjamStarts}", what: "Development starts" },
        { when: "{devjamAbstract}", what: "Last moment for the abstract. The team leader sends it under My Team" },
        { when: "{devjamMid}", what: "Mid evaluation, online" },
        { when: "{devjamCloses}", what: "Development ends, and projects are submitted" },
        { when: "{devjamJudging}", what: "Level 1 final evaluation" },
        { when: "{devjamRound2}", what: "Round 2, a mystery. A briefing will be conducted" },
        { when: "{devjamFinals}", what: "Presentation round for the top teams" },
      ],
      marks: {
        intro: "Level 1 has 50 marks, 10 for each of these:",
        items: ["Idea and problem", "Functionality", "Code quality", "Scalability and feasibility", "Deployment, README and docs"],
      },
      rules: [
        "Only first-year BTech and MCA students can take part.",
        "A team has 2 to 4 members, counting the leader.",
        "Level 1 is judged twice: at the mid evaluation and at the final evaluation.",
        "Submit your project before {devjamCloses}. After the development period, you can't commit to your own repository.",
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
      "A competitive coding competition open to both first and second-year BTech students. Test your algorithmic skills and problem-solving abilities.",
    years: [1, 2],
    courses: ["btech"],
    oneYear: true,
    who: "1st and 2nd year BTech students",
    team: { min: 1, max: 3 },
    size: "1 to 3",
    dates: "Contest on Codeforces, {contest}.{untilContestTime: The time will be announced.}",
    details: {
      story: "The duelling code", // draft
      about: ["A competitive coding contest on Codeforces, for first and second-year BTech students. Every member of the team needs a Codeforces handle."],
      schedule: [{ when: "{contest}", what: "The contest, on Codeforces{untilContestTime:. The time will be announced}" }],
      rules: [
        "Only first and second-year BTech students can take part.",
        "A team has 1 to 3 members, counting the leader.",
        "Everyone in a team must be from the same year. They can be from different branches.",
        "Teams are ranked by the number of problems solved. If two teams solve the same number, the one with the lower penalty ranks higher.",
        "For each solved problem, the penalty is the time from the start of the contest to its first accepted submission, plus 20 minutes for each wrong submission.",
        "Wrong submissions on a problem you haven't solved by the end add no penalty.",
        "The final ranklist is announced after the submissions are judged.",
      ],
    },
  },
  {
    id: "turing",
    name: "Turing's Playground",
    room: "The library",
    description:
      "An AI/ML-focused event for first and second-year students. Explore artificial intelligence and machine learning through innovative projects.",
    years: [1, 2],
    courses: ["btech", "mca"],
    oneYear: false,
    who: "1st and 2nd year",
    team: { min: 2, max: 4 },
    size: "2 to 4",
    dates: "Development from {turingStarts}, to {turingOpensDay}. Mid evaluation on {turingMid}. Final presentations on {turingFinals}.",
    details: {
      story: "The library's laws", // draft
      about: ["An event about artificial intelligence and machine learning, for first and second-year students. Your team chooses one of the problem statements and builds a project for it. They will be announced on {problems}."],
      schedule: [
        { when: "{turingStarts}", what: "Development starts" },
        { when: "{problems}", what: "The problem statements are announced" },
        { when: "{turingMid}", what: "Mid evaluation" },
        { when: "{turingOpensDay}", what: "Development ends" },
        { when: "{turingCloses}", what: "Last moment for the final submission. The team leader sends it under My Team" },
        { when: "{turingFinals}", what: "Final presentations" },
      ],
      rules: [], // one sentence per rule, as for DevJam above. Until then the page says that they are coming
    },
  },
];
