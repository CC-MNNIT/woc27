import assert from "node:assert/strict";
import { test } from "node:test";
import { assignMentors, type MentorForAssign, type TeamForAssign } from "./assign.ts";

const mentors: MentorForAssign[] = [
  { id: "a", events: ["devjam"], stacks: ["web"] },
  { id: "b", events: ["devjam"], stacks: ["ai"] },
  { id: "c", events: ["devjam", "turing"], stacks: ["web", "ai"] },
  { id: "d", events: ["turing"], stacks: [] },
];
const team = (teamId: string, event: TeamForAssign["event"], tags: TeamForAssign["tags"] = [], mentorId?: string) => ({
  teamId,
  event,
  tags,
  ...(mentorId ? { mentorId } : {}),
});

test("teams go round robin to mentors who share their stack", () => {
  const given = assignMentors([team("1", "devjam", ["web"]), team("2", "devjam", ["web"]), team("3", "devjam", ["web"])], mentors);
  assert.deepEqual([...given.values()], ["a", "c", "a"]);
});

test("only mentors of the team's event; any of them when nobody shares the stack", () => {
  const given = assignMentors([team("1", "turing"), team("2", "turing"), team("3", "devjam", ["game"])], mentors);
  assert.deepEqual(Object.fromEntries(given), { 1: "c", 2: "d", 3: "a" });
});

test("hand-picked mentors stay, and count towards the load", () => {
  const given = assignMentors([team("1", "devjam", ["ai"], "b"), team("2", "devjam", ["ai"])], mentors);
  assert.deepEqual(Object.fromEntries(given), { 2: "c" });
});

test("a team whose mentor was removed gets a new one; no mentor for the event means none", () => {
  const given = assignMentors([team("1", "turing", [], "gone")], mentors);
  assert.deepEqual(Object.fromEntries(given), { 1: "c" });
  assert.equal(assignMentors([team("1", "turing")], mentors.slice(0, 2)).size, 0);
});
