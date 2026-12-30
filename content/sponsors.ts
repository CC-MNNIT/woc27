import type { Sponsor } from "./types";

// The sponsors. How to edit safely: README.md in this folder.
// The street always has three houses or more. Those without a sponsor say "Coming soon". Add only what the club has confirmed.

export const sponsorsSection = {
  title: "Hogsmeade", // draft
  intro: "The sponsors who keep the butterbeer flowing.", // draft
  soon: "Coming soon", // on the empty shop signs
  visit: "Visit {name} at {address}", // read aloud for the link on a sign
};

// HOW TO ADD A SPONSOR: one line each, the biggest first. The first one gets the biggest house, which
// stands in the middle while there are up to three. Houses without a sponsor say "Coming soon". Up to 10 look good.
//   { name: "Company Name", tier: "Gold sponsor", logo: "company-name.svg", href: "https://..." },
// Link: the address of their site, starting with https://. It shows on a small board that drops from
// under the sign, as "company.com".
// Logo: put the file the sponsor sent in public/sponsors/. SVG is best; otherwise a PNG or WebP about 600 pixels wide,
// under 40 KB. It hangs on a light board (grey at first, then cream when its lamp is lit), so ask for the
// version made for light backgrounds. A wide logo fills the board best. Never redraw or recolour it.
// Add `flag: "Technology Partner"` to fly role text on a pennant above the house.
// Tier: keep it under about 20 letters, or leave `tier` out if there is none. Add this year's sponsors only.
export const sponsors: Sponsor[] = [
  { name: "Adaption Labs", flag: "Technology Partner", logo: "adaptionlabs.png", href: "https://adaptionlabs.ai" },
  { name: "CodeCrafters", logo: "codecrafters.svg", href: "https://codecrafters.io" },
  { name: "SSOJet", logo: "ssojet.svg", href: "https://ssojet.com" },
  { name: "Interview Cake", logo: "interviewcake.svg", href: "https://www.interviewcake.com" },
];
