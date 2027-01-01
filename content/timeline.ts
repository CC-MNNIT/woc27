import type { TimelineStop } from "./types";

// The map with the dates. How to edit safely: README.md in this folder.

export const timelineSection = {
  title: "The road through January", // draft
  // One line under the title. The first is for browsers without JavaScript; the others depend on today's date in India.
  story: "Follow the road from the gate to the castle.", // draft
  waiting: "The lantern waits at the gate until {date}.", // draft
  today: "The lantern stands at today, {date}.", // draft
  arrived: "The lantern has reached the castle.", // draft
};

// The words in braces are the dates from /organisers: README.md in this folder. The first one in `when` gives a stop its place on
// the road, and the map puts them in order. A stop with none needs its own `date`, in India time: "2027-01-17", or "2027-01-17T11:00".
// \n starts a new line: for a stop that two events share. The map has room for 6 to 10 stops. A `note` is written along the road instead of being a place.
export const timeline: TimelineStop[] = [
  { when: "{opens}", title: "The book opens" },
  { when: "{inauguration}, on campus", title: "The Opening Feast" },
  { when: "{closes}", title: "The admission book closes", note: true },
  { when: "{devjamStarts} (Turing's {turingStartsTime})", title: "Wands out: the build begins" },
  { when: "{contest}", title: "The CodeStart duel" },
  { when: "{mentors}", title: "The Sorting of mentors" },
  { when: "DevJam {devjamMid}\nTuring's {turingMid}", title: "O.W.L.s: mid evaluation" },
  { when: "{devjamJudging}", title: "DevJam's Level 1 judging" },
  { when: "{devjamRound2Day}", title: "DevJam's mystery round" },
  { when: "Turing's {turingFinals}\nDevJam {devjamFinals}", title: "N.E.W.T.s: final presentations" },
];
