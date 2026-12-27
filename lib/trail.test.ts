import assert from "node:assert/strict";
import { test } from "node:test";
import { under } from "./trail.ts";

test("the contents lie on the page they were opened from", () => {
  assert.equal(under("/", "/ps", null), "/");
  assert.equal(under("/dashboard", "/ps", null), "/dashboard");
});

test("a problem chosen from the contents lies on the contents", () => {
  assert.equal(under("/ps", "/ps/3", "/"), "/ps");
});

test("Previous and Next take the place of the problem before, so one step back is still the contents", () => {
  assert.equal(under("/ps/3", "/ps/4", "/ps"), "/ps");
});

test("closing a problem that was opened by its own link leaves nothing of ours to go back to", () => {
  assert.equal(under("/ps/3", "/ps", null), null);
});
