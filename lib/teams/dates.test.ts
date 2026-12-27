import assert from "node:assert/strict";
import { test } from "node:test";
import {
  abstractPhase,
  DEFAULT_SCHEDULE,
  finalPhase,
  finalWindow,
  formatIndiaDateTime,
  fromIndiaInput,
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
  assert.equal(abstractPhase(at("2027-01-14T10:59:59+05:30"), s), "before");
  assert.equal(abstractPhase(at("2027-01-14T11:00:00+05:30"), s), "open");
  assert.equal(abstractPhase(at("2027-01-15T23:59:00+05:30"), s), "closed");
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
