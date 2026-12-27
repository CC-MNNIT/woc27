import assert from "node:assert/strict";
import { test } from "node:test";
import { events } from "../../content/events.ts";
import { timeline } from "../../content/timeline.ts";
import { DEFAULT_SCHEDULE } from "./dates.ts";
import { fillDates, timelineOn } from "./words.ts";

const at = (time: string) => Date.parse(`${time}+05:30`);
const plain = (text: string) => text.replaceAll("\u00a0", " ");
const moved = { ...DEFAULT_SCHEDULE, closesAt: at("2027-01-16T17:30"), abstractCloses: at("2027-01-18T00:00"), devjamFinalCloses: at("2027-01-21T09:00") };

test("the dates of the backend are written the way the site writes them, in India time", () => {
  assert.equal(plain(fillDates("From {opens} to {closes}.", DEFAULT_SCHEDULE)), "From 9 January, 11 PM to 14 January, 11 AM.");
  assert.equal(plain(fillDates("{abstractCloses}, {devjamCloses}", DEFAULT_SCHEDULE)), "15 January, 11:59 PM, 20 January, 11 AM");
  assert.equal(plain(fillDates("{closes}, {abstractCloses}, {devjamCloses}", moved)), "16 January, 5:30 PM, 18 January, 12 AM, 21 January, 9 AM");
  assert.equal(fillDates("{opensDay} to {closesDay}", moved), "9 January to 16 January");
});

test("the hour stays on one line with AM or PM", () => {
  assert.equal(fillDates("{closes}", DEFAULT_SCHEDULE), "14 January, 11\u00a0AM");
});

test("other words in braces, and text without any, are left alone", () => {
  assert.equal(fillDates("The lantern stands at {date}. {opening}", DEFAULT_SCHEDULE), "The lantern stands at {date}. {opening}");
});

test("the map's stops get their moment and their words from the backend", () => {
  const stops = timelineOn(timeline, DEFAULT_SCHEDULE);
  assert.deepEqual(stops.map(({ title }) => title), timeline.map(({ title }) => title));
  assert.equal(stops[0].date, "2027-01-09T23:00");
  assert.equal(plain(stops[0].when), "9 January, 11 PM");
  assert.ok(stops.every(({ date, when }) => !/[{}]/.test(date + when)));
});

test("a stop that moves past another one changes its place on the road", () => {
  const titles = timelineOn(timeline, moved).map(({ title }) => title);
  assert.deepEqual(titles.slice(0, 5), ["The book opens", "The Opening Feast", "Wands out: the build begins", "The admission book closes", "The CodeStart duel"]);
  assert.equal(titles.length, timeline.length);
});

test("DevJam's and Turing's pages name no date themselves that the backend has", () => {
  const written = JSON.stringify(events);
  for (const date of ["11:59", "20 January, 11"]) assert.ok(!plain(written).includes(date), date);
});
