import assert from "node:assert/strict";
import { test } from "node:test";
import { planBoard, slipsFor } from "./board.ts";

const counts = Array.from({ length: 10 }, (_, i) => i + 1);

test("while there are fewer than seven sponsors, a last slip invites the next one", () => {
  assert.deepEqual(slipsFor([]), [null]);
  assert.deepEqual(slipsFor(["a", "b"]), ["a", "b", null]);
  assert.equal(slipsFor(["a", "b", "c", "d", "e", "f"]).length, 7);
  assert.equal(slipsFor(["a", "b", "c", "d", "e", "f", "g"]).includes(null), false);
});

test("the first sponsor has a row alone, and there are never more than three rows below it", () => {
  for (const n of counts) {
    const { slips, rows, columns } = planBoard(n, 200);
    assert.equal(slips.length, n);
    assert.equal(slips[0].main, true);
    assert.equal(slips.filter((slip) => slip.main).length, 1);
    assert.ok(rows <= 3 && columns <= 3, `${n}`);
    assert.equal(slips[0].below, rows);
  }
});

test("no two slips hang in the same place", () => {
  for (const n of counts) {
    const { slips } = planBoard(n, 200);
    assert.equal(new Set(slips.map(({ column, below }) => `${column} ${below}`)).size, n);
  }
});

test("the lantern gets the flame before it lights the candles, one after another, and there is time to read at the end", () => {
  for (const n of counts) {
    const { slips, lantern, leaves, gone, stay } = planBoard(n, 200);
    assert.ok(lantern > 200);
    assert.ok(slips[0].at > lantern);
    slips.slice(1).forEach(({ at }, i) => assert.ok(at > slips[i].at));
    assert.ok(leaves > lantern && gone > leaves);
    assert.ok(stay - Math.max(gone, slips[n - 1].at) >= 20);
    assert.ok(stay - 200 <= 105, "the board doesn't hold the page for much longer than a window");
  }
});
