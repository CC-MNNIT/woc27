import assert from "node:assert/strict";
import { test } from "node:test";
import { planStreet, walkFrames } from "./street.ts";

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

test("the light goes along the street, then up the hill, then to the castle, and the visitor has time to look", () => {
  for (const n of counts) {
    const { lanes, hill, castle, stay } = planStreet(n);
    const times = [...lanes.flatMap((lane) => lane.lamps.map((l) => l.at)), ...hill, castle, stay];
    assert.deepEqual(times, [...times].sort((a, b) => a - b));
    assert.ok(times[0] > 0 && stay - castle > 25);
    for (const { houses, lamps } of lanes) for (const h of houses) assert.ok(lamps.some((l) => l.at === h.at && l.x < h.x));
  }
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
      for (const [, percent] of walkFrames("a", lane, stay, true, true).matchAll(/([\d.-]+)%/g)) assert.ok(Number(percent) >= 0 && Number(percent) <= 100);
  }
});
