import type { FaqItem } from "./types";

// The common questions, and how to reach an organiser. How to edit safely: README.md in this folder.

export const faqSection = {
  title: "Owl post", // draft
  intro: "Answers to common questions. Break a seal to read one.", // draft
  // The last letter. It shows `answer` and the links from `contacts` below, or `soon` while `contacts` is empty.
  last: {
    question: "Didn't find your answer?",
    answer: "Ask us, and an organiser will reply.", // draft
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
export const contacts: { label: string; href: string }[] = [];

export const faqs: FaqItem[] = [
  {
    question: "What is Weekend of Code?",
    answer:
      "Weekend of Code is MNNIT Allahabad's flagship coding event, run by the Computer Coding Club. It has three events: DevJam (development), CodeStart (competitive programming) and Turing's Playground (AI/ML).",
  },
  {
    question: "Who can participate?",
    answer:
      "Only students of MNNIT Allahabad. DevJam is for 1st years. CodeStart and Turing's Playground are for 1st and 2nd years. You register with your college email.",
  },
  {
    question: "How big can a team be?",
    answer: "DevJam: 2 to 4 members. CodeStart: 1 to 3. Turing's Playground: 2 to 4. The leader counts as a member.",
  },
  {
    question: "Is there a registration fee?",
    answer: "No, it is free. You still have to register, before 14 January, 11\u00a0AM.",
  },
  {
    question: "Can I join more than one event?",
    answer: "Yes, every event your year can join. You can only be in one team for each event.",
  },
  {
    question: "Is it online or on campus?",
    answer:
      "Both. The inaugural ceremony is online. The final presentations are on campus, on 25 and 26 January.",
  },
  {
    question: "Where is the CodeStart contest held?",
    answer: "On Codeforces, on 13 January at 8\u00a0PM. Every member needs a Codeforces handle to register.",
  },
  {
    question: "Where are the problem statements?",
    answer:
      "On the Problem Statements page. They are only for Turing's Playground. Choose one before you register, because the form asks for its number.",
  },
  {
    question: "Will there be mentors?",
    answer: "Yes, for DevJam and Turing's Playground. They are announced on 17 January.",
  },
  {
    question: "What are the prizes?",
    answer: "Prizes, certificates and recognition for the winners. The organisers will announce the details.",
  },
  {
    question: "I made a mistake in my registration. How do I fix it?",
    answer: "Contact an organiser and tell them your team ID. You can't edit a registration yourself.",
  },
  {
    question: "How do I stay updated?",
    answer: "Follow us on LinkedIn, Instagram and Discord. The links are at the bottom of this page.",
  },
];
