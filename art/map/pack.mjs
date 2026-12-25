// Turns the PNG files the export page saved into the WebP files the site serves, and removes them.
// Browsers can't choose how finely see-through parts are stored, and that is most of the size here.

import { readdir, unlink } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp";

const art = join(import.meta.dirname, "..", "..", "public", "art");
const QUALITY = [
  [/-order/, 100, 100],
  [/^map-(print|lantern)/, 70, 90],
  [/^map-view/, 40, 40],
  // the empty sheets are seen much bigger while the castle gets smaller
  [/^map-(wide|tall)\.png/, 62, 80],
  [/^map-tall-/, 24, 58],
  [/^map-wide-/, 34, 45],
  [/^map-/, 32, 50],
];

let all = 0;
for (const file of (await readdir(art)).filter((name) => /^map-.*\.png$/.test(name))) {
  const [, quality, alphaQuality] = QUALITY.find(([name]) => name.test(file));
  const { size } = await sharp(join(art, file)).webp({ quality, alphaQuality, effort: 6, smartSubsample: false, lossless: quality === 100 }).toFile(join(art, file.replace(".png", ".webp")));
  await unlink(join(art, file));
  all += size;
  console.log(file.replace(".png", ""), `${(size / 1024).toFixed(1)} KB`);
}
// A smaller one for phones
await sharp(join(art, "map-view.webp")).resize({ width: 640 }).webp({ quality: 40, alphaQuality: 50, effort: 6 }).toFile(join(art, "map-view-small.webp"));
console.log(`${Math.round(all / 1024)} KB in all`);
