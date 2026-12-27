import type { TeamMember } from "./types";

// The team, and the words around every portrait. How to edit safely: README.md in this folder.
// Until `team` below is filled in, the section shows placeholders. Add only what the club has confirmed.

// The words around the names, for the team and the speaker. {name} and {site} are filled in by the page. Draft
export const people = {
  photo: "Portrait of {name}", // read out by screen readers
  link: "{name} on {site}", // read out by screen readers
  sites: { linkedin: "LinkedIn", instagram: "Instagram", github: "GitHub" },
  open: "See {name} up close", // read out by screen readers
  close: "Hang the portrait back", // the button beside an opened portrait
};

export const teamSection = {
  title: "The portrait stair", // draft
  intro: "The Computer Coding Club members who run Weekend of Code 10.0.", // draft
  placeholder: "Team member", // on every frame while the list below is empty, with the club's own LinkedIn and Instagram
};

// HOW TO ADD THE TEAM: one line per person. The first half of the list hangs larger and in front. Phones keep the order.
//   { name: "Full Name", photo: "full-name.webp", linkedin: "https://...", instagram: "https://...", github: "https://..." },
// The placeholder frames disappear as soon as the first person is here.
// Only `name` is needed. Leave out every link a person has not given you; don't look it up for them.
//
// HOW TO ADD A PHOTO
// 1. Ask the person. This repo and the site are public, so use a photo only if they agree.
// 2. Run `node art/people/photo.mjs ~/Downloads/photo.jpg full-name`. It cuts the photo to shape, makes it small,
//    removes hidden details such as the place it was taken, and saves public/people/full-name.webp.
//    For the speaker, add the word speaker at the end: `node art/people/photo.mjs ~/Downloads/photo.jpg full-name speaker`.
//    That saves three pictures (an ink sketch, a watercolour and the photo). Commit all three.
// 3. Write `photo: "full-name.webp"` in the person's line. The page adds the ink-wash colours itself.
// No photo, or not sure? Leave `photo` out, and a painted candle hangs in the frame.
export const team: TeamMember[] = [];
