// Turns the PNGs that /people/?save and /village/?save leave in public/art/ into small WebP files.
// The quality is in the name: people-wall@70.png becomes people-wall.webp. The browser can't shrink see-through
// edges, so they come out twice as big without this step.

import { readdir, stat, unlink } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp"; // comes with Next.js

const small = async (to) => {
  const { width } = await sharp(to).metadata();
  await sharp(to).resize(width / 2).webp({ quality: 55, alphaQuality: 45, effort: 6 }).toFile(to.replace(".webp", "-small.webp"));
};

const folder = join(import.meta.dirname, "..", "..", "public", "art");
for (const file of await readdir(folder)) {
  const [, name, quality] = file.match(/^(.+)@(\d+)\.png$/) ?? [];
  if (!name) continue;
  const to = join(folder, `${name}.webp`);
  await sharp(join(folder, file)).webp({ quality: Number(quality), alphaQuality: 45, effort: 6 }).toFile(to);
  // The lamplighter's poses: half as large for a phone
  if (/^people-(walker|climber)$/.test(name)) await small(to);
  await unlink(join(folder, file));
  console.log(`${name}.webp ${Math.round((await stat(to)).size / 1024)} KB`);
}
