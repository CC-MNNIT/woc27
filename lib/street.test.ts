import assert from "node:assert/strict";
import { test } from "node:test";
import { planShop } from "./shop.ts";
import { addressOf, onRoad, part, PIECES, shares, turns, walkerAt } from "./street.ts";

test("he passes the lamps on the hill one after another, on his way down from the gate", () => {
  assert.equal(shares.length, turns.length);
  assert.deepEqual(shares, [...shares].sort((a, b) => b - a));
  assert.ok(shares.every((share) => share >= 0 && share < 1));
});

test("he comes down the road from the gate to its end, and gets larger", () => {
  const [gate, end] = [onRoad(0), onRoad(1)];
  assert.ok(end.y > gate.y && end.size > gate.size && end.size === 1);
  for (let i = 0; i <= 50; i++) for (const n of Object.values(onRoad(i / 50))) assert.ok(Number.isFinite(n));
  // under a lamp he is where the lamp is
  assert.ok(Math.abs(onRoad(shares[2]).x - turns[2][0]) < 0.01);
});

test("in the street he comes from the right, stands while he lights the lantern, and leaves to the left without his flame", () => {
  const plan = planShop(3);
  const at = (time: number) => walkerAt(time, plan)!;
  assert.equal(walkerAt(plan.comes.from - 1, plan), null);
  assert.ok(at(plan.comes.from + 2).x > at(plan.comes.to - 2).x);
  assert.deepEqual([at(plan.lights).x, at(plan.lights).pose], [0, 6]);
  assert.ok(at(plan.lights - 1).flame && !at(plan.leaves.from + 1).flame);
  assert.ok(at(plan.leaves.to - 1).x < 0);
  assert.equal(walkerAt(plan.leaves.to + 1, plan), null);
  for (let t = plan.comes.from + 0.1; t < plan.comes.to; t += 0.3) assert.ok(at(t).pose >= 0 && at(t).pose < 6);
});

test("the whole street is lit before we go to the window", () => {
  const { lights, near } = planShop(3);
  for (const { name, after = 0, takes = 4 } of PIECES) assert.ok(lights + after + takes <= near.from + 12, name);
});

test("a part of the way is from 0 to 1", () => {
  assert.deepEqual([part(5, { from: 10, to: 20 }), part(15, { from: 10, to: 20 }), part(25, { from: 10, to: 20 })], [0, 0.5, 1]);
});

test("a sponsor's address is short", () => {
  assert.equal(addressOf("https://www.interviewcake.com/"), "interviewcake.com");
  assert.equal(addressOf("https://ssojet.com/press/"), "ssojet.com");
});
