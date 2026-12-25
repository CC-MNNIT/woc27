import assert from "node:assert/strict";
import { test } from "node:test";
import { camera, toScreen } from "./camera.ts";

const screens = [[1280, 800], [1440, 900], [1920, 1080], [2560, 1080], [1024, 768], [844, 390], [390, 844], [360, 640], [768, 1024], [320, 568]];

for (const [width, height] of screens) {
  test(`${width} x ${height}: the castle, the workshop and its chimney are on screen`, () => {
    const c = camera(width, height, 300);
    const [left] = toScreen(c, c.tall ? 1005 : 1010, 0);
    const [right] = toScreen(c, c.tall ? 1690 : 1810, 0);
    const [, top] = toScreen(c, 0, 62);
    const [, water] = toScreen(c, 0, 806);
    assert.ok(left >= 0 && right <= width, `x ${left} to ${right}`);
    assert.ok(water < height, `water ${water}`);
    if (width / height < 2) assert.ok(top > 20, `spire ${top}`);
  });
}

test("the painting always covers the whole screen", () => {
  for (const [width, height] of screens) {
    const c = camera(width, height, 300);
    if (c.tall) continue;
    assert.ok(c.x >= 0 && c.x + width / c.scale <= 1920, `${width}: x`);
    assert.ok(c.y >= 0 && c.y + height / c.scale <= 1080, `${width}: y`);
  }
});
