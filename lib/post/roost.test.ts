import assert from "node:assert/strict";
import { test } from "node:test";
import { ASLEEP, HEADS, nextMove, type Sitter } from "./roost.ts";

const owls = (): Sitter[] => [
  { id: "eared", sits: 1 },
  { id: "sleeper", sits: ASLEEP, sleepy: true },
  { id: "snowy", sits: 0 },
  { id: "little", sits: 4 },
  { id: "hopper", sits: 0, hops: true },
  { id: "eyes", sits: 0, lurks: true },
];

/** Always the same luck. */
function luck(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

function minutes(n: number, seed: number) {
  const random = luck(seed);
  const roost = owls();
  const moves = [];
  let last: string | undefined;
  for (let t = 0; t < n * 60_000; ) {
    const move = nextMove(roost, last, random)!;
    t += move.wait;
    const owl = roost.find(({ id }) => id === move.id)!;
    moves.push({ ...move, t, before: owl.sits, sleepy: owl.sleepy });
    owl.sits = move.rest;
    t += move.takes;
    last = move.id;
  }
  return moves;
}

test("one owl moves at a time: the next begins only after the one before has finished, and it is another owl", () => {
  const moves = minutes(20, 7);
  for (let k = 1; k < moves.length; k++) {
    assert.ok(moves[k].t >= moves[k - 1].t + moves[k - 1].takes);
    assert.notEqual(moves[k].id, moves[k - 1].id);
  }
});

test("the pauses are irregular, and never long enough for the room to look like a photo", () => {
  const waits = minutes(20, 11).map(({ wait }) => wait);
  assert.ok(Math.min(...waits) >= 250 && Math.max(...waits) <= 2600);
  assert.ok(new Set(waits.map((wait) => Math.round(wait / 100))).size > 12);
});

test("every owl gets its turn, and each kind of move is seen within three minutes", () => {
  for (const seed of [3, 19, 2027]) {
    const moves = minutes(3, seed);
    assert.deepEqual([...new Set(moves.map(({ id }) => id))].sort(), owls().map(({ id }) => id).sort());
    assert.deepEqual([...new Set(moves.map(({ what }) => what))].sort(), ["blink", "hop", "lurk", "ruffle", "tilt", "turn"]);
  }
});

test("only the owl in the hole hops, and only the eyes in the dark lurk", () => {
  for (const { id, what } of minutes(20, 5)) {
    if (what === "hop") assert.equal(id, "hopper");
    assert.equal(what === "lurk", id === "eyes");
  }
});

test("a head goes through painted poses only, ends where it then rests, and turns by way of the poses between", () => {
  for (const { what, before, rest, poses } of minutes(20, 23)) {
    assert.ok(poses.every(({ pose, at }) => pose >= 0 && pose < HEADS && at >= 0 && at <= 1));
    if (poses.length) assert.equal(poses.at(-1)!.pose, rest);
    if (what === "blink") assert.equal(rest, before);
    if (what === "turn" && before !== ASLEEP && Math.abs(rest - before) > 1) assert.ok(poses.length > 2, `${before} to ${rest} in one jump`);
  }
});

test("the sleeper wakes up now and then, and is asleep most of the time", () => {
  const moves = minutes(60, 41).filter(({ sleepy }) => sleepy);
  const asleep = moves.reduce((sum, { rest, t }, k) => sum + (rest === ASLEEP ? (moves[k + 1]?.t ?? t) - t : 0), 0);
  assert.ok(moves.some(({ rest }) => rest !== ASLEEP));
  assert.ok(asleep / (60 * 60_000) > 0.5, `asleep ${Math.round(asleep / 36_000)}% of the time`);
});

test("nobody moves in an empty roost", () => {
  assert.equal(nextMove([], undefined, Math.random), null);
});
