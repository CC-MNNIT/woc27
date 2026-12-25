import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { getLit, keepWindow, lightWindow, placeOf, readWindows, windowFor } from "./windows.ts";

const places = JSON.parse(readFileSync(new URL("../../public/art/sunrise-windows.json", import.meta.url), "utf8"));

test("every team gets a window that is in the picture", () => {
  for (const [event, code] of [["devjam", "DJ"], ["codestart", "CS"], ["turing", "TP"]] as const) {
    for (const number of ["001", "014", "999", "1000"]) {
      const at = placeOf(windowFor({ event, teamId: `${code}-${number}`, team: "Owls" }, places), places) as number[];
      assert.ok(at.every((v) => v > 0 && v < 1), `${code}-${number}`);
    }
  }
});

test("the same team always gets the same window, and another event never shares it", () => {
  const owls = windowFor({ event: "devjam", teamId: "DJ-007", team: "Owls" }, places);
  assert.equal(windowFor({ event: "devjam", teamId: "DJ-007", team: "Owls" }, places), owls);
  assert.notEqual(windowFor({ event: "turing", teamId: "TP-007", team: "Owls" }, places), owls);
});

test("damaged or old saves light nothing", () => {
  for (const junk of [null, 5, "x", {}, [1, null, "<b>", "devjam"]]) assert.deepEqual(readWindows(junk), []);
  assert.equal(placeOf("devjam-99", places), undefined);
  assert.equal(placeOf("toString-0", places), undefined);
});

test("a window waits until the name is written, and works without storage", () => {
  keepWindow("devjam-1");
  assert.deepEqual(getLit(), { windows: ["devjam-1"], waiting: "devjam-1", newest: null });
  lightWindow();
  assert.deepEqual(getLit(), { windows: ["devjam-1"], waiting: null, newest: "devjam-1" });
  keepWindow("devjam-1");
  assert.deepEqual(getLit().windows, ["devjam-1"]);
});
