import assert from "node:assert/strict";
import { test } from "node:test";
import { problems } from "../content/problems.ts";
import { openAt, psLabel, splitLinks, swipe } from "./ps.ts";

test("numbers have at least two digits", () => {
  assert.deepEqual([1, 12, 103].map(psLabel), ["PS 01", "PS 12", "PS 103"]);
});

test("every problem has its own whole number, in order", () => {
  const numbers = problems.map((p) => p.number);
  assert.ok(numbers.every((n) => Number.isInteger(n) && n > 0));
  assert.deepEqual(numbers, [...new Set(numbers)].sort((a, b) => a - b));
});

test("opens a problem with its neighbours, even when numbers are skipped", () => {
  const list = [{ number: 1 }, { number: 2 }, { number: 5 }];
  assert.deepEqual(openAt(list, "2"), { problem: list[1], previous: list[0], next: list[2] });
  assert.deepEqual(openAt(list, "1"), { problem: list[0], previous: undefined, next: list[1] });
  assert.deepEqual(openAt(list, "5"), { problem: list[2], previous: list[1], next: undefined });
  assert.deepEqual(openAt([list[0]], "1"), { problem: list[0], previous: undefined, next: undefined });
});

test("other addresses open nothing", () => {
  for (const address of ["0", "3", "02", "2.0", "-1", "two", ""]) assert.equal(openAt([{ number: 2 }], address), null);
});

test("only a quick sideways stroke turns the page", () => {
  assert.equal(swipe(-120, 10, 200), "next");
  assert.equal(swipe(120, -30, 200), "previous");
  assert.equal(swipe(-120, 90, 200), null);
  assert.equal(swipe(-30, 0, 100), null);
  assert.equal(swipe(-200, 5, 1500), null);
});

test("web addresses are found, without the full stop after them", () => {
  assert.deepEqual(splitLinks("See https://example.com/a?b=1. Then stop."), [
    { text: "See ", link: false },
    { text: "https://example.com/a?b=1", link: true },
    { text: ". Then stop.", link: false },
  ]);
  assert.deepEqual(splitLinks("No links."), [{ text: "No links.", link: false }]);
});
