import assert from "node:assert/strict";
import { test } from "node:test";
import { follow, turn } from "./scene/glide.ts";
import { SHEET } from "./climb.ts";
import { FLOOR, FOOT, FALL } from "./team-wall.ts";
import { doorAt, MAN, OVER, POSES, STAY, STILL, walkAt } from "./team-walk.ts";

const EDGE = 0; // the window's left edge, on the wall
const at = (time: number) => walkAt(time, EDGE);
const times = Array.from({ length: (STAY + 20) * 4 }, (_, i) => i / 4 - 10);

test("he comes in from outside the window, walks down and stops at the door", () => {
  assert.ok(at(-10).man.x + MAN.reach < EDGE);
  assert.ok(at(STILL[0]).man.x > 1000 && at(STILL[0]).man.x < 1190);
  for (let i = 1; i < times.length; i++) if (times[i] < 170) assert.ok(at(times[i]).man.x >= at(times[i - 1]).man.x);
});

test("on the stair a foot stands in the middle of a step at every second half stride", () => {
  const RUN = 64;
  let seen = 0;
  for (const time of times) {
    const { x, y, pose } = at(time).man;
    if (x >= FOOT || pose >= POSES.down || time > STILL[1]) continue;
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
    if (x > FOOT + 30 && time < 170) assert.equal(y, FLOOR);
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
  const end = at(STAY - OVER);
  assert.equal(end.door, 1);
  assert.equal(end.view, 1);
  assert.equal(end.lamp, 1);
  assert.ok(end.windows.every((lit) => lit === 1));
});

test("he pushes the door himself: it doesn't move before he does", () => {
  for (const time of times) {
    const { man, door } = at(time);
    if (door > 0) assert.ok(man.climber && man.x > 1330, `the door is ${door} open at ${time}`);
  }
});

test("then he goes out: he gets smaller and higher along the street, lights its lamp, and the windows follow", () => {
  const out = times.filter((time) => at(time).man.size < 1);
  assert.ok(at(out[0]).door > 0.5, "the door is open wide enough");
  for (let i = 1; i < out.length; i++) {
    assert.ok(at(out[i]).man.size <= at(out[i - 1]).man.size);
    assert.ok(at(out[i]).man.y <= at(out[i - 1]).man.y);
  }
  const caught = times.find((time) => at(time).lamp > 0)!;
  assert.ok(at(caught).man.size < 0.8 && at(caught).man.size > 0.4);
  assert.ok(times.every((time) => at(time).windows[0] === 0 || at(time).lamp === 1));
});

test("we follow him into the night, and the street of the sponsors comes out of it while the page stands still under it", () => {
  assert.equal(at(180).night, 0);
  assert.equal(at(STAY - OVER).night, 1);
  assert.equal(at(STAY - OVER).gone, 0);
  assert.equal(at(STAY).gone, 1);
  assert.ok(at(STAY).zoom > 1.8);
  assert.equal(at(STILL[1]).zoom, 1);
});

test("on a phone he comes down the last steps, opens the door, and is out in the street when it leaves the window", () => {
  const seen = Array.from({ length: 401 }, (_, i) => doorAt(i / 4));
  assert.ok(seen[0].man.x < FOOT && seen[0].man.pose < POSES.down);
  assert.equal(seen[0].door, 0);
  assert.equal(seen[0].gleam, 1);
  const last = seen[400];
  assert.ok(last.man.size < 0.5 && last.door === 1 && last.lamp === 1 && last.windows.every((lit) => lit === 1));
  assert.ok(seen.every(({ door, man }) => door === 0 || man.climber));
  for (let i = 1; i < seen.length; i++) {
    const [a, b] = [seen[i - 1].man, seen[i].man];
    assert.ok(Math.hypot(b.x - a.x, b.y - a.y) < 5, `a leap at ${i / 4}`);
  }
});

test("on the way back he turns around: up the stair, back from the door, and in from the street with his face to us", () => {
  const up = POSES.down + POSES.land + POSES.walk;
  const towards = SHEET.up + SHEET.raise + SHEET.push + SHEET.away + SHEET.down;
  for (const time of times) {
    const [on, back] = [at(time).man, walkAt(time, EDGE, true).man];
    assert.deepEqual([back.x, back.y, back.size], [on.x, on.y, on.size]);
    if (on.climber && on.size < 1) assert.ok(back.pose >= towards && back.pose < towards + SHEET.towards);
    else if (on.climber) assert.deepEqual(back, on); // he pulls the door shut with the same hand
    else assert.equal(back.side, -1);
    if (!on.climber && on.pose < POSES.down) assert.ok(back.pose >= up && back.pose < up + POSES.up);
    assert.equal(on.side, 1);
  }
  assert.equal(doorAt(20, true).man.side, -1);
});

test("he turns quickly, but not in one frame", () => {
  let way = 1;
  way = turn(way, -1, 1 / 60);
  assert.ok(way < 1 && way > 0);
  for (let i = 0; i < 20; i++) way = turn(way, -1, 1 / 60);
  assert.equal(way, -1);
});

test("nothing leaps: one notch of a mouse wheel is 12 hundredths of the window", () => {
  for (const time of times) {
    const [a, b] = [at(time), at(time + 1)];
    assert.ok(b.man.x - a.man.x < 20);
    assert.ok(b.dark.x - a.dark.x < 60);
    assert.ok(b.view - a.view < 0.05);
    assert.ok(b.door - a.door < 0.07);
    assert.ok(b.zoom / a.zoom < 1.05);
    assert.ok(b.night - a.night < 0.12 && b.gone - a.gone < 0.13);
    assert.ok(a.man.size - b.man.size < 0.03);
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
