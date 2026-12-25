import assert from "node:assert/strict";
import { test } from "node:test";
import { type AddToCount, LIMITS, type Scope, takeGuess, visitorAddress, WINDOW_MS } from "./attempts.ts";

const start = WINDOW_MS * 1000;

function memory() {
  const counts = new Map<string, number>();
  const add: AddToCount = async (id, by) => {
    counts.set(id, (counts.get(id) ?? 0) + by);
    return counts.get(id)!;
  };
  return { counts, add };
}

const from = (address: string): Scope[] => [
  { name: "address", id: address },
  { name: "everyone", id: "" },
];

test("guesses arriving together can't pass the limit", async () => {
  const { add } = memory();
  const guesses = await Promise.all(Array.from({ length: 200 }, () => takeGuess(add, from("a"), start)));
  assert.equal(guesses.filter((guess) => guess.allowed).length, LIMITS.address);
});

test("a blocked address doesn't block other addresses", async () => {
  const { add } = memory();
  for (let i = 0; i < 500; i++) await takeGuess(add, from("a"), start);
  assert.ok((await takeGuess(add, from("b"), start)).allowed);
});

test("many addresses together hit the limit for everyone, but not a known browser", async () => {
  const { add } = memory();
  const guesses = await Promise.all(Array.from({ length: 300 }, (_, i) => takeGuess(add, from(`a${i}`), start)));
  assert.equal(guesses.filter((guess) => guess.allowed).length, LIMITS.everyone);
  assert.ok((await takeGuess(add, [{ name: "browser", id: "x" }], start)).allowed);
});

test("a block ends with its window, even if someone keeps guessing", async () => {
  const { add } = memory();
  for (let i = 0; i < 50; i++) await takeGuess(add, from("a"), start);
  assert.deepEqual(await takeGuess(add, from("a"), start + WINDOW_MS - 1), { allowed: false, minutes: 1 });
  assert.deepEqual(await takeGuess(add, from("a"), start), { allowed: false, minutes: 15 });
  assert.ok((await takeGuess(add, from("a"), start + WINDOW_MS)).allowed);
});

test("right passwords are not counted", async () => {
  const { add, counts } = memory();
  for (let i = 0; i < LIMITS.address * 3; i++) {
    const guess = await takeGuess(add, from("a"), start);
    assert.ok(guess.allowed);
    await guess.giveBack();
  }
  assert.deepEqual([...counts.values()], [0, 0]);
});

test("only the last forwarded address is believed", () => {
  assert.equal(visitorAddress("1.1.1.1, 2.2.2.2,203.0.113.9"), "203.0.113.9");
  assert.equal(visitorAddress("203.0.113.9:51234"), "203.0.113.9");
  assert.equal(visitorAddress("::ffff:203.0.113.9"), "203.0.113.9");
  for (const odd of [null, "", "nonsense", "1.1.1.1, "]) assert.equal(visitorAddress(odd), "unknown");
});

test("IPv6 addresses from one home count as one", () => {
  assert.equal(visitorAddress("2001:db8:1:22ff::1"), "2001:db8:1:2200");
  assert.equal(visitorAddress("2001:db8:1:2201:a:b:c:d"), "2001:db8:1:2200");
  assert.equal(visitorAddress("2001:db8::1"), "2001:db8:0:0");
  assert.equal(visitorAddress("::1"), "0:0:0:0");
});
