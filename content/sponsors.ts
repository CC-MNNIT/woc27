import type { Sponsor } from "./types";

// The sponsors. How to edit safely: README.md in this folder. Add only what the club has confirmed.

export const sponsorsSection = {
  title: "Hogsmeade", // draft
  intro: "The sponsors who keep the butterbeer flowing.", // draft
  sign: "Our sponsors", // over the shop's window
  visit: "Visit {name} at {address}", // read aloud for each sponsor's link
  waiting: "This wand is waiting for its wizard", // draft. In the glass case, until there is a main sponsor
  // The letter to the next sponsor, on the bottom shelf. The plank says it when the shelves are full
  letter: {
    title: "Want your name on our shelves?", // draft
    plank: "Want a place here?", // draft
    link: "Write to us",
    email: "weekend.of.code@gmail.com",
    subject: "Sponsoring Weekend of Code",
  },
};

// HOW TO ADD A SPONSOR: read docs/07-sponsors.md, then add one line here and the logo in public/sponsors/. `npm test` checks both.
//   { name: "Company Name", place: "middle", tag: "Community Partner", about: "What they do.", logo: "company-name.svg", href: "https://..." },
// place: what they give decides it. "top": the main sponsor, only one. "big": prizes and goodies. "middle": credits, licences and
// free access. "small": community and media partners. Within a shelf they stand in the order of this list.
// tag: only for those with a role. Leave it out for the others.
// about: up to 65 letters for "top", 55 for "big", 45 for "middle" and "small". These are drafts, from their own sites: ask them.
// Nobody is "top" until the club has a main sponsor. These eight are equal.
export const sponsors: Sponsor[] = [
  { name: "CodeCrafters", place: "big", about: "Rebuild Redis, Git and SQLite yourself, from scratch.", logo: "codecrafters.svg", href: "https://codecrafters.io" },
  { name: "SSOJet", place: "big", about: "Company sign-in for software, without a rebuild.", logo: "ssojet.svg", href: "https://ssojet.com" },
  { name: "Interview Cake", place: "big", about: "Coding interview practice, explained step by step.", logo: "interviewcake.svg", href: "https://www.interviewcake.com" },
  { name: "Adaption Labs", place: "big", tag: "Technology Partner", about: "Train custom AI models that keep learning.", logo: "adaptionlabs.png", href: "https://adaptionlabs.ai" },
  { name: "Prune", place: "big", about: "One gateway to cut AI costs and keep API keys safe.", logo: "prune.png", href: "https://www.withprune.com" },
  { name: "Fueler", place: "big", about: "Portfolios for students, freelancers and professionals.", logo: "fueler.webp", href: "https://fueler.io" },
  { name: "n8n", place: "big", about: "Automate workflows with AI, in code or without it.", logo: "n8n.png", href: "https://n8n.io" },
  { name: "Tin Computer", place: "big", about: "An AI marketing agency for B2B startups.", logo: "tincomputer.png", href: "https://tin.computer" },
];
