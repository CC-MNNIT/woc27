import { brand } from "./site.ts";

// The first screen: the big castle. How to edit safely: README.md in this folder.

export const castle = {
  title: "Weekend of Code",
  edition: "10.0",
  tagline: brand.tagline,
  dates: "Registration from 7 January to 13 January, 5\u00a0PM",
  place: "MNNIT Allahabad",
  register: { label: "Register", href: "/#register" },
  placesLabel: "Lit rooms of the castle",
  // The lit places in the painting. `at` is where its windows are: x, y, width, height in painting units.
  // `pane` is the middle of the window you fly through, from the left top corner of `at`.
  places: [
    { room: "devjam", label: "DevJam, the workshop", pane: [83, 176], at: { wide: [1622, 556, 172, 236], tall: [1494, 556, 172, 236] } },
    { room: "codestart", label: "CodeStart, the duelling hall", pane: [52, 126], at: { wide: [1088, 396, 186, 190], tall: [1088, 396, 186, 190] } },
    { room: "turing", label: "Turing's Playground, the library", pane: [65, 166], at: { wide: [1262, 62, 130, 206], tall: [1262, 62, 130, 206] } },
  ],
};
