import assert from "node:assert/strict";
import { test } from "node:test";
import { CLOSES_AT, OPENS_AT, phaseAt, pretendTime, untilNextPhase } from "./dates.ts";

const at = (time: string) => phaseAt(Date.parse(time));

test("opens as 7 January starts in India", () => {
  assert.equal(at("2027-01-06T23:59:59.999+05:30"), "before");
  assert.equal(at("2027-01-07T00:00:00+05:30"), "open");
  assert.equal(at("2027-01-06T18:29:59Z"), "before");
  assert.equal(at("2027-01-06T18:30:00Z"), "open");
});

test("closes on 13 January at 5 PM in India", () => {
  assert.equal(at("2027-01-13T16:59:59.999+05:30"), "open");
  assert.equal(at("2027-01-13T17:00:00+05:30"), "closed");
  assert.equal(at("2027-01-13T11:30:00Z"), "closed");
});

test("knows how long until the next change", () => {
  assert.equal(untilNextPhase(OPENS_AT - 5), 5);
  assert.equal(untilNextPhase(OPENS_AT), CLOSES_AT - OPENS_AT);
  assert.equal(untilNextPhase(CLOSES_AT), null);
});

test("the pretend time is ignored in production", () => {
  const REGISTRATION_NOW = "2027-01-08T10:00:00+05:30";
  assert.equal(pretendTime({ NODE_ENV: "development", REGISTRATION_NOW }), Date.parse(REGISTRATION_NOW));
  assert.equal(pretendTime({ NODE_ENV: "production", REGISTRATION_NOW }), null);
  assert.equal(pretendTime({ NODE_ENV: "development" }), null);
  assert.equal(pretendTime({ NODE_ENV: "development", REGISTRATION_NOW: "tomorrow" }), null);
});
