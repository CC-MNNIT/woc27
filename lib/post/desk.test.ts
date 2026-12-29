import assert from "node:assert/strict";
import { test } from "node:test";
import { faqs, faqSection } from "../../content/faq.ts";
import { lying, nextTab, press, SHELVES } from "./desk.ts";

const first = "a";

test("a writing desk holds one letter, and the first one lies there before anything is pressed", () => {
  assert.deepEqual(lying(undefined, { desk: true, first }), ["a"]);
  assert.deepEqual(press(undefined, "b", { desk: true, first }), ["b"]);
  assert.deepEqual(press(["b"], "c", { desk: true, first }), ["c"]);
});

test("without a desk every letter opens under its question, and nothing is open at first", () => {
  assert.deepEqual(lying(undefined, { desk: false, first }), []);
  assert.deepEqual(press(undefined, "b", { desk: false, first }), ["b"]);
  assert.deepEqual(press(["b"], "a", { desk: false, first }), ["b", "a"]);
});

test("pressing an open letter shuts it on a phone, but leaves it on the desk, which is never empty", () => {
  assert.deepEqual(press(["b", "a"], "b", { desk: false, first }), ["a"]);
  assert.deepEqual(press(undefined, "a", { desk: true, first }), ["a"]);
  assert.deepEqual(press(["b"], "b", { desk: true, first }), ["b"]);
  assert.deepEqual(lying([], { desk: true, first }), ["a"]);
});

test("a window that gets wider keeps the last letter that was opened", () => {
  assert.deepEqual(lying(["b", "c"], { desk: true, first }), ["c"]);
  assert.deepEqual(press(["b", "c"], "b", { desk: true, first }), ["b"]);
});

test("the arrow keys go round the subjects, and Home and End to the ends", () => {
  assert.equal(nextTab("ArrowRight", 0, 5), 1);
  assert.equal(nextTab("ArrowRight", 4, 5), 0);
  assert.equal(nextTab("ArrowLeft", 0, 5), 4);
  assert.equal(nextTab("Home", 3, 5), 0);
  assert.equal(nextTab("End", 1, 5), 4);
  assert.equal(nextTab("Enter", 1, 5), null);
});

test("every question has a subject, and every subject fits in the rack", () => {
  const ids = faqSection.subjects.map(({ id }) => id);
  assert.deepEqual([...new Set(faqs.map(({ subject }) => subject))].sort(), [...ids].sort());
  for (const id of ids) {
    const n = faqs.filter(({ subject }) => subject === id).length;
    assert.ok(n >= 1 && n <= SHELVES, `${id} has ${n} questions in content/faq.ts. The rack has room for ${SHELVES}.`);
  }
  assert.equal(new Set([...faqs.map(({ question }) => question), faqSection.last.question]).size, faqs.length + 1, "two questions are the same");
});
