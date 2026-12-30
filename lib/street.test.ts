import assert from "node:assert/strict";
import { test } from "node:test";
import { addressOf, hillFrames, shares, turns } from "./street.ts";

test("he passes the lamps on the hill one after another, on his way down from the gate", () => {
  assert.equal(shares.length, turns.length);
  assert.deepEqual(shares, [...shares].sort((a, b) => b - a));
  assert.ok(shares.every((share) => share >= 0 && share < 1));
});

test("his way down the hill covers the whole of his time", () => {
  const css = hillFrames();
  assert.match(css, /@keyframes hill-way \{ 0% /);
  assert.match(css, /100% \{ transform/);
  assert.doesNotMatch(css, /NaN|undefined/);
});

test("a sponsor's address is short", () => {
  assert.equal(addressOf("https://www.interviewcake.com/"), "interviewcake.com");
  assert.equal(addressOf("https://ssojet.com/press/"), "ssojet.com");
});
