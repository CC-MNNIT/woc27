// Shrinks a painted PNG into the WebP the site serves. Save the PNG from a painter page first: right click, Save image.
//   node art/pack.mjs hall-wide.png public/art/hall/wide-2400.webp 2400 [quality]

import sharp from "sharp";

const [from, to, width, quality = "72"] = process.argv.slice(2);
const { size } = await sharp(from).resize({ width: Number(width) }).webp({ quality: Number(quality), alphaQuality: 90, effort: 6 }).toFile(to);
console.log(to, `${Math.round(size / 1024)} KB`);
