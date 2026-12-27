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

// `when` is what people read. `date` is the same moment for the map, in India time: the day, and "T11:00" for 11 AM.
// A stop with {opens} or {closes} gets its date from /organisers.
// The map has room for 6 to 10 stops, in order. A `note` is written along the road instead of being a place.
export const timeline: TimelineStop[] = [
  { date: "{opens}", when: "{opens}", title: "The book opens" },
  { date: "2027-01-14T11:00", when: "14 January, 11 AM, on campus", title: "The Opening Feast" },
  { date: "{closes}", when: "{closes}", title: "The admission book closes", note: true },
  { date: "2027-01-14T11:00", when: "14 January, 11 AM (Turing's 9 AM)", title: "Wands out: the build begins" },
  { date: "2027-01-17", when: "17 January", title: "The CodeStart duel" },
  { date: "2027-01-17", when: "17 January", title: "The Sorting of mentors" },
  { date: "2027-01-17", when: "17 and 18 January", title: "O.W.L.s: mid evaluation" },
  { date: "2027-01-20", when: "20 and 21 January", title: "DevJam's Level 1 judging" },
  { date: "2027-01-22", when: "22 to 26 January", title: "DevJam's mystery round" },
  { date: "2027-01-25", when: "25 to 27 January", title: "N.E.W.T.s: final presentations" },
];
