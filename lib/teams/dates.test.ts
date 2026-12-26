import assert from "node:assert/strict";
import { test } from "node:test";
import { CLOSES_AT } from "../registration/dates.ts";
import {
  abstractSubmissionStart,
  canEditTeam,
  canSubmitAbstract,
  formatIndiaDateTime,
  teamEditDeadline,
  teamPhase,
} from "./dates.ts";

test("reads team edit deadline from env with fallback to CLOSES_AT", () => {
  assert.equal(teamEditDeadline({}), CLOSES_AT);
  assert.equal(teamEditDeadline({ TEAM_EDIT_DEADLINE: "not-a-date" }), CLOSES_AT);
  const custom = "2027-01-15T18:00:00+05:30";
  assert.equal(teamEditDeadline({ TEAM_EDIT_DEADLINE: custom }), Date.parse(custom));
  assert.equal(teamPhase(Date.parse("2027-01-06T23:59:59+05:30"), { TEAM_EDIT_DEADLINE: custom }), "before");
  assert.equal(canEditTeam(Date.parse("2027-01-06T23:59:59+05:30"), { TEAM_EDIT_DEADLINE: custom }), false);
  assert.equal(teamPhase(Date.parse("2027-01-07T00:00:00+05:30"), { TEAM_EDIT_DEADLINE: custom }), "open");
  assert.equal(canEditTeam(Date.parse("2027-01-15T17:59:59+05:30"), { TEAM_EDIT_DEADLINE: custom }), true);
  assert.equal(teamPhase(Date.parse("2027-01-15T18:00:00+05:30"), { TEAM_EDIT_DEADLINE: custom }), "closed");
  assert.equal(canEditTeam(Date.parse("2027-01-15T18:00:00+05:30"), { TEAM_EDIT_DEADLINE: custom }), false);
});

test("reads abstract submission start from env", () => {
  assert.equal(abstractSubmissionStart({}), null);
  assert.equal(canSubmitAbstract(Date.now(), {}), false);
  const start = "2027-01-14T09:00:00+05:30";
  assert.equal(abstractSubmissionStart({ ABSTRACT_SUBMISSION_START: start }), Date.parse(start));
  assert.equal(canSubmitAbstract(Date.parse("2027-01-14T08:59:59+05:30"), { ABSTRACT_SUBMISSION_START: start }), false);
  assert.equal(canSubmitAbstract(Date.parse("2027-01-14T09:00:00+05:30"), { ABSTRACT_SUBMISSION_START: start }), true);
});

test("formats timestamps in India time", () => {
  assert.equal(formatIndiaDateTime(Date.parse("2027-01-13T17:00:00+05:30")), "13 Jan 2027, 5:00 PM");
  assert.equal(formatIndiaDateTime(Date.parse("2027-01-14T03:30:00Z")), "14 Jan 2027, 9:00 AM");
});
