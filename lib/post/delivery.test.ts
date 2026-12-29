import assert from "node:assert/strict";
import { test } from "node:test";
import { BRING, LETTER, OPENED, POSES, along, beat, onPress } from "./delivery.ts";

test("the first letter of a visit is brought by the owl, and can be read at most 0.8 seconds after the click", () => {
  assert.equal(onPress({ first: true, flight: null }), "bring");
  assert.ok(BRING.grab < BRING.drop && BRING.drop < BRING.read && BRING.read < BRING.gone);
  assert.ok(BRING.read <= 800);
});

test("every later letter can be read about 0.2 seconds after the click, and the owl is already on its way out", () => {
  assert.equal(onPress({ first: false, flight: null }), "leave");
  assert.ok(LETTER <= 220);
  assert.ok(OPENED < LETTER); // the paper is open before the words are
});

test("a click while the owl still carries a letter ends that flight, and no other owl takes off", () => {
  assert.equal(onPress({ first: false, flight: "bringing" }), "vanish");
});

test("a click while the owl flies out lets it go on, so fast clicks never send a second owl", () => {
  assert.equal(onPress({ first: false, flight: "leaving" }), "keep");
});

test("a path starts and ends where it should, and has no corners", () => {
  const stops = [[0, 0], [100, 40], [300, 20], [420, -200]] as [number, number][];
  assert.deepEqual(along(stops, 0), [0, 0]);
  assert.deepEqual(along(stops, 1), [420, -200]);
  assert.deepEqual(along(stops, 1 / 3).map(Math.round), [100, 40]);
  let before = 0;
  for (let k = 1; k < 200; k++) {
    const [a, b] = [along(stops, (k - 1) / 200), along(stops, k / 200)];
    const turn = Math.atan2(b[1] - a[1], b[0] - a[0]);
    if (k > 1) assert.ok(Math.abs(turn - before) < 0.2, `a corner at ${k / 200}`);
    before = turn;
  }
});

test("the wings beat in the painted order, and every pose exists", () => {
  const poses = beat(700, 70);
  assert.deepEqual(poses.slice(0, 9).map(({ pose }) => pose), [0, 1, 2, 3, 4, 5, 6, 7, 0]);
  assert.equal(poses.at(-1)!.at, 1);
  assert.ok(beat(1000, 60, 5).every(({ pose, at }) => pose >= 0 && pose < POSES && at >= 0 && at <= 1));
  assert.equal(beat(1000, 60, 5)[0].pose, 5);
});
