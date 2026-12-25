import assert from "node:assert/strict";
import { test } from "node:test";
import { matches } from "./search.ts";

const team = {
  teamId: "CS-014",
  name: "Night  Owls",
  members: [
    { name: "Asha Verma", collegeEmail: "asha.20260001@mnnit.ac.in", personalEmail: "asha@example.com", phone: "9876543210", year: 1 },
    { name: "रवि Nair", collegeEmail: "ravi.20250002@mnnit.ac.in", personalEmail: "rn@example.org", phone: "9123456789", year: 2 },
  ],
};

test("finds by every field, ignoring capitals and extra spaces", () => {
  for (const query of ["cs-014", "night owls", " NIGHT   owls ", "asha v", "रवि", "20250002@", "RN@example.org", "98765", ""]) {
    assert.ok(matches(team, query), query);
  }
});

test("finds a phone number however it is typed", () => {
  for (const query of ["+91 98765 43210", "09876543210", "98765-43210", "919123456789", "43210"]) {
    assert.ok(matches(team, query), query);
  }
});

test("doesn't match everything", () => {
  for (const query of ["devjam", "9999999999", "+", "-9-9-9-9", "asha nair", "verma 98"]) {
    assert.ok(!matches(team, query), query);
  }
});
