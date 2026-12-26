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

// `when` is what people read. `date` is the same moment for the map, in India time: the day, and "T17:00" for 5 PM.
// The map has room for 6 to 10 stops, in order. A `note` is written along the road instead of being a place.
export const timeline: TimelineStop[] = [
  { date: "2027-01-12T19:00", when: "12 January, 7 PM, online", title: "The Opening Feast" },
  { date: "2027-01-13T17:00", when: "7 to 13 January, 5 PM", title: "The admission book lies open", note: true },
  { date: "2027-01-13T20:00", when: "13 January, 8 PM", title: "The CodeStart duel" },
  { date: "2027-01-14T09:00", when: "14 to 24 January", title: "Wands out: the build begins" },
  { date: "2027-01-17", when: "17 January", title: "The Sorting of mentors" },
  { date: "2027-01-18", when: "18 January", title: "O.W.L.s: mid evaluation" },
  { date: "2027-01-25", when: "25 and 26 January, on campus", title: "N.E.W.T.s: final presentations" },
];
