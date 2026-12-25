// The broomstick cursor, in the same ink and colours as the castle. It flies handle first: the tip is the click point.
// Draws broom.png and broom-lit.png at 1x and 2x (public/cursor/). Units: 32 x 32, tip at (2, 2).

import { canvas, quad, rng } from "../castle/tools.js";

const INK = "#16131d";
const PAPER = "#e9dcc0";
const handle = quad([2.4, 2.4], [12.5, 10], [20, 19.2], 14);
const brush = [[18.7, 19.6], [20.6, 17.7], [26, 19.2], [31, 22.4], [29.6, 24.4], [30.4, 27], [27.6, 27.6], [26.8, 30.4], [24.2, 29.2], [21.6, 30.8], [19.4, 25.6]];

function line(c, pts, close) {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p)));
  if (close) c.closePath();
}

export function broom(pixels, lit) {
  const R = rng(12);
  const out = canvas(pixels, pixels);
  const c = out.getContext("2d");
  c.scale(pixels / 32, pixels / 32);
  // a hair smaller, so the rim of paper isn't cut off at the edges
  c.translate(0.9, 0.9);
  c.scale(0.93, 0.93);
  c.lineCap = c.lineJoin = "round";
  const stroke = (pts, colour, width, close) => {
    line(c, pts, close);
    c.strokeStyle = colour;
    c.lineWidth = width;
    c.stroke();
  };
  // a rim of bare paper keeps it visible on the night sky, and the ink keeps it visible on parchment
  stroke(handle, PAPER, 5.4);
  stroke(brush, PAPER, 3.2, true);
  stroke(handle, INK, 3.7);
  stroke(brush, INK, 1.7, true);
  stroke(handle, "#8a5a40", 2);
  stroke(handle.map(([x, y]) => [x + 0.35, y - 0.35]), "#b98463", 0.7);
  line(c, brush, true);
  c.fillStyle = "#b08552";
  c.fill();
  c.save();
  c.clip();
  for (let i = 0; i < 15; i++) {
    const t = i / 14;
    const end = [31 - t * 10 + R.r(-0.5, 0.5), 21.5 + t * 10 + R.r(-0.5, 0.5)];
    stroke(quad([20.2 - t * 0.9, 18.3 + t * 0.9], [23.5 - t * 1.6, 20.4 + t * 2.6], end, 6), i % 3 ? "#6b4a30" : INK, i % 3 ? 0.55 : 0.7);
  }
  c.restore();
  stroke([[19.2, 21.4], [22.4, 18.4]], INK, 2.7);
  stroke([[19.2, 21.4], [22.4, 18.4]], "#8d4340", 1.4);
  if (lit) {
    c.fillStyle = "#ffce6b";
    c.strokeStyle = INK;
    c.lineWidth = 0.9;
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 ? 1.9 : 5.2;
      const a = (i / 8) * Math.PI * 2;
      c.lineTo(5.6 + Math.cos(a) * r, 5.6 + Math.sin(a) * r);
    }
    c.closePath();
    c.stroke();
    c.fill();
  }
  return out;
}

for (const ground of ["#1d2746", "#e9dcc0", "#d8a777"]) {
  for (const [px, size] of [[32, 32], [64, 32], [320, 320]]) {
    for (const lit of [false, true]) {
      const box = document.createElement("div");
      box.style.background = ground;
      const b = broom(px, lit);
      b.style.width = `${size}px`;
      if (ground === "#1d2746") b.id = `b${px}${lit ? "-lit" : ""}`;
      box.append(b);
      document.body.append(box);
    }
  }
}
