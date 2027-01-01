import assert from "node:assert/strict";
import { test } from "node:test";
import { timeline as written } from "../../content/timeline.ts";
import { DEFAULT_SCHEDULE } from "../teams/dates.ts";
import { timelineOn } from "../teams/words.ts";
import { dayInIndia, momentOf, reachedAt, spotsFor, stepsAt } from "./road.ts";

const at = (time: string) => Date.parse(time);
const moments = ["2027-01-07", "2027-01-12T19:00", "2027-01-13T17:00", "2027-01-13T20:00", "2027-01-24"].map(momentOf);
const steps = [5, 25, 35, 65, 165];

test("a stop without a time starts at midnight in India, wherever the visitor is", () => {
  assert.equal(momentOf("2027-01-07"), at("2027-01-06T18:30:00Z"));
  assert.equal(momentOf("2027-01-12T19:00"), at("2027-01-12T13:30:00Z"));
});

test("around midnight in India", () => {
  assert.equal(reachedAt(at("2027-01-06T23:59:59.999+05:30"), moments), 0);
  assert.equal(reachedAt(at("2027-01-07T00:00:00+05:30"), moments), 1);
  // still 6 January in London and in New York
  assert.equal(reachedAt(at("2027-01-06T18:29:59Z"), moments), 0);
  assert.equal(reachedAt(at("2027-01-06T13:30:00-05:00"), moments), 1);
  assert.equal(dayInIndia(at("2027-01-12T18:29:59Z")), "12 January");
  assert.equal(dayInIndia(at("2027-01-12T18:30:00Z")), "13 January");
});

test("the hours of one day count", () => {
  assert.equal(reachedAt(at("2027-01-13T16:59:59+05:30"), moments), 2);
  assert.equal(reachedAt(at("2027-01-13T17:00:00+05:30"), moments), 3);
  assert.equal(reachedAt(at("2027-01-13T20:00:00+05:30"), moments), 4);
});

test("footprints wait at the gate, walk between stops, and stay at the castle", () => {
  assert.equal(stepsAt(at("2026-12-25T12:00:00+05:30"), moments, steps), 5);
  assert.equal(stepsAt(at("2027-01-07T00:00:00+05:30"), moments, steps), 5);
  assert.equal(stepsAt(at("2027-01-13T18:00:00+05:30"), moments, steps), 45);
  assert.equal(stepsAt(at("2027-01-24T00:00:00+05:30"), moments, steps), 165);
  assert.equal(stepsAt(at("2028-06-01T00:00:00+05:30"), moments, steps), 165);
});

test("two stops at the same moment are both reached", () => {
  const twice = [moments[0], moments[1], moments[1], moments[4]];
  assert.equal(stepsAt(moments[1], twice, [5, 25, 35, 165]), 35);
});

test("a wrong date is reported, not drawn", () => {
  assert.throws(() => momentOf("7 January"), /not a date/);
});

test("any number of stops from 2 to 10 runs from the gate to the castle", () => {
  for (let stops = 2; stops <= 10; stops++) {
    const spots = spotsFor(stops);
    assert.equal(spots.length, stops);
    assert.equal(spots[0], 0);
    assert.equal(spots.at(-1), 9);
    assert.ok(spots.every((spot, i) => i === 0 || spot > spots[i - 1]));
  }
  assert.throws(() => spotsFor(11), /room for 10/);
});

test("the timeline in content/timeline.ts is in order, and its dates match what people read", () => {
  const timeline = timelineOn(written, DEFAULT_SCHEDULE);
  const dates = timeline.map((stop) => momentOf(stop.date));
  assert.ok(dates.every((moment, i) => i === 0 || moment >= dates[i - 1]));
  spotsFor(timeline.length);
  for (const stop of timeline) {
    const time = new Date(momentOf(stop.date) + 5.5 * 3600_000);
    assert.equal(Number(/\d+/.exec(stop.when)![0]), time.getUTCDate(), stop.when);
    const hour = /(\d+)(?::(\d+))?\s(AM|PM)/.exec(stop.when);
    assert.equal(stop.date.includes("T"), hour !== null, stop.when);
    if (hour) assert.equal(time.getUTCHours() * 60 + time.getUTCMinutes(), ((Number(hour[1]) % 12) + (hour[3] === "PM" ? 12 : 0)) * 60 + Number(hour[2] ?? 0), stop.when);
  }
});
