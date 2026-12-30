import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import test from "node:test";

test("no :has() looks at a style attribute", () => {
  // With one such rule the browser styles the whole page anew whenever a script moves anything: 5 ms in every frame of every scene.
  const files = ["app/globals.css", ...readdirSync("styles").filter((name) => name.endsWith(".css")).map((name) => `styles/${name}`)];
  const found = files.flatMap((file) =>
    readFileSync(file, "utf8")
      .replace(/\/\*[\s\S]*?\*\//g, (comment) => comment.replace(/[^\n]/g, " "))
      .split("\n")
      .flatMap((line, i) => (/:has\(.*\[style/.test(line) ? [`${file}:${i + 1}`] : [])),
  );
  assert.deepEqual(found, []);
});
