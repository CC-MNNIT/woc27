import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyDraft, emptyMember } from "./draft.ts";
import { readSaved, serverSaved, withEvent, type Saved } from "./saved.ts";

const riya = {
  name: "Riya Sharma",
  collegeEmail: "riya.20260001@mnnit.ac.in",
  personalEmail: "riya@example.com",
  phone: "9876543211",
  year: "1",
  codeforces: "",
};
const started: Saved = { ...serverSaved(), draft: { ...emptyDraft(), members: [riya] } };

test("a damaged save starts a new form", () => {
  for (const junk of [null, 5, "x", {}, { step: "nowhere", receipt: { teamId: 1 } }]) {
    assert.deepEqual(readSaved(junk), serverSaved());
  }
});

test("a saved form comes back as it was", () => {
  const saved: Saved = { ...withEvent(started, "turing"), step: "question", reachedCheck: true, opened: true };
  assert.deepEqual(readSaved(JSON.parse(JSON.stringify(saved))), saved);
});

test("coming from a room selects the event", () => {
  const fresh = withEvent(serverSaved(), "devjam");
  assert.equal(fresh.draft.event, "devjam");
  assert.equal(fresh.step, "leader");
  // With the leader's details done, it shows the event step and keeps what was typed.
  const later = withEvent({ ...started, step: "team" }, "codestart");
  assert.equal(later.step, "event");
  assert.deepEqual(later.draft.members, [riya]);
});

test("coming from the room of the same event keeps their place", () => {
  const saved: Saved = { ...withEvent(started, "turing"), step: "question" };
  assert.equal(withEvent(saved, "turing").step, "question");
});

test("after registering, another event starts a new form", () => {
  const done: Saved = { ...serverSaved(), receipt: { teamId: "CS-001", team: "Owls", event: "codestart" } };
  const next = withEvent(done, "devjam");
  assert.equal(next.receipt, null);
  assert.deepEqual(next.draft.members, [emptyMember(), emptyMember()]);
  assert.equal(withEvent(done, "codestart").receipt, null);
});
