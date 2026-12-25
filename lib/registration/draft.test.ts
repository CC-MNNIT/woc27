import assert from "node:assert/strict";
import { test } from "node:test";
import { emptyDraft, emptyMember, pickEvent, readDraft } from "./draft.ts";

test("anything can be read as a draft", () => {
  for (const junk of [undefined, null, 5, "x", [], {}, { members: "x" }, { members: [] }]) {
    assert.deepEqual(readDraft(junk), emptyDraft());
  }
});

test("only known fields with text survive", () => {
  const draft = readDraft({
    event: "chess",
    name: { $gt: "" },
    psNumber: 3,
    extra: "x",
    members: [{ name: "Riya", phone: { $ne: 1 }, admin: "yes" }, null],
  });
  assert.deepEqual(draft, { event: "", name: "", psNumber: "", members: [{ ...emptyMember(), name: "Riya" }, emptyMember()] });
});

test("huge input is cut down", () => {
  const draft = readDraft({ name: "x".repeat(1e5), members: Array(1000).fill({}) });
  assert.equal(draft.name.length, 500);
  assert.equal(draft.members.length, 10);
});

test("picking an event shows as many teammates as it needs", () => {
  const riya = { ...emptyMember(), name: "Riya" };
  assert.equal(pickEvent(emptyDraft(), "devjam").members.length, 2);
  assert.equal(pickEvent(emptyDraft(), "codestart").members.length, 1);
  // Going from DevJam to CodeStart drops the empty teammate, but never one that has been typed.
  assert.equal(pickEvent(pickEvent(emptyDraft(), "devjam"), "codestart").members.length, 1);
  const typed = { ...emptyDraft(), members: [riya, emptyMember(), riya, riya, riya] };
  assert.deepEqual(pickEvent(typed, "codestart").members, [riya, riya, riya, riya]);
});
