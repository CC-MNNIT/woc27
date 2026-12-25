// Gets a photo ready for a frame.
//   Someone on the team:  node art/people/photo.mjs <photo> <short-name>
//   The speaker:          node art/people/photo.mjs <photo> <short-name> speaker
// Cuts it to 3:4 around the most interesting part, makes it small, and drops hidden data such as where it was taken.
// For the speaker it also makes an ink sketch and a watercolour from the photo. They are the photo itself, seen through ink, colour and
// paper: no shape in it moves, so the face stays exactly as it is.

import { mkdir, stat } from "node:fs/promises";
import { join } from "node:path";
import sharp from "sharp"; // comes with Next.js

const [photo, name, who] = process.argv.slice(2);
if (!photo || !/^[a-z0-9-]+$/.test(name ?? "") || (who && who !== "speaker")) {
  console.error("Use: node art/people/photo.mjs <photo> <short-name>   (small letters, numbers and - only)");
  console.error("For the speaker, write the word speaker at the end.");
  process.exit(1);
}
const folder = join(import.meta.dirname, "..", "..", "public", "people");
await mkdir(folder, { recursive: true });

async function save(picture, file, quality) {
  const to = join(folder, `${file}.webp`);
  await picture.webp({ quality }).toFile(to);
  console.log(`public/people/${file}.webp, ${Math.round((await stat(to)).size / 1024)} KB`);
}

const [W, H] = who ? [720, 960] : [480, 640];
const cut = await sharp(photo).rotate().resize(W, H, { fit: "cover", position: sharp.strategy.attention }).flatten({ background: "#fff" }).toColourspace("srgb").png().toBuffer();
// ---- ink and watercolour ------------------------------------------------------------------------

async function raw(picture, channels) {
  const p = channels === 1 ? picture.greyscale() : picture;
  return new Float32Array(await p.removeAlpha().toColourspace(channels === 1 ? "b-w" : "srgb").raw().toBuffer());
}

function hash(x, y) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

function noise(x, y) {
  const [i, j] = [Math.floor(x), Math.floor(y)];
  const [a, b] = [x - i, y - j].map((t) => t * t * (3 - 2 * t));
  const top = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * a;
  const low = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * a;
  return top + (low - top) * b;
}

/** Slow, cloudy unevenness, from 0 to 1. */
function cloud(x, y) {
  let sum = 0;
  for (let k = 0, size = 1, much = 0.5; k < 5; k++, size *= 2, much /= 2) sum += much * noise(x * size + k * 17, y * size + k * 9);
  return sum;
}

const step = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Paper: 0 in the pits, 1 on the bumps. */
const paperGrain = (x, y) => noise(x * 0.55, y * 0.55) * 0.6 + noise(x * 0.21 + 40, y * 0.21) * 0.4;

const PAPER = [233, 220, 192];
const INK = [30, 25, 38];

/** How much ink lies on every point: lines where light meets dark, and pen strokes in the shadows. */
async function inkLines() {
  const grey = () => sharp(cut).normalise();
  const [fine, wide, soft] = await Promise.all([raw(grey().blur(1.1), 1), raw(grey().blur(2.6), 1), raw(grey().blur(5), 1)]);
  const ink = new Float32Array(W * H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x;
    const edge = (wide[i] - fine[i]) / 255;
    const line = step(0.008, 0.05, edge);
    const dark = 1 - soft[i] / 255;
    // two sets of strokes. The second one only goes over the deepest shadows
    const wave = (noise(x * 0.02, y * 0.02) - 0.5) * 9;
    const first = Math.abs((((x + y * 0.8 + wave) / 7) % 1) - 0.5) * 2;
    const second = Math.abs((((x * 0.9 - y + wave + 9999) / 8) % 1) - 0.5) * 2;
    const strokes = step(0.62, 0.86, first) * step(0.5, 0.72, dark) * 0.62 + step(0.6, 0.86, second) * step(0.7, 0.9, dark) * 0.6;
    const pressure = 0.62 + cloud(x * 0.012, y * 0.012) * 0.6;
    ink[i] = Math.min(0.95, (line + strokes * (1 - line)) * pressure * (1.12 - paperGrain(x, y) * 0.35));
  }
  return ink;
}

/** Nothing reaches the edge of the sheet in a straight line. */
const inside = (x, y, margin) => {
  const d = Math.min(x, y, W - x, H - y) + (cloud(x * 0.01, y * 0.01) - 0.5) * margin * 2.4;
  return step(0, margin * 0.7, d);
};

function finish(at) {
  const out = Buffer.alloc(W * H * 3);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const rgb = at(x, y, y * W + x);
    for (let c = 0; c < 3; c++) out[(y * W + x) * 3 + c] = Math.max(0, Math.min(255, rgb[c]));
  }
  return sharp(out, { raw: { width: W, height: H, channels: 3 } });
}

const sheet = (x, y) => {
  const tone = 1 - (0.5 - paperGrain(x, y)) * 0.09 - cloud(x * 0.006, y * 0.006) * 0.07;
  return PAPER.map((c) => c * tone);
};

async function sketch() {
  const ink = await inkLines();
  return finish((x, y, i) => {
    const k = ink[i] * inside(x, y, 34);
    return sheet(x, y).map((c, n) => c + (INK[n] - c) * k);
  });
}

async function watercolour() {
  const ink = await inkLines();
  // flat pools of colour with clear edges, the way a wash dries
  const flat = await raw(sharp(cut).normalise().median(9).blur(1.6).modulate({ saturation: 1.25, brightness: 1.08 }), 3);
  const around = await raw(sharp(cut).normalise().median(9).blur(7).modulate({ saturation: 1.25, brightness: 1.08 }), 3);
  return finish((x, y, i) => {
    const paper = sheet(x, y);
    const rim = [0, 1, 2].reduce((sum, c) => sum + Math.abs(flat[i * 3 + c] - around[i * 3 + c]), 0) / 765;
    const pigment = 0.86 + (cloud(x * 0.011, y * 0.011) - 0.48) * 0.7 + (0.5 - paperGrain(x, y)) * 0.36 + Math.min(0.4, rim * 2.2);
    const full = inside(x, y, 30);
    const line = ink[i] * inside(x, y, 34) * 0.72;
    return paper.map((c, n) => {
      const light = Math.min(1, flat[i * 3 + n] / 255 + 0.03);
      const washed = c * light ** (pigment * full); // glazes of thin colour over the paper
      return washed + (INK[n] - washed) * line;
    });
  });
}

await save(sharp(cut), name, who ? 76 : 70);

if (who) {
  await save(await sketch(), `${name}-ink`, 72);
  await save(await watercolour(), `${name}-wash`, 72);
}
console.log("Look at the pictures before you use them.");
