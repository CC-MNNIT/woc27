import type { Speaker } from "./types";

// The speaker. How to edit safely: README.md in this folder.
// Until `speaker` below is filled in, the section shows placeholders. Add only what the club has confirmed.
// The words around the photo ("Portrait of", "See … up close") are shared with the team: `people` in team.ts.

export const speakerSection = {
  label: "Our speaker", // draft
  unknown: "To be announced", // the name while `speaker` below is null
};

// HOW TO ADD THE SPEAKER: replace `null` with
//   {
//     name: "Full Name",
//     role: "What they do, and where",
//     about: ["One or two sentences.", "Each line in quotes becomes a paragraph. Two or three are enough."],
//     photo: "full-name.webp",
//     links: [{ label: "LinkedIn", href: "https://..." }],
//   }
// Photo: only if the speaker agrees to it being public. See "HOW TO ADD A PHOTO" in team.ts. No photo? Leave the line out.
// A cloth slides off the frame as people scroll. While this is `null`, or without a photo, a painted candle hangs behind it.
// Links: only the ones they gave you. No links? Write `links: []`.
export const speaker: Speaker | null = null;
