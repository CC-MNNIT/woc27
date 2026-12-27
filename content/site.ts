import type { IconName } from "./types";

// The whole site: its name, what search engines and link previews show, the menu, the social links and the "page not found" page.
// How to edit safely: README.md in this folder.

export const meta = {
  url: "https://woc27.ambitiousrock-81178c28.centralindia.azurecontainerapps.io", // change it if the site gets its own address
  title: "Weekend of Code 10.0 | Computer Coding Club, MNNIT Allahabad",
  description:
    "Three events for first and second-year students of MNNIT Allahabad: DevJam, CodeStart and Turing's Playground. Registration is open from {opensDay} to {closesDay} 2027.",
  keywords: ["Weekend of Code", "WOC", "WOC 10.0", "MNNIT", "Computer Coding Club", "DevJam", "CodeStart", "Turing's Playground"],
  ogTitle: "Weekend of Code 10.0",
  ogDescription: "Some spells compile. Registration is open from {opensDay} to {closesDay} 2027.",
};

export const brand = {
  name: "Weekend of Code",
  short: "WOC 10.0",
  tagline: "Some spells compile.",
  club: "Computer Coding Club",
  place: "MNNIT Allahabad",
};

export const menu = {
  links: [
    { label: "Events", href: "/#events" },
    { label: "Timeline", href: "/#timeline" },
    { label: "Speaker", href: "/#speaker" },
    { label: "Team", href: "/#team" },
    { label: "Sponsors", href: "/#sponsors" },
    { label: "FAQ", href: "/#faq" },
    { label: "Leaderboard", href: "/leaderboard" },
    { label: "My Team", href: "/dashboard" },
  ],
  register: { label: "Register", href: "/dashboard" },
  // Screen-reader labels
  label: "Main menu",
  open: "Open menu",
  close: "Close menu",
  sound: "Sound",
  soundOn: "Play music and sound",
  soundOff: "Mute music and sound",
  skipToContent: "Skip to content",
};

export const socials: { label: string; href: string; icon: IconName }[] = [
  { label: "LinkedIn", href: "https://www.linkedin.com/company/computer-coding-club-mnnit/", icon: "linkedin" },
  { label: "Instagram", href: "https://www.instagram.com/weekend.of.code.mnnit/", icon: "instagram" },
  { label: "GitHub", href: "https://github.com/CC-MNNIT/", icon: "github" },
  { label: "Discord", href: "https://discord.com/invite/kdmEqqGjgC", icon: "discord" },
];

// Any address that doesn't exist
export const notFoundPage = {
  meta: { title: "Page not found | Weekend of Code 10.0" },
  title: "There is no room here", // draft
  text: "This page doesn't exist, or it has moved.",
  link: "Back to the castle",
};
