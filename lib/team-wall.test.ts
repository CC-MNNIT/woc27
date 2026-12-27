import assert from "node:assert/strict";
import { test } from "node:test";
import { hang, MAN_STANDS } from "./team-wall.ts";

const counts = [1, 2, 5, 8, 14, 16, 25, 30];
const names = (n: number) => Array.from({ length: n }, (_, i) => (i % 3 ? "Short Name" : "Somebody Withalonger Surname"));
type Hung = { x: number; y: number; w: number };
const middle = ({ x, y, w }: Hung) => [x + w / 2, y + w * 0.64];

test("everybody hangs on the wall once, the first half in front", () => {
  for (const n of counts) {
    const { near, far } = hang(names(n));
    assert.deepEqual([...near, ...far].map(({ i }) => i).toSorted((a, b) => a - b), Array.from({ length: n }, (_, i) => i));
    assert.ok(near.every(({ i }) => i < Math.ceil(n / 2)));
  }
});

test("no portrait hangs over another one, the stair or the door", () => {
  for (const n of counts) {
    const { near, far } = hang(names(n));
    const all = [...near, ...far];
    for (const one of all) {
      const [x, y] = middle(one);
      assert.ok(Math.abs(y - (850 - (800 - x) * 0.56)) > 100 || x > 800, `on the stair with ${n}`);
      assert.ok(x < 1190 || y < 446, `on the door with ${n}`);
      if (n <= 25) assert.ok(x > 800 || y < 850 - (800 - x) * 0.56, `under the stair with ${n}`);
      assert.ok(x + one.w * 0.44 <= MAN_STANDS[0] || x - one.w * 0.44 >= MAN_STANDS[2] || y + one.w * 0.5 < MAN_STANDS[1] + 6, `behind the lamplighter with ${n}`);
      for (const other of all) {
        const [a, b] = middle(other);
        assert.ok(one === other || Math.abs(x - a) > (one.w + other.w) * 0.43 || Math.abs(y - b) > (one.w + other.w) * 0.46, `too close with ${n}`);
      }
    }
  }
});

test("faces stay large enough for a big team", () => {
  assert.ok(Math.min(...hang(names(16)).far.map(({ w }) => w)) > 100);
  assert.ok(Math.min(...hang(names(25)).far.map(({ w }) => w)) > 75);
});

test("the same team always hangs the same way", () => assert.deepEqual(hang(names(14)), hang(names(14))));
