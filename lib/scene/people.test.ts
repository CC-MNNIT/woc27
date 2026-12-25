import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { speaker as confirmed } from "../../content/speaker.ts";
import { team } from "../../content/team.ts";
import type { Speaker } from "../../content/types.ts";

const speaker: Speaker | null = confirmed;
const missing = (files: string[]) => files.filter((file) => !existsSync(join(import.meta.dirname, "../../public/people", file)));

test("every photo named for the team is in public/people", () => {
  assert.deepEqual(missing(team.flatMap((member) => member.photo ?? [])), []);
});

test("the speaker's photo has its ink sketch and its watercolour", () => {
  const photo = (speaker as Speaker | null)?.photo;
  const files = photo ? [photo, photo.replace(/\.webp$/, "-ink.webp"), photo.replace(/\.webp$/, "-wash.webp")] : [];
  assert.deepEqual(missing(files), [], "Make them with: node art/people/photo.mjs <photo> <short-name> speaker");
});
