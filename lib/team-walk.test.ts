import assert from "node:assert/strict";
import { test } from "node:test";
import { follow } from "./scene/glide.ts";
import { FLOOR, FOOT, FALL } from "./team-wall.ts";
import { MAN, POSES, STAY, STILL, walkAt } from "./team-walk.ts";

const EDGE = 0; // the window's left edge, on the wall
const at = (time: number) => walkAt(time, EDGE);
const times = Array.from({ length: (STAY + 20) * 4 }, (_, i) => i / 4 - 10);

test("he comes in from outside the window, walks down and stops at the door", () => {
  assert.ok(at(-10).man.x + MAN.reach < EDGE);
  assert.ok(at(STILL[0]).man.x > 1000 && at(STILL[0]).man.x < 1190);
  for (let i = 1; i < times.length; i++) assert.ok(at(times[i]).man.x >= at(times[i - 1]).man.x);
});

test("on the stair a foot stands in the middle of a step at every second half stride", () => {
  const RUN = 64;
  let seen = 0;
  for (const time of times) {
    const { x, y, pose } = at(time).man;
    if (x >= FOOT || pose >= POSES.down) continue;
    // halfway through a stand, his foot is right under him
    const t = (pose + 0.5) / POSES.down;
    if (Math.abs((t % 0.5) - 0.25) > 0.04) continue;
    const step = Math.floor((x - FOOT) / RUN) * RUN + FOOT;
    assert.ok(x - step > 14 && x - step < 42, `${x - step} into the step`);
    assert.ok(Math.abs(y - (FLOOR - (FOOT - step) * FALL)) < 5, `${y} on the step at ${step}`);
    seen++;
  }
  assert.ok(seen > 20);
});

test("on the floor his feet stay on the floor", () => {
  for (const time of times) {
    const { x, y } = at(time).man;
    if (x > FOOT + 30) assert.equal(y, FLOOR);
  }
});

test("while the wall is lit nothing moves and nothing is dark", () => {
  const [from, to] = STILL;
  assert.deepEqual(at(from), at((from + to) / 2));
  assert.deepEqual(at(from), at(to));
  assert.equal(at(from).dark.opacity, 0);
  assert.equal(at(from).view, 0);
  assert.equal(at(from).door, 0);
});

test("the door opens after the view has come to it, and all is done before the page moves on", () => {
  assert.ok(at(STILL[1] + 10).door === 0);
  const end = at(STAY);
  assert.equal(end.door, 1);
  assert.equal(end.view, 1);
  assert.equal(end.lamp, 1);
  assert.ok(end.windows.every((lit) => lit === 1));
});

test("nothing leaps: one notch of a mouse wheel is 12 hundredths of the window", () => {
  for (const time of times) {
    const [a, b] = [at(time), at(time + 1)];
    assert.ok(b.man.x - a.man.x < 20);
    assert.ok(b.dark.x - a.dark.x < 60);
    assert.ok(b.view - a.view < 0.05);
    assert.ok(b.door - a.door < 0.06);
  }
});

test("the scene glides after the page at the same pace on every screen", () => {
  const run = (fps: number) => {
    let shown = 0;
    for (let i = 0; i < fps / 5; i++) shown = follow(shown, 10, 1 / fps);
    return shown;
  };
  assert.ok(Math.abs(run(60) - run(120)) < 0.01);
  assert.ok(run(60) > 7 && run(60) < 10);
  assert.equal(follow(9.999, 10, 1 / 60), 10); // and then it rests
  assert.equal(follow(0, 300, 1 / 60), 300); // someone who comes by a link doesn't watch it all
});
