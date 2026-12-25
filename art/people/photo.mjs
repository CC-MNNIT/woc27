// Gets a photo ready for a frame: node art/people/photo.mjs <photo> <short-name>
// Cuts it to 3:4 around the most interesting part, makes it small, and drops hidden data such as where it was taken.

import { mkdir, stat } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp"; // comes with Next.js

const [photo, name] = process.argv.slice(2);
if (!photo || !/^[a-z0-9-]+$/.test(name ?? "")) {
  console.error("Use: node art/people/photo.mjs <photo> <short-name>   (small letters, numbers and - only)");
  process.exit(1);
}
const folder = join(import.meta.dirname, "..", "..", "public", "people");
await mkdir(folder, { recursive: true });
const to = join(folder, `${name}.webp`);
await sharp(photo).rotate().resize(480, 640, { fit: "cover", position: sharp.strategy.attention }).webp({ quality: 70 }).toFile(to);
console.log(`public/people/${name}.webp, ${Math.round((await stat(to)).size / 1024)} KB. Look at it before you use it.`);
