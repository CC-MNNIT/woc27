import assert from "node:assert/strict";
import { test } from "node:test";
import { addressOf, hillFrames, planStreet, turns, walkFrames } from "./street.ts";

const counts = Array.from({ length: 12 }, (_, i) => i + 1);

test("every sponsor has one house, up to five in the front lane alone", () => {
  for (const n of counts) {
    const { lanes } = planStreet(n);
    assert.equal(lanes.reduce((sum, lane) => sum + lane.houses.length, 0), n);
    assert.equal(lanes.length, n > 5 ? 2 : 1);
  }
});

test("houses in a lane stand side by side, first to last", () => {
  for (const n of counts)
    for (const { houses } of planStreet(n).lanes) houses.slice(1).forEach((h, i) => assert.ok(h.x - houses[i].x > 519.9));
});

test("the light comes down from the castle, then goes along the street, and the visitor has time to look", () => {
  for (const n of counts) {
    const { lanes, hill, castle, stay } = planStreet(n);
    const lit = lanes.flatMap((lane) => lane.lamps.map((l) => l.at));
    const times = [castle, ...[...hill].reverse(), ...lit, stay];
    assert.deepEqual(times, [...times].sort((a, b) => a - b));
    assert.ok(stay - lit[lit.length - 1] > 25);
    for (const { houses, lamps } of lanes) for (const h of houses) assert.ok(lamps.some((l) => l.at === h.at && l.x < h.x));
  }
});

test("there is one lamplighter: on the hill, then in the street, and at the end he is gone", () => {
  for (const n of counts) {
    const { lanes, down, stay } = planStreet(n);
    assert.ok(lanes[0].walk[0].at >= down.to);
    const { walk } = lanes[lanes.length - 1];
    const [before, last] = walk.slice(-2);
    assert.ok(last.x - before.x > 400, "he walks away from the last lamp");
    assert.ok(last.at < stay - 6, "links arrive after that");
    assert.match(walkFrames("a", lanes[lanes.length - 1], stay), /@keyframes a-seen \{.*100% \{ opacity: 0; \} \}/);
  }
});

test("he passes each lamp of the hill when it lights", () => {
  const { hill, down } = planStreet(3);
  const places = [...hillFrames().matchAll(/([\d.]+)% \{ transform: translate\(([\d.]+)%, ([\d.]+)%\)/g)].map((m) => m.slice(1).map(Number));
  turns.forEach(([x], i) => {
    const at = ((hill[i] - down.from) / (down.to - down.from)) * 100;
    assert.ok(places.some(([when, left]) => Math.abs(when - at) < 0.1 && Math.abs(left - x) < 0.1), `turn ${i}`);
  });
});

test("the lamplighter never walks back or out of time", () => {
  for (const n of counts)
    for (const { walk } of planStreet(n).lanes)
      walk.slice(1).forEach((p, i) => assert.ok(p.x >= walk[i].x && p.at > walk[i].at));
});

test("keyframes stay between 0 and 100 percent", () => {
  for (const n of counts) {
    const { lanes, stay } = planStreet(n);
    for (const lane of lanes)
      for (const [, percent] of walkFrames("a", lane, stay).matchAll(/([\d.-]+)%/g)) assert.ok(Number(percent) >= 0 && Number(percent) <= 100);
  }
});

test("a sponsor's sign shows the short address of their site", () => {
  assert.equal(addressOf("https://codecrafters.io"), "codecrafters.io");
  assert.equal(addressOf("https://www.example.com/in/?utm_source=woc"), "example.com");
});
