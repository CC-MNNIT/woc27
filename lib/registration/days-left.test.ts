import assert from "node:assert/strict";
import { test } from "node:test";
import { daysLeft } from "./days-left.ts";

test("writes the days that are left in words", () => {
  assert.equal(daysLeft(13), "Opens in thirteen days");
  assert.equal(daysLeft(5), "Opens in five days");
  assert.equal(daysLeft(2), "Opens in two days");
  assert.equal(daysLeft(1), "Opens tomorrow");
  assert.equal(daysLeft(0), "Opens today");
  assert.equal(daysLeft(20), "Opens in twenty days");
  assert.equal(daysLeft(21), "Opens in 21 days");
});
