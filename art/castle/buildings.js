// The parts the castle is made of: roofs, towers, walls, windows, rocks and trees.

import { arc, bounds, densify, hatch, mix, pen, quad, rgba, stones, TAU, trace, wash } from "./tools.js";

/** Every window in the picture, in page units. `room` is set on the places that are always lit. */
export const windows = [];

const GLASS = [12, 16, 29];

/** Forgets the windows that something painted later hides, such as a roof. Otherwise their light would shine through it. */
export function dropHiddenWindows(L, scale) {
  const c = L.color.getContext("2d");
  const clear = (x, y) => c.getImageData(Math.round(x * scale), Math.round(y * scale), 1, 1).data.slice(0, 3).every((v, i) => Math.abs(v - GLASS[i]) < 26);
  const spots = [[0, 0.2], [0, 0.5], [0, 0.8], [-0.3, 0.4], [0.3, 0.4]];
  const seen = windows.filter((w) => w.room === "lamp" || spots.filter(([u, v]) => clear(w.x + u * w.w, w.y - v * w.h)).length > 3);
  windows.splice(0, windows.length, ...seen);
}

/** A pointed window, standing a little crooked. */
export function lancet(c, x, y, w, h, tilt = 0) {
  c.save();
  c.translate(x, y);
  c.transform(1, tilt * 0.6, -tilt, 1, 0, 0);
  c.beginPath();
  c.moveTo(-w / 2, 0);
  c.quadraticCurveTo(-w / 2 - w * tilt, -h * 0.4, -w / 2, -h + w * 0.7);
  c.quadraticCurveTo(-w / 2, -h + w * 0.15, 0, -h);
  c.quadraticCurveTo(w / 2, -h + w * 0.15, w / 2, -h + w * 0.7);
  c.lineTo(w / 2, 0);
  c.closePath();
  c.restore();
}

export function win(L, x, y, w = 7, h = 15, room = "") {
  const { C, I } = L;
  const tilt = L.R.r(-0.05, 0.05);
  C.fillStyle = `rgb(${GLASS})`;
  lancet(C, x, y, w, h, tilt);
  C.fill();
  I.fillStyle = "#000";
  lancet(I, x, y, w, h, tilt);
  I.fill();
  I.strokeStyle = "rgba(255,255,255,.95)";
  I.lineWidth = w > 20 ? 2 : 1.3;
  lancet(I, x, y, w + 1.6, h + 1.4, tilt);
  I.stroke();
  if (w > 9) for (const bar of bars(x, y, w, h, tilt)) pen(L, bar, w > 20 ? 1.4 : 1, { passes: 1, wob: 0.4, gap: 0.06 });
  if (w > 20) {
    lancet(I, x, y + 3, w + 9, h + 8, tilt);
    I.lineWidth = 1.1;
    I.stroke();
  }
  pen(L, [[x - w / 2 - 3, y + 2.5], [x + w / 2 + 3, y + 2.5]], 1.4, { passes: 1, wob: 0.3 });
  const [px, py, s] = L.at(x, y);
  windows.push({ x: px, y: py, w: w * s, h: h * s, tilt, room });
}

/** Glazing bars: more in a wide window, none quite straight. */
export function bars(x, y, w, h, tilt) {
  const out = [];
  const n = Math.max(2, Math.round(w / 12));
  for (let k = 1; k < n; k++) {
    const u = k / n - 0.5;
    const top = h - Math.abs(u) * w * 0.95;
    out.push([[x + u * w, y], [x + u * w + tilt * top, y - top]]);
  }
  const gap = w > 20 ? 13 : 9;
  for (let v = gap; v < h - w * 0.35; v += gap) {
    const e = Math.sin(v * 1.7 + x) * 1.1;
    out.push([[x - w / 2 + tilt * v, y - v + e], [x + w / 2 + tilt * v, y - v - e]]);
  }
  return out;
}

/** A witch-hat roof. `bend` is how far its tip has slumped to one side. */
export function cone(L, x, y, w, h, col, bend = 0) {
  const ax = x + bend;
  const ay = y - h;
  const b = w / 2;
  const left = quad([x - b, y + 3], [x - b * 0.3 - bend * 0.12, y - h * 0.4], [ax, ay], 18);
  const right = quad([ax, ay], [x + b * 0.34 - bend * 0.12, y - h * 0.4], [x + b, y + 3], 18);
  const eave = arc(x - b, x + b, y + 3, -w * 0.05).reverse();
  const pts = [...left, ...right.slice(1), ...eave];
  wash(L, pts, col, { lit: 0.5, dark: 0.72, blots: 7 });
  hatch(L, pts, 0.54, 4.4, 0.6, 1.1);
  const across = (e, yy) => e.reduce((m, p) => (Math.abs(p[1] - yy) < Math.abs(m[1] - yy) ? p : m))[0];
  for (let k = 1; k < h / 12; k++) {
    const yy = y - (h * k) / (h / 12);
    const l = across(left, yy);
    const r = across(right, yy);
    if (r - l > 6) pen(L, arc(l + 1, r - 1, yy, -(r - l) * 0.05), 0.85, { passes: 1, a: 0.6, gap: 0.3, wob: 0.6 });
  }
  pen(L, left, 2);
  pen(L, right, 2.5);
  pen(L, eave, 2);
  pen(L, [[ax, ay + 3], [ax + bend * 0.12, ay - h * 0.07 - 6]], 1.5, { passes: 1, wob: 0.3 });
  L.I.fillStyle = "#fff";
  L.I.beginPath();
  L.I.arc(ax, ay - 4, 2, 0, TAU);
  L.I.fill();
}

export function crenels(L, x0, x1, y, col, s = 8, h = 8, slope = 0) {
  const n = Math.max(2, Math.round((x1 - x0) / (s * 1.75)));
  const st = (x1 - x0) / n;
  for (let i = 0; i < n; i++) {
    const x = x0 + i * st + st * 0.12;
    const yy = y + (slope * i) / n;
    const hh = h * L.R.r(0.75, 1.15);
    const r = [[x, yy + 2], [x, yy - hh], [x + st * 0.6, yy - hh], [x + st * 0.6, yy + 2]];
    wash(L, r, col, { blots: 1 });
    pen(L, r, 1.2, { passes: 1, wob: 0.4 });
  }
  pen(L, [[x0, y + 2], [x1, y + 2 + slope]], 1.1, { passes: 1 });
}

/** `lean` moves the top sideways, and `sway` bows the shaft. */
export function tower(L, o) {
  const { x, y, w, top, lean = 0, sway = 0, col, head, roof, wins = [], bands = 2, st = 1 } = o;
  const b = w / 2;
  const at = (v) => {
    const t = (y - v) / (y - top);
    return x + lean * t * t + sway * Math.sin(t * Math.PI);
  };
  const tx = at(top);
  const levels = Array.from({ length: 13 }, (_, i) => y + ((top - y) * i) / 12);
  const flare = (v) => b * (1 + 0.14 * Math.pow((v - top) / (y - top), 3));
  const left = levels.map((v) => [at(v) - flare(v), v]);
  const right = levels.map((v) => [at(v) + flare(v), v]).reverse();
  const body = [...left, ...right];
  wash(L, body, col, { fade: o.fade || 0, blots: 10 });
  hatch(L, body, 0.66, 5.2, 0.45);
  for (let i = 0, n = ((y - top) * w * st) / 850; i < n; i++) {
    const v = L.R.r(top + 14, y - 10);
    const sx = at(v) + L.R.r(-b * 0.8, b * 0.45);
    stones(L, sx, v, sx, v, 1, 0.55);
  }
  pen(L, left, 1.8);
  pen(L, right, 2.4);
  for (let k = 1; k <= bands; k++) {
    const v = top + ((y - top) * k) / (bands + 1);
    pen(L, arc(at(v) - b, at(v) + b, v, -w * 0.04), 1.1, { passes: 1, a: 0.8 });
  }
  let ry = top;
  let rw = w;
  if (head) {
    const [hw, hh] = head;
    const k = hw / 2;
    const poly = [
      [tx - b, top + 12], [tx - k, top - 7], [tx - k - 1, top - hh], [tx + k + 1, top - hh], [tx + k, top - 7], [tx + b, top + 12],
    ];
    wash(L, poly, mix(col, "#8c8076", 0.12), { blots: 6 });
    hatch(L, poly, 0.66, 5, 0.5);
    pen(L, poly.slice(0, 3), 1.8);
    pen(L, poly.slice(-3), 2.2);
    pen(L, arc(tx - k, tx + k, top - 6, -hw * 0.03), 1.3);
    for (let i = 0, n = Math.round(hw / 9); i < n; i++) {
      const cx = tx - k + ((i + 0.5) * hw) / n;
      pen(L, quad([cx - 3.4, top - 1], [cx, top - 9], [cx + 3.4, top - 1], 5), 1, { passes: 1, wob: 0.3 });
    }
    ry = top - hh;
    rw = hw;
  }
  for (const q of wins) win(L, (q[1] < top ? tx : at(q[1])) + q[0], q[1], q[2] || 7, q[3] || 15, q[4]);
  if (roof) cone(L, tx, ry, rw * 1.24, roof[0], roof[1], roof[2] || 0);
  else crenels(L, tx - rw / 2, tx + rw / 2, ry, col);
}

export function wall(L, x0, x1, y, top, col, o = {}) {
  const top2 = o.top2 || top;
  const p = [[x0, y], [x0, top], [x1, top2], [x1, y]];
  wash(L, p, col, { blots: 12, fade: o.fade || 0, lit: 0.22, dark: 0.5 });
  stones(L, x0 + 4, Math.max(top, top2) + 12, x1 - 8, y - 6, ((x1 - x0) * (y - top)) / 900, 0.5);
  if (o.cren !== false) crenels(L, x0, x1, top, col, 8, 8, top2 - top);
  else pen(L, [p[1], p[2]], 1.5);
  pen(L, [p[0], p[1]], 1.4, { passes: 1, over: 5 });
  pen(L, [p[2], p[3]], 1.9, { over: 5 });
}

export function gable(L, x0, x1, top, ridge, col, sag = 5, inset = 16) {
  const up = quad([x0 + inset, ridge], [(x0 + x1) / 2, ridge + sag * 2], [x1 - inset, ridge - 3]);
  const p = [[x0 - 8, top + 4], ...up, [x1 + 8, top + 4]];
  wash(L, p, col, { lit: 0.32, dark: 0.55, blots: 14 });
  for (let k = 1; k < 8; k++) {
    const t = k / 8;
    const yy = top + (ridge + sag - top) * t;
    const i = (inset + 8) * t;
    pen(L, [[x0 - 8 + i, yy], [(x0 + x1) / 2, yy + sag * t], [x1 + 8 - i, yy]], 0.9, { passes: 1, a: 0.6, gap: 0.3 });
  }
  hatch(L, p, 0.7, 5, 0.5, 0.4);
  pen(L, up, 2.1, { over: 6 });
  pen(L, [p[0], up[0]], 1.7, { over: 6 });
  pen(L, [up[up.length - 1], p[p.length - 1]], 2.1);
  pen(L, [p[0], p[p.length - 1]], 1.8);
}

export function chimney(L, x, y, w, h, col, tilt = 0) {
  const p = [
    [x - w / 2, y], [x - w / 2 + tilt, y - h], [x - w * 0.72 + tilt, y - h - 2], [x - w * 0.72 + tilt, y - h - 9],
    [x + w * 0.72 + tilt, y - h - 9], [x + w * 0.72 + tilt, y - h - 2], [x + w / 2 + tilt, y - h], [x + w / 2, y],
  ];
  wash(L, p, col, { blots: 5, warm: 0.6 });
  pen(L, p, 1.6);
  stones(L, x - w * 0.35 + tilt * 0.5, y - h + 6, x + w * 0.1 + tilt * 0.5, y - 8, h / 9, 0.7);
}

/** A pine in dabs of the brush: ragged, one-sided, no two alike. */
export function pine(L, x, y, h, col, a = 1) {
  const { C, I, R } = L;
  const lean = R.r(-0.05, 0.05) * h;
  const n = Math.round(h / 4.2);
  for (let k = 0; k < n; k++) {
    const t = k / n;
    const yy = y - h * t * 0.97;
    const cx = x + lean * t;
    const w = h * 0.21 * Math.pow(1 - t, 0.85);
    C.fillStyle = rgba(R() < 0.22 ? mix(col, "#4a5f55", 0.55) : mix(col, "#0d1220", R() * 0.5), 0.8 * a);
    for (const side of [-1, 1]) {
      const reach = w * R.r(0.45, 1.3);
      C.beginPath();
      C.moveTo(cx, yy - 6);
      C.quadraticCurveTo(cx + side * reach * 0.5, yy - 2, cx + side * reach, yy + R.r(2, 7));
      C.quadraticCurveTo(cx + side * reach * 0.4, yy + 3, cx, yy + 3);
      C.fill();
      if (R() < 0.35) {
        I.strokeStyle = `rgba(255,255,255,${0.6 * a})`;
        I.lineWidth = 0.9;
        I.beginPath();
        I.moveTo(cx + side * reach * 0.2, yy);
        I.lineTo(cx + side * reach, yy + R.r(2, 6));
        I.stroke();
      }
    }
  }
  pen(L, [[x, y + 3], [x + lean, y - h - 3]], 1.2, { passes: 1, a: 0.8 * a, wob: 0.6 });
}

/** A rock face under the ridge line `top`, cracking down to `base`. */
export function rock(L, top, base, col, o = {}) {
  const { C, I, R } = L;
  const d = densify(top, 15).map((p, i) => [p[0] + R.r(-3, 3), p[1] + R.r(-5, 5) * (i % 3 ? 1 : 1.7)]);
  const pts = [[d[0][0] - 6, base], ...d, [d[d.length - 1][0] + 6, base]];
  wash(L, pts, col, { blots: o.blots || 46, lit: 0.3, dark: 0.5, warm: 0.4, size: 0.42, pale: false });
  for (const c of [I, C]) {
    c.save();
    trace(c, pts);
    c.clip();
  }
  for (const [x, y] of d) {
    const depth = base - y;
    if (depth < 12 || R() < 0.12) continue;
    // Walk down the face, so each block gets a lit side, a shadow side and a crack between them.
    const p = [[x, y]];
    let cx = x;
    let cy = y;
    const n = Math.ceil((R.r(0.4, 1.05) * depth) / 19);
    for (let k = 0; k < n; k++) {
      cx += R.r(-10, 12);
      cy += R.r(11, 27);
      p.push([cx, cy]);
    }
    const shade = [...p, [cx + R.r(14, 36), cy - 8], [x + R.r(14, 30), y + 8]];
    C.fillStyle = `rgba(11,14,27,${R.r(0.2, 0.5)})`;
    trace(C, shade);
    C.fill();
    C.fillStyle = `rgba(186,138,112,${R.r(0.06, 0.26)})`;
    trace(C, [...p, [cx - R.r(10, 24), cy - 14], [x - R.r(6, 18), y + 6]]);
    C.fill();
    hatch(L, shade, 0.05, 6, 0.34, 1.6);
    pen(L, p, R.r(0.9, 1.9), { a: 0.85, gap: 0.08 });
  }
  I.restore();
  C.restore();
  pen(L, d, 2.2);
  return bounds(pts);
}
