// Turns the PNGs that /village/?save leaves in public/art/ into small WebP files. Both qualities are in the name:
// village-lamp@72@45.png becomes village-lamp.webp, with quality 72 and 45 for how see-through it is.

import { readdir, stat, unlink } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp"; // comes with Next.js

const folder = join(import.meta.dirname, "..", "..", "public", "art");
let all = 0;
for (const file of await readdir(folder)) {
  const [, name, quality, alpha] = file.match(/^((?:village|shop)-.+)@(\d+)@(\d+)\.png$/) ?? [];
  if (!name) continue;
  const to = join(folder, `${name}.webp`);
  await sharp(join(folder, file)).webp({ quality: Number(quality), alphaQuality: Number(alpha), effort: 6 }).toFile(to);
  await unlink(join(folder, file));
  const { size } = await stat(to);
  all += size;
  console.log(`${name}.webp ${Math.round(size / 1024)} KB`);
}
console.log(`${Math.round(all / 1024)} KB in all`);
