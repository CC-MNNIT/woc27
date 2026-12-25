import type { IconName } from "./types";

// Keep event-specific facts in this file so the organising team can update them safely.
// Dates, registration URLs, prizes and 2027-specific rules are intentionally marked TBA
// until the organisers publish the official details.
export const navigation = [
  { label: "The Story", href: "#story" },
  { label: "Challenges", href: "#challenges" },
  { label: "The Journey", href: "#journey" },
  { label: "The Duel", href: "#trial" },
  { label: "Team", href: "#team" },
  { label: "FAQ", href: "#faq" },
];

export const challenges: { number: string; name: string; house: string; type: string; description: string; detail: string; accent: string; icon: IconName }[] = [
  {
    number: "01",
    name: "CodeStart",
    house: "The Sorting Hall",
    type: "Competitive programming",
    description:
      "Sharpen your logic, master the clock, and turn difficult problems into elegant solutions.",
    detail: "1st & 2nd year · Current students",
    accent: "#c69a55",
    icon: "duel",
  },
  {
    number: "02",
    name: "DevJam",
    house: "The Room of Requirement",
    type: "Product & development",
    description:
      "Find a problem worth solving. Design, build, and present something people would love to use.",
    detail: "1st year only · Current students",
    accent: "#7f9b83",
    icon: "cauldron",
  },
  {
    number: "03",
    name: "Turing's Playground",
    house: "The Restricted Section",
    type: "AI & machine learning",
    description:
      "Experiment with intelligent systems, explore the unknown, and bring ambitious ideas to life.",
    detail: "1st & 2nd year · Current students",
    accent: "#9a8bb8",
    icon: "orb",
  },
];

export const journey = [
  {
    step: "I",
    title: "The Invitation",
    description: "Registration opens and the call goes out to curious minds.",
    date: "Date to be announced",
  },
  {
    step: "II",
    title: "The First Trial",
    description:
      "Kick off the season with the opening ceremony and the first challenge.",
    date: "Date to be announced",
  },
  {
    step: "III",
    title: "The Making",
    description:
      "Teams learn, experiment, build, and turn early sparks into working ideas.",
    date: "Date to be announced",
  },
  {
    step: "IV",
    title: "The Final Chapter",
    description:
      "Present your work, celebrate the craft, and meet the people behind the magic.",
    date: "Date to be announced",
  },
];

export const faqs = [
  {
    question: "What is Weekend of Code?",
    answer:
      "Weekend of Code is MNNIT Allahabad's flagship coding event, hosted by the Computer Coding Club. It features three challenges: DevJam (development for first-year students), CodeStart (competitive programming), and Turing's Playground (AI/ML).",
  },
  {
    question: "Who can participate?",
    answer:
      "DevJam is exclusively for first-year students. CodeStart and Turing's Playground are open to first- and second-year students. All participants must be currently enrolled in an educational institution.",
  },
  {
    question: "Is there a registration fee?",
    answer:
      "No. Participation in Weekend of Code is completely free. Registration is mandatory through the official registration platform.",
  },
  {
    question: "Can I participate in more than one challenge?",
    answer:
      "Yes. You can register for multiple challenges — CodeStart, DevJam and Turing's Playground — based on your eligibility. Make sure you can manage the timelines effectively.",
  },
  {
    question: "Will the event be online or offline?",
    answer:
      "Weekend of Code includes both online and offline components. The inaugural ceremony will be online, while final evaluations and prize distribution will be conducted offline at MNNIT Allahabad.",
  },
  {
    question: "What are the prizes?",
    answer:
      "Winners will receive prizes, certificates and recognition. Detailed prize information will be announced by the organisers. Top performers may also receive mentorship opportunities.",
  },
  {
    question: "Will mentorship be available?",
    answer:
      "Yes. Experienced mentors will guide participants throughout the development period for DevJam and Turing's Playground. Mentor details will be announced separately.",
  },
  {
    question: "How do I stay updated?",
    answer:
      "Follow Weekend of Code and the Computer Coding Club on LinkedIn, Instagram and Discord. Important announcements and deadlines will also be shared on this website.",
  },
];
