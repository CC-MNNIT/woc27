import assert from "node:assert/strict";
import { test } from "node:test";
import {
  abstractPhase,
  abstractWindow,
  DEFAULT_SCHEDULE,
  finalPhase,
  finalWindow,
  formatIndiaDateTime,
  fromIndiaInput,
  isDay,
  readDate,
  SCHEDULE_GROUPS,
  SCHEDULE_KEYS,
  scheduleFrom,
  teamPhase,
  toIndiaInput,
  validateSchedule,
} from "./dates.ts";

const at = (time: string) => Date.parse(time);

test("the default windows", () => {
  const s = DEFAULT_SCHEDULE;
  assert.equal(teamPhase(at("2027-01-09T22:59:59+05:30"), s), "before");
  assert.equal(teamPhase(at("2027-01-09T23:00:00+05:30"), s), "open");
  assert.equal(teamPhase(at("2027-01-14T11:00:00+05:30"), s), "closed");
  for (const event of ["devjam", "turing"] as const) {
    assert.equal(abstractPhase(at("2027-01-14T10:59:59+05:30"), s, event), "before");
    assert.equal(abstractPhase(at("2027-01-14T11:00:00+05:30"), s, event), "open");
    assert.equal(abstractPhase(at("2027-01-15T23:59:00+05:30"), s, event), "closed");
  }
});

test("DevJam and Turing's Playground each have their own final submission window", () => {
  const s = DEFAULT_SCHEDULE;
  assert.equal(finalPhase(at("2027-01-19T23:59:59+05:30"), s, "devjam"), "before");
  assert.equal(finalPhase(at("2027-01-20T00:00:00+05:30"), s, "devjam"), "open");
  assert.equal(finalPhase(at("2027-01-20T11:00:00+05:30"), s, "devjam"), "closed");
  assert.equal(finalPhase(at("2027-01-20T11:00:00+05:30"), s, "turing"), "before");
  assert.equal(finalPhase(at("2027-01-24T00:00:00+05:30"), s, "turing"), "open");
  assert.equal(finalPhase(at("2027-01-25T09:00:00+05:30"), s, "turing"), "closed");
  assert.deepEqual(finalWindow(s, "devjam"), { opens: s.devjamFinalOpens, closes: s.devjamFinalCloses });
});

test("dates saved before DevJam had its own window keep working", () => {
  const { devjamFinalOpens, devjamFinalCloses, ...older } = DEFAULT_SCHEDULE;
  const moved = { ...older, finalCloses: at("2027-01-25T12:00:00+05:30") };
  const saved = Object.fromEntries(Object.entries(moved).map(([key, time]) => [key, new Date(time)]));
  assert.deepEqual(scheduleFrom(saved), { ...moved, devjamFinalOpens, devjamFinalCloses });
});

test("organisers' dates must be present and open before they close", () => {
  assert.deepEqual(validateSchedule({ ...DEFAULT_SCHEDULE }), { schedule: DEFAULT_SCHEDULE });
  assert.deepEqual(validateSchedule({ ...DEFAULT_SCHEDULE, finalOpens: Number.NaN }), { bad: ["finalOpens"] });
  assert.deepEqual(validateSchedule({ ...DEFAULT_SCHEDULE, closesAt: DEFAULT_SCHEDULE.opensAt }), { bad: ["closesAt"] });
  assert.deepEqual(validateSchedule({ ...DEFAULT_SCHEDULE, abstractOpens: "soon" }), { bad: ["abstractOpens"] });
  assert.deepEqual(validateSchedule({ ...DEFAULT_SCHEDULE, devjamFinalCloses: DEFAULT_SCHEDULE.devjamFinalOpens }), {
    bad: ["devjamFinalCloses"],
  });
});

test("datetime-local values are India time", () => {
  assert.equal(toIndiaInput(at("2027-01-13T17:00:00+05:30")), "2027-01-13T17:00");
  assert.equal(fromIndiaInput("2027-01-13T17:00"), at("2027-01-13T17:00:00+05:30"));
  assert.ok(Number.isNaN(fromIndiaInput("")));
  assert.ok(Number.isNaN(fromIndiaInput("2027-01-13")));
});

test("formats timestamps in India time", () => {
  assert.equal(formatIndiaDateTime(at("2027-01-13T17:00:00+05:30")), "13 Jan 2027, 5:00 PM");
  assert.equal(formatIndiaDateTime(at("2027-01-14T03:30:00Z")), "14 Jan 2027, 9:00 AM");
  assert.equal(formatIndiaDateTime(at("2027-01-26T00:00:00+05:30")), "26 Jan 2027, 12:00 AM");
});

test("every date has one place in the organisers' form", () => {
  assert.equal(new Set(SCHEDULE_KEYS).size, SCHEDULE_KEYS.length);
  assert.deepEqual([...SCHEDULE_KEYS].sort(), Object.keys(DEFAULT_SCHEDULE).sort());
  assert.deepEqual(Object.keys(SCHEDULE_GROUPS), ["all", "codestart", "devjam", "turing"]);
});

test("DevJam and Turing's Playground each have their own abstract window", () => {
  const s = { ...DEFAULT_SCHEDULE, turingAbstractCloses: at("2027-01-18T12:00:00+05:30") };
  assert.equal(abstractPhase(at("2027-01-17T00:00:00+05:30"), s, "devjam"), "closed");
  assert.equal(abstractPhase(at("2027-01-17T00:00:00+05:30"), s, "turing"), "open");
  assert.deepEqual(abstractWindow(s, "turing"), { opens: s.turingAbstractOpens, closes: s.turingAbstractCloses });
});

test("an abstract window saved when both events shared one still counts for both", () => {
  const abstractCloses = new Date("2027-01-16T20:00:00+05:30");
  assert.equal(scheduleFrom({ abstractCloses }).turingAbstractCloses, abstractCloses.getTime());
  const turingAbstractCloses = new Date("2027-01-17T20:00:00+05:30");
  assert.equal(scheduleFrom({ abstractCloses, turingAbstractCloses }).turingAbstractCloses, turingAbstractCloses.getTime());
});

test("some dates are whole days, and the form sends them without a time", () => {
  assert.ok(isDay("devjamMidFrom") && isDay("mentors") && !isDay("closesAt") && !isDay("contest"));
  assert.equal(readDate("devjamMidFrom", "2027-01-17"), at("2027-01-17T00:00:00+05:30"));
  assert.equal(readDate("closesAt", "2027-01-14T11:00"), at("2027-01-14T11:00:00+05:30"));
  for (const bad of ["", "soon", "2027-01-17T10:00"]) assert.ok(Number.isNaN(readDate("devjamMidFrom", bad)), bad);
  assert.ok(Number.isNaN(readDate("closesAt", "2027-01-14")));
});

test("something of one day may end on the day it starts, but not before", () => {
  const s = DEFAULT_SCHEDULE;
  assert.equal(s.turingMidFrom, s.turingMidTo);
  assert.deepEqual(validateSchedule({ ...s }), { schedule: s });
  assert.deepEqual(validateSchedule({ ...s, devjamFinalsTo: s.devjamFinalsFrom - 86_400_000 }), { bad: ["devjamFinalsTo"] });
  assert.deepEqual(validateSchedule({ ...s, turingAbstractCloses: s.turingAbstractOpens }), { bad: ["turingAbstractCloses"] });
});

test("DevJam's Round 2 has times", () => {
  assert.equal(DEFAULT_SCHEDULE.devjamRound2Starts, at("2027-01-22T11:00:00+05:30"));
  assert.equal(DEFAULT_SCHEDULE.devjamRound2Ends, at("2027-01-25T23:00:00+05:30"));
  assert.ok(!isDay("devjamRound2Starts") && !isDay("devjamRound2Ends"));
  assert.deepEqual(validateSchedule({ ...DEFAULT_SCHEDULE, devjamRound2Ends: DEFAULT_SCHEDULE.devjamRound2Starts }), { bad: ["devjamRound2Ends"] });
});
