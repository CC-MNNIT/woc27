import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { events } from "../../content/events.ts";
import { getLit, keepWindow, lightWindow, readEvents } from "./windows.ts";

const places = JSON.parse(readFileSync(new URL("../../public/art/sunrise-windows.json", import.meta.url), "utf8")) as number[][];

test("there is a great window for every event", () => {
  assert.equal(places.length, events.length);
  assert.ok(places.flat().every((v) => v > 0 && v < 1));
});

test("damaged or old saves light nothing", () => {
  for (const junk of [null, 5, "x", {}, [1, null, "<b>", "devjam-2"]]) assert.deepEqual(readEvents(junk), []);
});

test("a window waits until the name is written, and works without storage", () => {
  keepWindow("devjam");
  assert.deepEqual(getLit(), { events: ["devjam"], waiting: "devjam", newest: null });
  lightWindow();
  assert.deepEqual(getLit(), { events: ["devjam"], waiting: null, newest: "devjam" });
});

test("the first window stays first, and an event never lights two", () => {
  keepWindow("codestart");
  keepWindow("devjam");
  assert.deepEqual(getLit().events, ["devjam", "codestart"]);
});
