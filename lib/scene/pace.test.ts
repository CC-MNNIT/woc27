import assert from "node:assert/strict";
import { test } from "node:test";
import { pixelRatio, RefreshMeter, refreshesPerFrame, SafetyStep } from "./pace.ts";

test("sharpness is 1.5, or what the screen has if that is less", () => {
  assert.equal(pixelRatio(3, false), 1.5);
  assert.equal(pixelRatio(1, false), 1);
  assert.equal(pixelRatio(2, true), 1.125);
});

test("120 and 144 Hz screens draw every second refresh", () => {
  const every = [60, 75, 90, 120, 144, 165, 240].map((hz) => refreshesPerFrame(1000 / hz));
  assert.deepEqual(every, [1, 1, 1, 2, 2, 2, 4]);
});

test("the refresh meter ignores late frames", () => {
  const meter = new RefreshMeter();
  for (let i = 0; i < 30; i++) meter.add(i % 2 ? 1000 / 120 : 30);
  assert.equal(meter.every, 2);
});

/** Runs frames of a fixed length and returns what the safety step asked for. */
function run(step: SafetyStep, frameMs: number, seconds: number) {
  const asked: string[] = [];
  for (let ms = 0; ms < seconds * 1000; ms += frameMs) {
    const ask = step.add(frameMs);
    if (ask) asked.push(ask);
  }
  return asked;
}

test("smooth scenes never lose sharpness", () => {
  assert.deepEqual(run(new SafetyStep(), 1000 / 60, 60), []);
});

test("three slow seconds are not enough", () => {
  const step = new SafetyStep();
  assert.deepEqual(run(step, 40, 3), []);
  assert.deepEqual(run(step, 16, 2), []);
  assert.deepEqual(run(step, 40, 3), []);
});

test("lowers once and keeps it when that helps", () => {
  const step = new SafetyStep();
  assert.deepEqual(run(step, 40, 4.1), ["lower"]);
  assert.deepEqual(run(step, 25, 30), []);
  assert.deepEqual(run(step, 60, 30), []);
});

test("goes back to full sharpness when fewer pixels don't help", () => {
  const step = new SafetyStep();
  assert.deepEqual(run(step, 40, 30), ["lower", "restore"]);
});

test("a pause is not a slow frame", () => {
  const step = new SafetyStep();
  run(step, 40, 3.5);
  step.resume();
  assert.deepEqual(run(step, 40, 3), []);
});
