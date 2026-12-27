import assert from "node:assert/strict";
import { test } from "node:test";
import { behind, createPose, EYE, inWindow, liftPose, openBook, START, swell, type Box, type Eye } from "./space.ts";

const book: Box = { left: 112, top: 122, width: 1216, height: 687 };
const front: Box = { left: 184, top: 122, width: 1072, height: 900 };
const eye: Eye = { x: 760, y: -540, back: 0 };

/** Where a point in space is seen on the canvas */
const seen = (x: number, y: number, z: number) => {
  const k = EYE / (EYE - z);
  return [eye.x + (x - eye.x) * k, -(eye.y + (y - eye.y) * k)];
};
const near = (a: number, b: number, within = 0.05) => assert.ok(Math.abs(a - b) < within, `${a} is not ${b}`);

test("a point behind another is seen in the same place", () => {
  const out = new Float32Array(3);
  for (const z of [-900, 0, 700]) {
    behind(eye, 300, 200, z, out);
    const [left, top] = seen(out[0], out[1], out[2]);
    near(left, 300);
    near(top, 200);
  }
});

test("a chosen page starts as the right half of the book", () => {
  const pose = createPose();
  liftPose(0, book, front, eye, pose);
  near(pose.at[0], book.left + book.width * 0.75);
  near(pose.at[1], -(book.top + book.height / 2));
  near(pose.size[0], book.width / 2);
  near(pose.size[1], book.height);
  for (const turn of pose.turn) near(turn, 0);
  near(pose.curl, 0);
});

test("and ends exactly where the page of text is", () => {
  const pose = createPose();
  liftPose(1, book, front, eye, pose);
  const [w, h] = [pose.size[0] / 2, pose.size[1] / 2];
  const [left, top] = seen(pose.at[0] - w, pose.at[1] + h, pose.at[2]);
  const [right, bottom] = seen(pose.at[0] + w, pose.at[1] - h, pose.at[2]);
  near(left, front.left);
  near(top, front.top);
  near(right, front.left + front.width);
  near(bottom, front.top + front.height);
  for (const turn of pose.turn) near(turn, 0);
  near(pose.curl, 0);
});

test("the pages go down into the fold and are flat at the edge", () => {
  assert.ok(swell(0, 600) < -40);
  near(swell(600, 600), 0, 0.01);
});

test("a long or scrolled page is cut to the window, and a short one is left alone", () => {
  assert.deepEqual(inWindow(front, 800), front);
  const long = inWindow({ ...front, top: -900, height: 4000 }, 800);
  assert.equal(long.top, -140);
  assert.equal(long.top + long.height, 1200);
});

test("the painted book of the library is laid over the 3D one", () => {
  // At its full size it lies where styles/ps.css puts the open pages.
  const full = openBook(1470, 800, 16, 1);
  assert.deepEqual([full.x, full.width], [735, 1216]);
  assert.ok(Math.abs(full.y - (121.6 + 598.4 / 2)) < 0.01);
  // Further away it is smaller, and nearer to the height the eye is at.
  const far = openBook(1470, 800, 16, START);
  assert.ok(Math.abs(far.width - 1216 * START) < 0.01);
  assert.ok(far.y > full.y);
});
