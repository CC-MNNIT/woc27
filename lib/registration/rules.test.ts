import assert from "node:assert/strict";
import { test } from "node:test";
import { registerSection } from "../../content/registration.ts";
import type { EventId } from "../../content/types.ts";
import { emptyDraft, type Draft, type MemberDraft } from "./draft.ts";
import { check, fill, nameKey, readPhone, readPsNumber, sameEntry, stepOf, stepsFor, teamId, type Entry } from "./rules.ts";

const text = registerSection.errors;

const member = (n: number, more: Partial<MemberDraft> = {}): MemberDraft => ({
  name: `Student ${n}`,
  collegeEmail: `student${n}.2026000${n}@mnnit.ac.in`,
  personalEmail: `student${n}@example.com`,
  phone: `987654321${n}`,
  year: "1",
  codeforces: `student_${n}`,
  ...more,
});

const draft = (event: EventId, size: number, more: Partial<Draft> = {}): Draft => ({
  event,
  name: "Night Owls",
  psNumber: event === "turing" ? "2" : "",
  members: Array.from({ length: size }, (_, i) => member(i + 1)),
  ...more,
});

/** A correct CodeStart draft with one thing changed about its leader. */
const leader = (more: Partial<MemberDraft>) => draft("codestart", 1, { members: [member(1, more)] });

const errorsOf = (value: Draft) => {
  const result = check(value, [1, 2, 3]);
  return "errors" in result ? result.errors : {};
};

const entryOf = (value: Draft): Entry => {
  const result = check(value, [1, 2, 3]);
  assert.ok("entry" in result, JSON.stringify(result));
  return result.entry;
};

test("a correct entry is stored in one tidy form", () => {
  const typed = member(1, {
    name: "  Riya   Sharma ",
    collegeEmail: " Riya.20260001@MNNIT.ac.in ",
    personalEmail: "Riya@Example.com",
    phone: "+91 98765-43211",
    codeforces: " riya_s ",
  });
  assert.deepEqual(entryOf(draft("codestart", 1, { name: " Night   OWLS ", members: [typed] })), {
    event: "codestart",
    name: "Night OWLS",
    nameKey: "night owls",
    members: [
      {
        name: "Riya Sharma",
        collegeEmail: "riya.20260001@mnnit.ac.in",
        personalEmail: "riya@example.com",
        phone: "9876543211",
        year: 1,
        codeforces: "riya_s",
      },
    ],
  });
});

test("answers to another event's question are not stored", () => {
  const devjam = entryOf(draft("devjam", 2, { psNumber: "2" }));
  assert.ok(!("psNumber" in devjam));
  assert.ok(!("codeforces" in devjam.members[0]));
  assert.equal(entryOf(draft("turing", 2)).psNumber, 2);
});

test("every field is required", () => {
  const empty = errorsOf({ ...emptyDraft(), event: "codestart" });
  assert.deepEqual(empty, {
    "members.0.name": text.name,
    "members.0.collegeEmail": text.collegeEmail,
    "members.0.personalEmail": text.personalEmail,
    "members.0.phone": text.phone,
    "members.0.year": text.year,
    "members.0.codeforces": text.codeforces,
    name: text.teamName,
  });
  assert.equal(errorsOf(emptyDraft()).event, text.event);
  assert.equal(errorsOf(draft("turing", 2, { psNumber: " " })).psNumber, text.psNumber);
  assert.equal(errorsOf(leader({ name: " \u200b " }))["members.0.name"], text.name);
});

test("college email must end with exactly @mnnit.ac.in", () => {
  for (const good of ["riya.20260000@mnnit.ac.in", "RIYA@MNNIT.AC.IN", "riya@mnnit.ac.in"]) {
    assert.deepEqual(errorsOf(leader({ collegeEmail: good })), {}, good);
  }
  for (const bad of [
    "riya@gmail.com",
    "riya@cse.mnnit.ac.in",
    "riya@mnnit.ac.in.example.com",
    "riya@notmnnit.ac.in",
    "@mnnit.ac.in",
    "a b@mnnit.ac.in",
    "x@gmail.com@mnnit.ac.in",
    "mnnit.ac.in",
  ]) {
    assert.equal(errorsOf(leader({ collegeEmail: bad }))["members.0.collegeEmail"], text.collegeEmailEnding, bad);
  }
});

test("personal email must be a real address, different from the college one", () => {
  for (const bad of ["riya", "riya@", "riya@example", "ri ya@example.com", "riya@@example.com", "riya@example..com"]) {
    assert.equal(errorsOf(leader({ personalEmail: bad }))["members.0.personalEmail"], text.personalEmailForm, bad);
  }
  const same = leader({ collegeEmail: "riya@mnnit.ac.in", personalEmail: "Riya@MNNIT.ac.in" });
  assert.equal(errorsOf(same)["members.0.personalEmail"], text.personalEmailSame);
});

test("phone numbers are stored as 10 digits", () => {
  for (const good of ["9876543210", "+919876543210", "+91 98765 43210", "09876543210", "919876543210", "98765-43210", "0091 9876543210"]) {
    assert.equal(readPhone(good), "9876543210", good);
  }
  assert.equal(readPhone("9198765432"), "9198765432");
  for (const bad of ["", "987654321", "98765432101", "5876543210", "+1 9876543210", "98765x3210", "+92 9876543210"]) {
    assert.equal(readPhone(bad), null, bad);
  }
  assert.equal(errorsOf(leader({ phone: "12345" }))["members.0.phone"], text.phoneForm);
});

test("year is 1st or 2nd", () => {
  for (const bad of ["", "0", "3", "first"]) assert.equal(errorsOf(leader({ year: bad }))["members.0.year"], text.year);
  assert.deepEqual(errorsOf(leader({ year: "2" })), {});
});

test("DevJam is for 1st years only, every member", () => {
  assert.deepEqual(errorsOf(draft("devjam", 2)), {});
  const mate = errorsOf(draft("devjam", 2, { members: [member(1), member(2, { year: "2" })] }));
  assert.deepEqual(Object.keys(mate), ["members.1.year"]);
  const lead = errorsOf(draft("devjam", 2, { members: [member(1, { year: "2" }), member(2)] }));
  assert.deepEqual(lead, { event: "DevJam is for 1st year only (BTech and MCA), and you chose 2nd year. Pick another event." });
  for (const event of ["codestart", "turing"] as const) {
    assert.deepEqual(errorsOf(draft(event, 2, { members: [member(1, { year: "2" }), member(2)] })), {});
  }
});

test("team sizes count the leader", () => {
  const sizes = { devjam: [2, 4], codestart: [1, 3], turing: [2, 4] } as const;
  for (const event of ["devjam", "codestart", "turing"] as const) {
    const [min, max] = sizes[event];
    for (let size = 1; size <= 6; size++) {
      assert.equal("members" in errorsOf(draft(event, size)), size < min || size > max, `${event} with ${size}`);
    }
  }
});

test("nobody appears twice in a team, however they type it", () => {
  const twin = (more: Partial<MemberDraft>) => errorsOf(draft("codestart", 2, { members: [member(1), member(2, more)] }));
  assert.deepEqual(twin({ collegeEmail: "STUDENT1.20260001@mnnit.ac.in" }), { "members.1.collegeEmail": text.repeatedEmail });
  assert.deepEqual(twin({ personalEmail: "Student1@example.com" }), { "members.1.personalEmail": text.repeatedEmail });
  assert.deepEqual(twin({ phone: "+91 9876543211" }), { "members.1.phone": text.repeatedPhone });
  assert.deepEqual(twin({ codeforces: "Student_1" }), { "members.1.codeforces": text.repeatedHandle });
});

test("two empty fields are missing, not repeated", () => {
  const blank = { collegeEmail: "", personalEmail: "", phone: "", codeforces: "" };
  const errors = errorsOf(draft("codestart", 2, { members: [member(1, blank), member(2, blank)] }));
  assert.equal(errors["members.1.phone"], text.phone);
  assert.equal(errors["members.1.collegeEmail"], text.collegeEmail);
});

test("team names ignore capitals, extra spaces and invisible characters", () => {
  assert.equal(nameKey("  Night   OWLS "), "night owls");
  assert.equal(nameKey("Night\u200b Owls"), "night owls");
  assert.equal(nameKey("Ｎight Owls"), "night owls");
  assert.notEqual(nameKey("NightOwls"), nameKey("Night Owls"));
  assert.equal(errorsOf(draft("codestart", 1, { name: "x".repeat(41) })).name, text.tooLong);
});

test("PS number must exist", () => {
  for (const good of ["2", "02", "PS 02", "ps2"]) assert.equal(readPsNumber(good), 2, good);
  for (const bad of ["", "two", "2.5", "-2", "2 3"]) assert.equal(readPsNumber(bad), null, bad);
  for (const bad of ["0", "4", "99", "two"]) {
    assert.equal(errorsOf(draft("turing", 2, { psNumber: bad })).psNumber, text.psNumberUnknown, bad);
  }
});

test("Codeforces handles", () => {
  for (const good of ["abc", "a.b-c_9", "x".repeat(24)]) assert.deepEqual(errorsOf(leader({ codeforces: good })), {}, good);
  for (const bad of ["ab", "x".repeat(25), "a b c", "riya!", "रिया"]) {
    assert.equal(errorsOf(leader({ codeforces: bad }))["members.0.codeforces"], text.codeforcesForm, bad);
  }
});

test("every error belongs to a step of its event", () => {
  assert.deepEqual(stepsFor("devjam"), ["leader", "event", "team", "check"]);
  const fields = { "members.0.year": "leader", event: "event", name: "team", members: "team", "members.2.phone": "team", "members.0.codeforces": "question", psNumber: "question", form: "check" };
  for (const [field, step] of Object.entries(fields)) assert.equal(stepOf(field), step, field);
});

test("team IDs count up for each event", () => {
  assert.equal(teamId("codestart", 14), "CS-014");
  assert.equal(teamId("devjam", 1), "DJ-001");
  assert.equal(teamId("turing", 1000), "TP-1000");
});

test("pressing Submit twice is told apart from a different team", () => {
  const first = entryOf(draft("turing", 2));
  assert.ok(sameEntry(first, entryOf(draft("turing", 2, { name: " Night Owls " }))));
  assert.ok(!sameEntry(first, entryOf(draft("turing", 2, { psNumber: "3" }))));
  assert.ok(!sameEntry(first, entryOf(draft("turing", 3))));
});

test("sentences are filled in", () => {
  assert.equal(fill(text.memberTaken, { name: "Riya", event: "CodeStart" }), "Riya is already in a CodeStart team.");
  assert.equal(fill("{unknown}", {}), "{unknown}");
});
