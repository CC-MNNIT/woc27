import type { FaqItem, FaqSubject } from "./types";

// The common questions, and how to reach an organiser. How to edit safely: README.md in this folder.

export const faqSection = {
  title: "Owl post", // draft
  intro: "Pick a question, and its letter opens.", // draft
  subjectsLabel: "Subjects", // for screen readers
  // The subjects, in the order of the page. `short` is for phones, where the names have little room.
  subjects: [
    { id: "general", name: "General" },
    { id: "devjam", name: "DevJam" },
    { id: "codestart", name: "CodeStart" },
    { id: "turing", name: "Turing's Playground", short: "Turing" },
    { id: "registration", name: "Registration" },
  ] satisfies FaqSubject[],
  // Two things in the picture that can be pressed. Only screen readers say these names.
  toys: { putOut: "Put out the candle", light: "Light the candle", owl: "Greet the owl" },
  // The last letter of every subject. It shows `answer` and the links from `contacts` below, or `soon` while `contacts` is empty.
  last: {
    question: "Didn't find your answer?",
    answer: "Write to us, and an organiser will reply.", // draft
    soon: "Soon you will be able to ask an organiser. The contact is coming, and it will be in this letter.", // draft
  },
};

// HOW TO ADD A CONTACT FOR QUESTIONS: one line each, between the square brackets. One is enough.
//   { label: "WhatsApp group", href: "https://chat.whatsapp.com/..." },
//   { label: "Email the organisers", href: "mailto:name@example.com" },
//   { label: "Message an organiser", href: "https://wa.me/91..." },
// `label` is what people read and click. `href` is where it goes: for one person's WhatsApp, write 91 and then the
// 10-digit number, with no spaces.
// This repo and the site are public. Add someone's number or email only if they agree to it.
export const contacts: { label: string; href: string }[] = [
  { label: "weekend.of.code@gmail.com", href: "mailto:weekend.of.code@gmail.com" },
];

// `subject` says under which name of `subjects` a question stands. A subject has 1 to 5 questions: the letter rack has no more shelves.
export const faqs: FaqItem[] = [
  {
    subject: "general",
    question: "What is Weekend of Code?",
    answer:
      "Weekend of Code is MNNIT Allahabad's flagship coding event, run by the Computer Coding Club. It has three events: DevJam (development), CodeStart (competitive programming) and Turing's Playground (AI/ML).",
  },
  {
    subject: "general",
    question: "Who can participate?",
    answer:
      "Only students of MNNIT Allahabad. DevJam is for 1st years of BTech and MCA. CodeStart is for 1st and 2nd years of BTech. Turing's Playground is for 1st and 2nd years. You register with your college email.",
  },
  {
    subject: "general",
    question: "How big can a team be?",
    answer: "DevJam: 2 to 4 members. CodeStart: 1 to 3. Turing's Playground: 2 to 4. The leader counts as a member.",
  },
  {
    subject: "registration",
    question: "Is there a registration fee?",
    answer: "No, it is free. You still have to register, before {closes}.",
  },
  {
    subject: "registration",
    question: "Can I join more than one event?",
    answer: "Yes, every event that is open to you. You can only be in one team for each event.",
  },
  {
    subject: "general",
    question: "Is it online or on campus?",
    answer:
      "Both. The inauguration is on campus, on {inauguration}. DevJam's mid evaluation is online, and CodeStart is on Codeforces. Turing's Playground has its final presentations on campus.",
  },
  {
    subject: "codestart",
    question: "When and where is the CodeStart contest?",
    answer: "On Codeforces, on {contest}.{untilContestTime: The time will be announced.} Every member needs a Codeforces handle to register.",
  },
  {
    subject: "codestart",
    question: "Can a CodeStart team mix years or branches?",
    answer: "Branches yes, years no. Everyone in the team must be from the same year.",
  },
  {
    subject: "codestart",
    question: "How are CodeStart teams ranked?",
    answer: "By speed and accuracy. The team that solves more problems ranks higher. If two teams solve the same number, the one with the lower penalty does.",
  },
  {
    subject: "codestart",
    question: "How is the CodeStart penalty counted?",
    answer:
      "For each problem you solve, take the minutes from the start of the contest to your first accepted submission, and add 20 for each wrong one. Say you solve A after 20 minutes with no wrong submission, and B after 50 minutes with 2 wrong ones. A gives 20 and B gives 50 + 40 = 90, so your penalty is 110 minutes.",
  },
  {
    subject: "codestart",
    question: "Do wrong submissions count if we never solve the problem?",
    answer: "No. In CodeStart, only the problems you have solved by the end add to your penalty.",
  },
  {
    subject: "devjam",
    question: "What are the rounds of DevJam?",
    answer:
      "Level 1 is building your project, from {devjamStartsDay} to {devjamClosesDay}, with an online mid evaluation on {devjamMid}. Then comes Round 2, from {devjamRound2Starts}, which is a mystery for now. The top teams present their work on {devjamFinals}.",
  },
  {
    subject: "devjam",
    question: "How is DevJam judged?",
    answer:
      "Level 1 has 50 marks: 10 each for the idea and problem, functionality, code quality, scalability and feasibility, and deployment with README and docs. The mid evaluation counts too.",
  },
  {
    subject: "devjam",
    question: "Will my team be eliminated after Level 1?",
    answer: "No. In DevJam, every team goes on to Round 2, and results are declared only after it.",
  },
  {
    subject: "devjam",
    question: "Do we have to host our DevJam project?",
    answer: "No, but hosted projects get extra points. After the development period, you can't commit to your repository any more.",
  },
  {
    subject: "turing",
    question: "Where are the problem statements?",
    answer:
      "They will be announced on {problems}, on the Problem Statements page. They are only for Turing's Playground. You can register before that. Your team leader says which one you have solved in the final submission.",
  },
  {
    subject: "registration",
    question: "I made a mistake in my registration. How do I fix it?",
    answer: "The team leader can change the team under My Team until registration closes. After that, write to the organisers with your team ID.",
  },
];
