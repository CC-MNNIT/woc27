import assert from "node:assert/strict";
import { test } from "node:test";
import { CLOSES_AT, daysUntil, OPENS_AT, phaseAt, pretendTime, untilNextDay, untilNextPhase } from "./dates.ts";

const at = (time: string) => phaseAt(Date.parse(time));

test("opens on 9 January at 11 PM in India", () => {
  assert.equal(at("2026-12-26T00:00:00+05:30"), "before");
  assert.equal(at("2027-01-09T22:59:59.999+05:30"), "before");
  assert.equal(at("2027-01-09T23:00:00+05:30"), "open");
  assert.equal(at("2027-01-09T17:30:00Z"), "open");
});

test("closes on 14 January at 11 AM in India", () => {
  assert.equal(at("2027-01-14T10:59:59.999+05:30"), "open");
  assert.equal(at("2027-01-14T11:00:00+05:30"), "closed");
  assert.equal(at("2027-01-14T05:30:00Z"), "closed");
});

test("knows how long until the next change", () => {
  assert.equal(untilNextPhase(OPENS_AT - 5), 5);
  assert.equal(untilNextPhase(OPENS_AT), CLOSES_AT - OPENS_AT);
  assert.equal(untilNextPhase(CLOSES_AT), null);
});

test("the pretend time is ignored in production", () => {
  const REGISTRATION_NOW = "2027-01-10T10:00:00+05:30";
  assert.equal(pretendTime({ NODE_ENV: "development", REGISTRATION_NOW }), Date.parse(REGISTRATION_NOW));
  assert.equal(pretendTime({ NODE_ENV: "production", REGISTRATION_NOW }), null);
  assert.equal(pretendTime({ NODE_ENV: "development" }), null);
  assert.equal(pretendTime({ NODE_ENV: "development", REGISTRATION_NOW: "tomorrow" }), null);
});

test("counts days by the date in India", () => {
  const left = (time: string) => daysUntil(Date.parse(time), OPENS_AT);
  assert.equal(left("2026-12-25T10:00:00+05:30"), 15);
  assert.equal(left("2027-01-02T00:00:00+05:30"), 7);
  assert.equal(left("2027-01-02T23:59:59.999+05:30"), 7);
  // One second later it is the next day in India, though not in London
  assert.equal(left("2027-01-02T18:30:00Z"), 6);
  assert.equal(left("2027-01-08T00:00:00+05:30"), 1);
  assert.equal(left("2027-01-08T23:59:59.999+05:30"), 1);
  assert.equal(left("2027-01-09T00:00:00+05:30"), 0);
});

test("still says today if the moment is later in the day", () => {
  const evening = Date.parse("2027-01-07T18:00:00+05:30");
  assert.equal(daysUntil(Date.parse("2027-01-07T09:00:00+05:30"), evening), 0);
  assert.equal(daysUntil(Date.parse("2027-01-06T23:00:00+05:30"), evening), 1);
});

test("knows the last day", () => {
  assert.equal(daysUntil(Date.parse("2027-01-13T23:59:59+05:30"), CLOSES_AT), 1);
  assert.equal(daysUntil(Date.parse("2027-01-14T00:00:00+05:30"), CLOSES_AT), 0);
  assert.equal(daysUntil(CLOSES_AT - 1, CLOSES_AT), 0);
});

test("knows when the date changes in India", () => {
  assert.equal(untilNextDay(Date.parse("2027-01-02T23:59:59+05:30")), 1000);
  assert.equal(untilNextDay(Date.parse("2027-01-02T00:00:00+05:30")), 24 * 60 * 60_000);
  assert.equal(untilNextDay(Date.parse("2027-01-06T18:00:00Z")), 30 * 60_000);
});
