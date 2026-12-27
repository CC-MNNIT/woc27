import assert from "node:assert/strict";
import { test } from "node:test";
import { swingStep, swingTarget } from "./portrait-swing.ts";

test("a frame leans towards the mouse, and not at all from far away", () => {
  assert.ok(swingTarget(80, 100, 150) < 0, "mouse to the right: the bottom swings right");
  assert.ok(swingTarget(-80, 100, 150) > 0);
  assert.ok(swingTarget(0, 100, 150) === 0);
  assert.ok(swingTarget(400, 0, 150) === 0);
  assert.ok(Math.abs(swingTarget(150, 1, 150)) <= 7);
});

test("the spring settles on the target, and comes back to rest", () => {
  let [angle, speed] = [0, 0];
  for (let i = 0; i < 300; i++) [angle, speed] = swingStep(angle, speed, -5, 1 / 60);
  assert.ok(Math.abs(angle + 5) < 0.01);
  for (let i = 0; i < 300; i++) [angle, speed] = swingStep(angle, speed, 0, 1 / 60);
  assert.ok(Math.abs(angle) < 0.01 && Math.abs(speed) < 0.01);
});
