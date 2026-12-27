import assert from "node:assert/strict";
import { test } from "node:test";
import { CLIMB, climberAt, lampAt, LAMPS, SHEET } from "./climb.ts";

const all = (stair: "stairwell" | "spiral") => Array.from({ length: CLIMB * 4 + 1 }, (_, i) => ({ at: i / 4, ...climberAt(stair, i / 4) }));

for (const stair of ["stairwell", "spiral"] as const) {
  test(`${stair}: he always goes up, and never runs`, () => {
    const seen = all(stair);
    for (let i = 1; i < seen.length; i++) {
      const [a, b] = [seen[i - 1], seen[i]];
      assert.ok(b.y <= a.y + 0.6, `down at ${b.at}`);
      const pace = Math.hypot(b.x - a.x, b.y - a.y) * 4;
      assert.ok(pace < 17, `${pace} units for a hundredth of the window at ${b.at}`);
    }
  });

  test(`${stair}: his flame is at the lamp when it catches`, () => {
    const { at, flame } = LAMPS[stair];
    const man = climberAt(stair, at * CLIMB);
    const tip = [man.x + man.side * (215 - 120) * man.size, man.y + man.low - (338 - 60) * man.size];
    assert.ok(Math.hypot(tip[0] - flame[0], tip[1] - flame[1]) < 50, `${tip} is far from ${flame}`);
    assert.equal(man.pose, SHEET.up + SHEET.raise - 1);
  });

  test(`${stair}: every pose is one of his pictures`, () => {
    const count = SHEET.up + SHEET.raise + SHEET.push + SHEET.away + SHEET.down + SHEET.towards;
    for (const { pose } of all(stair)) assert.ok(Number.isInteger(pose) && pose >= 0 && pose < count, String(pose));
  });
}

test("on the stairwell he looks where he goes, to the right", () => {
  assert.ok(all("stairwell").every(({ side, pose }) => side === 1 && pose < SHEET.up + SHEET.raise));
});

test("on the spiral he turns: first to the left, then his back, then to the right behind the column", () => {
  const seen = all("spiral").map(({ side, pose }) => (pose >= SHEET.up + SHEET.raise + SHEET.push ? "back" : side < 0 ? "left" : "right"));
  assert.deepEqual(seen.filter((v, i) => v !== seen[i - 1]), ["left", "back", "right"]);
});

test("the steps in front hide his feet only while he comes towards us", () => {
  assert.ok(climberAt("spiral", 0.3 * CLIMB).hidden > 20);
  assert.equal(climberAt("spiral", 0.45 * CLIMB).hidden, 0);
  assert.ok(all("stairwell").every(({ hidden }) => hidden === 0));
});

test("on the way back he turns around and goes down facing the way he goes", () => {
  const down = SHEET.up + SHEET.raise + SHEET.push + SHEET.away;
  for (const stair of ["stairwell", "spiral"] as const)
    for (let at = 0; at <= CLIMB; at += 0.5) {
      const [up, back] = [climberAt(stair, at), climberAt(stair, at, true)];
      assert.deepEqual([back.x, back.y, back.size], [up.x, up.y, up.size]);
      if (up.pose >= SHEET.up && up.pose < SHEET.up + SHEET.raise) assert.deepEqual(back, up); // he still has to reach the lamp
      else {
        assert.ok(back.pose >= down && back.pose < down + SHEET.down + SHEET.towards, `pose ${back.pose} at ${at}`);
        if (back.pose < down + SHEET.down) assert.equal(back.side, -up.side);
      }
    }
});

test("his poses run forwards while he goes back", () => {
  const start = SHEET.up + SHEET.raise + SHEET.push + SHEET.away;
  const seen: number[] = [];
  for (let at = 0.6 * CLIMB; at > 0.55 * CLIMB; at -= 0.05) seen.push(climberAt("stairwell", at, true).pose - start);
  const steps = seen.slice(1).map((pose, i) => (pose - seen[i] + SHEET.down) % SHEET.down);
  assert.ok(steps.every((step) => step <= 2) && steps.some((step) => step > 0));
});

const reaches = (stair: "stairwell" | "spiral", at: number, back: boolean) => climberAt(stair, at, back).pose === SHEET.up + SHEET.raise - 1;
const parts = ["flame", "light", "candle"] as const;

for (const stair of ["stairwell", "spiral"] as const) {
  test(`${stair}: the lamp changes only once his stick is at it, on the way up and on the way back`, () => {
    const dark = { flame: 0, light: 0, candle: 0 };
    const lit = { flame: 1, light: 1, candle: 1 };
    for (const way of [1, -1]) {
      const times = Array.from({ length: CLIMB * 10 + 1 }, (_, i) => (way > 0 ? i / 10 : CLIMB - i / 10));
      const first = times.findIndex((at) => reaches(stair, at, way < 0));
      const start = way > 0 ? dark : lit;
      for (const at of times.slice(0, first + 1)) assert.deepEqual(lampAt(stair, at, way), start, `too early at ${at}, way ${way}`);
      assert.deepEqual(lampAt(stair, times[times.length - 1], way), way > 0 ? lit : dark);
    }
  });

  test(`${stair}: on the way back the lamp is seen to go out while his stick is at it`, () => {
    const there = Array.from({ length: CLIMB * 10 + 1 }, (_, i) => i / 10).filter((at) => reaches(stair, at, true));
    // The lit wall has a burning lamp in it, so the flame is not seen to go before the light does.
    const { flame, light, candle } = lampAt(stair, there[0], -1);
    assert.equal(flame, 0);
    assert.ok(light < 0.4, `light ${light}`);
    assert.equal(candle, 1);
  });

  test(`${stair}: turning around anywhere never makes the lamp jump`, () => {
    for (let at = 0; at <= CLIMB; at += 1)
      for (const part of parts) {
        const seen = Array.from({ length: 21 }, (_, i) => lampAt(stair, at, 1 - i / 10)[part]);
        for (let i = 1; i < seen.length; i++) assert.ok(Math.abs(seen[i] - seen[i - 1]) <= 0.051, `${part} at ${at}`);
      }
  });
}
