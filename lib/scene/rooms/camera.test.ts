import assert from "node:assert/strict";
import { test } from "node:test";
import { boxOnScreen, PAGE, roomView } from "./camera.ts";

for (const [width, height, across] of [[1280, 800, 0.6], [1440, 900, 0.6], [1920, 1080, 0.6], [844, 390, 0.6], [390, 359, 0.95], [360, 331, 0.95], [768, 532, 0.95]]) {
  test(`a room fills ${width} x ${height}`, () => {
    const view = roomView(width, height, across);
    assert.ok(view.x >= -0.01 && view.y >= -0.01);
    assert.ok(view.x + width / view.scale <= PAGE.width + 0.01);
    assert.ok(view.y + height / view.scale <= PAGE.height + 0.01);
  });
}

test("a phone sees nearly all of the right side", () => {
  const view = roomView(390, 359, 0.95);
  const { left, width } = boxOnScreen(view, [860, 0, 1000, 1080]);
  assert.ok(left >= 0 && left + width <= 390);
});
