// The wand at the right edge of the page, which shows how far down the visitor is, and the sparks it leaves behind.
// The same ink and colours as the broomstick. Open /wand/ to look, add ?save to write to public/art. Units are CSS pixels.

import { canvas, quad, rng } from "../castle/tools.js";

const INK = "#16131d";
const PAPER = "#e9dcc0";
const CANDLE = "#ffce6b";
const SCALE = 3;
export const WAND = [24, 148];
export const SPARKS = [24, 260];

// A twig that was never quite straight: it bends twice on its way down to the grip.
const shaft = [...quad([12.4, 13], [10.6, 34], [12.8, 56], 12), ...quad([12.8, 56], [14.2, 76], [11.8, 98], 12)];
const grip = quad([11.8, 98], [11.2, 116], [12, 134], 10);
const half = (y) => (y < 98 ? 0.9 + ((y - 13) / 85) * 1.3 : 3.1 + Math.sin(((y - 98) / 36) * Math.PI) * 0.7);

/** The outline of a stick around a line */
const stick = (line, more = 0) => [...line.map(([x, y]) => [x - half(y) - more, y]), ...line.toReversed().map(([x, y]) => [x + half(y) + more, y])];

function draw(c, pts, { fill, ink, width = 1, close = true }) {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  if (close) c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (ink) {
    c.strokeStyle = ink;
    c.lineWidth = width;
    c.stroke();
  }
}

const star = (x, y, r, turn = 0) =>
  Array.from({ length: 8 }, (_, i) => {
    const a = turn + (i / 8) * Math.PI * 2 - Math.PI / 2;
    const far = i % 2 ? r * 0.3 : r;
    return [x + Math.cos(a) * far, y + Math.sin(a) * far];
  });

function sheet([w, h]) {
  const out = canvas(w * SCALE, h * SCALE);
  const c = out.getContext("2d");
  c.scale(SCALE, SCALE);
  c.lineCap = c.lineJoin = "round";
  return [out, c];
}

export function paintWand() {
  const [out, c] = sheet(WAND);
  const R = rng(27);
  const knob = quad([8.6, 135], [12, 147], [15.6, 135], 10);
  const all = [[stick(shaft), "#8a5a40"], [stick(grip), "#6b3433"], [knob, "#8a5a40"]];
  // bare paper around the ink, so it can be seen on the night sky and on parchment
  for (const [pts] of all) draw(c, pts, { ink: PAPER, width: 3.6 });
  for (const [pts] of all) draw(c, pts, { ink: INK, width: 2 });
  for (const [pts, fill] of all) draw(c, pts, { fill });
  // light on the left, shadow on the right, and the grain of the wood
  draw(c, shaft.map(([x, y]) => [x - half(y) * 0.45, y]), { ink: "#c08d68", width: 0.7, close: false });
  draw(c, shaft.map(([x, y]) => [x + half(y) * 0.6, y]), { ink: "#4d3026", width: 0.7, close: false });
  for (let y = 40; y < 94; y += R.r(7, 13)) draw(c, [[12.4 + R.r(-1, 0.6), y], [12.6 + R.r(-0.6, 1), y + R.r(3, 6)]], { ink: "#4d3026", width: 0.45, close: false });
  // a knot where a branch once was
  draw(c, quad([13.9, 66], [17.6, 65], [16.4, 61.4], 6), { ink: INK, width: 2.5, close: false });
  draw(c, quad([13.9, 66], [17.2, 65], [16.3, 62], 6), { ink: "#8a5a40", width: 1.2, close: false });
  // leather wound round the grip, held by two brass rings
  for (let y = 102; y < 132; y += 4.2) draw(c, [[12 - half(y), y + 1.8], [12 + half(y), y - 1.2]], { ink: INK, width: 0.8, close: false });
  draw(c, grip.map(([x, y]) => [x - half(y) * 0.5, y]), { ink: "rgba(214,150,130,.5)", width: 0.8, close: false });
  for (const y of [98.5, 134]) {
    draw(c, [[7.8, y], [16, y]], { ink: INK, width: 3.6, close: false });
    draw(c, [[8.2, y], [15.6, y]], { ink: "#c39a52", width: 1.9, close: false });
  }
  draw(c, star(12.4, 10, 8.4), { ink: INK, width: 2 });
  draw(c, star(12.4, 10, 8.4), { fill: CANDLE });
  draw(c, star(12.4, 10, 4), { fill: "#fff3cf" });
  return out;
}

/** Thick and bright at the foot, where the tip of the wand is, and gone at the top. */
export function paintSparks() {
  const [out, c] = sheet(SPARKS);
  const R = rng(10);
  const [w, h] = SPARKS;
  for (let i = 0; i < 74; i++) {
    const up = R() ** 1.7;
    const y = h - 8 - up * (h - 16);
    const x = w / 2 + Math.sin(up * 9) * 4 + R.r(-1, 1) * (1.5 + up * 5);
    const size = R.r(0.6, 1) * (1 - up * 0.6);
    c.globalAlpha = (1 - up) ** 0.8 * R.r(0.6, 1);
    const shape = i % 4 ? star(x, y, 1.5 * size, R.r(0, 1)) : star(x, y, 4 * size);
    draw(c, shape, { ink: INK, width: 1.1 });
    draw(c, shape, { fill: i % 5 ? CANDLE : "#fff3cf" });
  }
  return out;
}

const save = new URLSearchParams(location.search).has("save");
for (const [name, paint] of [["wand", paintWand], ["wand-sparks", paintSparks]]) {
  const picture = paint();
  if (save) await fetch(`/${name}.webp`, { method: "PUT", body: await new Promise((done) => picture.toBlob(done, "image/webp", 0.85)) });
  for (const ground of ["#1d2746", "#e9dcc0", "#16131d"]) {
    const box = document.body.appendChild(document.createElement("div"));
    box.style.background = ground;
    const copy = box.appendChild(canvas(picture.width, picture.height));
    copy.getContext("2d").drawImage(picture, 0, 0);
  }
}
document.title = "Done";
