// Between the duelling hall and the library: the inside of the round tower, with a narrow spiral stair in its wall.
// The courses bend, because the wall goes round the eye: up at the sides above it, down below it.

import { hatch, mix, pen, puddle, quad, stones, TAU, trace, wash } from "../castle/tools.js";
import { lantern } from "../people/wall.js";
import { ring } from "../people/frames.js";
import { burn } from "./floor.js";
import { cut, dim, finish, light, loop, shadow, sheet, stone, STONES } from "./tools.js";

export const TOWER = { box: [0, 0, 1920, 1220], top: 110, foot: 1110, well: [930, 0, 620, 1220] };

const EYE = 610;
const DRUM = 1180;
const turn = (x) => Math.asin(Math.max(-0.98, Math.min(0.98, (x - 960) / DRUM)));
const along = (a) => 960 + DRUM * Math.sin(a);
/** The height at which a level course is seen at `x`. */
const bend = (x, y) => EYE + (y - EYE) * (1 + 0.32 * (1 - Math.cos(turn(x))));
const course = (x0, x1, y) => {
  const n = Math.max(2, Math.round((x1 - x0) / 26));
  return Array.from({ length: n + 1 }, (_, i) => [x0 + ((x1 - x0) * i) / n, bend(x0 + ((x1 - x0) * i) / n, y)]);
};

/** A stone of the round wall */
function block(L, x0, x1, y0, y1, tone, o = {}) {
  const { C, R } = L;
  const top = course(x0, x1, y0);
  const foot = course(x0, x1, y1);
  const p = [...top, ...foot.slice().reverse()];
  wash(L, p, tone, { blots: 5, lit: 0.14, dark: 0.2, warm: 0.35, ...o });
  C.fillStyle = "rgba(222,216,214,.13)";
  trace(C, [...top, ...top.map(([x, y]) => [x, y + 5]).reverse()]);
  C.fill();
  C.fillStyle = "rgba(10,9,18,.34)";
  trace(C, [...foot, ...foot.map(([x, y]) => [x, y - 6]).reverse()]);
  C.fill();
  pen(L, loop(p), 1.7, { gap: 0.05, wob: 0.8 });
  if (x1 - x0 > 50 && !o.plain) {
    stones(L, x0 + 10, top[0][1] + 16, x1 - 20, foot[0][1] - 16, Math.round((x1 - x0) / 46), 0.5);
    if (R() < 0.4) hatch(L, p, 0.7, 6, 0.32);
  }
}

const SLOT = { x0: 1022, x1: 1458, spring: 418, crown: 216, foot: 1026 };
const MID = (SLOT.x0 + SLOT.x1) / 2;
const slotTop = (d, n = 28) => {
  const half = (SLOT.x1 - SLOT.x0) / 2 + d;
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI + (Math.PI * i) / n;
    return [MID + Math.cos(a) * half, SLOT.spring + Math.sin(a) * (SLOT.spring - SLOT.crown + d)];
  });
};

/** Night sky seen through a narrow slit in a thick wall. (x, y) is the middle of its sill. */
function slit(L, x, y, w, h, owl, splay = 48) {
  const { C, R } = L;
  const lancet = (d, e = d) => [[x - w / 2 - d, y + e], [x - w / 2 - d, y - h + w * 0.6], ...quad([x - w / 2 - d, y - h + w * 0.6], [x - w / 2 - d, y - h - d * 0.5], [x, y - h - w * 0.35 - d], 10), ...quad([x, y - h - w * 0.35 - d], [x + w / 2 + d, y - h - d * 0.5], [x + w / 2 + d, y - h + w * 0.6], 10), [x + w / 2 + d, y + e]];
  shadow(L, lancet(splay + 10, 20), 0.35, 14);
  const deep = lancet(splay, splay * 0.54);
  wash(L, deep, "#8d8c9c", { blots: 10, warm: 0.1, lit: 0.1, dark: 0.14 });
  hatch(L, deep, 0.76, 7, 0.4);
  pen(L, loop(deep), 2.1);
  // the joints of the splay run towards the opening
  for (const t of [0.2, 0.42, 0.64, 0.84]) for (const s of [-1, 1]) pen(L, [[x + s * (w / 2 + splay), y - h * t + 14], [x + s * (w / 2 + 3), y - h * t]], 1.3, { passes: 1, a: 0.8 });
  const sill = [[x - w / 2 - splay - 2, y + splay * 0.54], [x + w / 2 + splay + 2, y + splay * 0.54], [x + w / 2 + 2, y], [x - w / 2 - 2, y]];
  wash(L, sill, "#b9bac6", { blots: 4, warm: 0.1, lit: 0.1, dark: 0.1 });
  pen(L, loop(sill), 1.7);
  const sky = lancet(0, 0);
  L.I.fillStyle = "#000";
  trace(L.I, sky);
  L.I.fill();
  C.save();
  trace(C, sky);
  C.clip();
  const g = C.createLinearGradient(0, y - h, 0, y);
  for (const [t, colour] of [[0, "#5d7dba"], [0.5, "#7f9ccb"], [1, "#c3b3c4"]]) g.addColorStop(t, colour);
  C.fillStyle = g;
  C.fillRect(x - w, y - h - w, w * 2, h + w * 2);
  for (let k = 0; k < 6; k++) puddle(L, x + R.r(-w, w), y - R.r(0, h), w * R.r(0.5, 1), 34, R.pick(["#4a68a4", "#a9badb", "#8795bd"]), 0.35, 7);
  for (let k = 0; k < 7; k++) {
    C.fillStyle = "#fffdf4";
    C.beginPath();
    C.arc(x + R.r(-w / 2, w / 2), y - h * R.r(0.35, 1), R.r(1.4, 2.8), 0, TAU);
    C.fill();
  }
  C.restore();
  pen(L, loop(sky), 2.4);
  if (owl) paintOwl(L, x + 1, y + 4);
}

function paintOwl(L, x, y) {
  const p = (u, v) => [x + u, y + v];
  const body = [p(-15, 0), ...quad(p(-19, -8), p(-25, -40), p(-17, -62), 8), p(-19, -78), p(-9, -72), p(9, -72), p(19, -78), p(17, -62), ...quad(p(17, -62), p(25, -40), p(18, -8), 8), p(14, 0)];
  wash(L, body, "#4b4048", { blots: 5, warm: 0.6, lit: 0.3, dark: 0.3 });
  pen(L, loop(body), 1.9, { wob: 0.4 });
  for (const s of [-1, 1]) {
    wash(L, ring(x + s * 7.5, y - 59, 7, 7.5, 14), "#c9b8a4", { blots: 0, lit: 0.1, dark: 0.1 });
    pen(L, loop(ring(x + s * 7.5, y - 59, 7, 7.5, 14)), 1.2, { passes: 1, wob: 0.2 });
    pen(L, loop(ring(x + s * 6.6, y - 58.5, 2.4, 2.6, 8)), 2.8, { passes: 1, wob: 0, gap: 0 });
    pen(L, quad(p(s * 18, -46), p(s * 15, -20), p(s * 8, -6), 8), 1.5, { passes: 1 });
  }
  pen(L, [p(-2, -53), p(0, -48), p(2, -53)], 1.8, { passes: 1, wob: 0.2 });
  for (let r = 0; r < 4; r++) for (let k = -1; k <= 1; k++) pen(L, [p(k * 8 - 3, -40 + r * 9), p(k * 8, -36 + r * 9), p(k * 8 + 3, -40 + r * 9)], 1, { passes: 1, wob: 0.2 });
  pen(L, [p(-8, 0), p(-7, 5)], 2.2, { passes: 1 });
  pen(L, [p(7, 0), p(8, 5)], 2.2, { passes: 1 });
}

export function paintTower(scale, lit = true) {
  const L = sheet(scale, 401, TOWER.box);
  const { C, R } = L;
  C.fillStyle = "#262637";
  trace(C, [...course(-10, 1930, TOWER.top + 12), ...course(-10, 1930, TOWER.foot - 12).reverse()]);
  C.fill();

  // courses of small stones, narrower towards the sides
  const rows = [66, 82, 74, 88, 70, 84, 78, 90, 72, 80, 76];
  let y = TOWER.top + 76;
  for (const h of rows) {
    let a = -0.98 + R.r(-0.1, 0);
    while (a < 0.98) {
      const next = a + R.r(0.1, 0.2);
      block(L, along(Math.max(-1.05, a)), along(Math.min(1.05, next)), y, Math.min(y + h, TOWER.foot - 60), mix(R.pick(STONES), R.pick(["#5a6284", "#70768e", "#7d7078"]), R.r(0.1, 0.7)));
      a = next;
    }
    y += h;
  }

  slit(L, 356, 640, 58, 300, false);
  slit(L, 700, 920, 58, 300, true);
  slit(L, 1700, 760, 46, 290, false);

  // the opening of the stair
  shadow(L, [...slotTop(66), [SLOT.x1 + 66, SLOT.foot], [SLOT.x0 - 66, SLOT.foot]], 0.55, 18, 0, 6);
  const n = 11;
  for (let k = 0; k < n; k++) {
    const at = (d, i) => {
      const a = Math.PI + (Math.PI * i) / n;
      return [MID + Math.cos(a) * ((SLOT.x1 - SLOT.x0) / 2 + d), SLOT.spring + Math.sin(a) * (SLOT.spring - SLOT.crown + d)];
    };
    const far = k === 5 ? 82 : R.r(56, 68);
    stone(L, [at(far, k), at(far, k + 1), at(0, k + 1), at(0, k)], mix("#a29aa2", R.pick(STONES), R.r(0.2, 0.7)), { plain: true });
  }
  for (const side of [-1, 1]) {
    const edge = side < 0 ? SLOT.x0 : SLOT.x1;
    let jy = SLOT.spring;
    for (let k = 0; jy < SLOT.foot - 4; k++) {
      const h = Math.min([84, 96, 78, 90, 88, 82, 80][k % 7], SLOT.foot - jy);
      const far = edge + side * (k % 2 ? 54 : 88);
      const [a, b] = side < 0 ? [far, edge] : [edge, far];
      stone(L, [[a, jy], [b, jy], [b, jy + h], [a, jy + h]], mix("#a29aa2", R.pick(STONES), R.r(0.2, 0.7)), { plain: k % 2 > 0 });
      jy += h;
    }
  }
  const inner = slotTop(0);
  cut(L, [...inner, [SLOT.x1, SLOT.foot], [SLOT.x0, SLOT.foot]]);
  for (const [a, b, tone] of [[SLOT.x0, SLOT.x0 + 34, "#8f8890"], [SLOT.x1 - 22, SLOT.x1, "#7a7682"]]) {
    const cheek = [[a, SLOT.spring], [b, SLOT.spring + 6], [b, SLOT.foot], [a, SLOT.foot]];
    wash(L, cheek, tone, { blots: 6, lit: 0.1, dark: 0.1 });
    pen(L, loop(cheek), 1.7);
    for (let k = 1; k < 7; k++) pen(L, [[a, SLOT.spring + k * 90], [b, SLOT.spring + k * 90 + 5]], 1.3, { passes: 1 });
  }
  const soffit = [...inner, ...slotTop(-26).map(([x, v]) => [x, v + 8]).reverse()];
  wash(L, soffit, "#77707e", { blots: 8, lit: 0.1, dark: 0.2 });
  pen(L, slotTop(-26).map(([x, v]) => [x, v + 8]), 1.7);
  pen(L, [[SLOT.x0, SLOT.foot], ...inner, [SLOT.x1, SLOT.foot]], 2.4);
  stone(L, [[SLOT.x0 - 92, SLOT.foot - 6], [SLOT.x1 + 92, SLOT.foot - 6], [SLOT.x1 + 84, SLOT.foot + 32], [SLOT.x0 - 84, SLOT.foot + 32]], "#a8a0a6", { plain: true });

  // a moulding at the foot, carried on carved blocks, and the ring of oak that carries the library's floor
  const bandAt = (y0, y1, tone, wide, o) => {
    for (let a = -0.99; a < 0.98; ) {
      const next = Math.min(a + R.r(...wide), 1.0);
      block(L, along(a), along(next), y0, y1, mix(tone, R.pick(STONES), R.r(0.1, 0.5)), { plain: true, ...o });
      a = next;
    }
  };
  for (let a = -0.96; a < 0.98; a += 0.128) {
    const [x0, x1] = [along(a), along(a + 0.052)];
    const b = bend(x0, TOWER.foot - 4);
    const block2 = [[x0, b - 10], [x1, b - 10], [x1 - 2, b + 24], ...quad([x1 - 2, b + 24], [(x0 + x1) / 2, b + 56], [x0 + 2, b + 24], 8)];
    wash(L, block2, "#7d7886", { blots: 3 });
    pen(L, loop(block2), 1.9);
  }
  shadow(L, [...course(-10, 1930, TOWER.foot - 84), ...course(-10, 1930, TOWER.foot - 58).reverse()], 0.5, 9);
  bandAt(TOWER.foot - 62, TOWER.foot - 34, "#928c98", [0.16, 0.26]);
  bandAt(TOWER.foot - 34, TOWER.foot + 4, "#a29ba4", [0.16, 0.26]);

  shadow(L, [...course(-10, 1930, TOWER.top + 60), ...course(-10, 1930, TOWER.top + 104).reverse()], 0.65, 12);
  for (let a = -0.96; a < 0.98; a += 0.104) {
    const [x0, x1] = [along(a), along(a + 0.05)];
    const b = bend(x0, TOWER.top + 58);
    const end = [[x0, b - 8], [x1, b - 8], [x1, b + 34], [x0, b + 34]];
    wash(L, end, "#7a604d", { blots: 3, warm: 0.7 });
    pen(L, loop(end), 1.9);
    pen(L, ring((x0 + x1) / 2, b + 14, (x1 - x0) * 0.26, 10, 11), 1, { passes: 1, a: 0.6 });
  }
  const oak = [...course(-30, 1950, TOWER.top - 2), ...course(-30, 1950, TOWER.top + 62).reverse()];
  wash(L, oak, "#76594a", { blots: 34, warm: 0.7, lit: 0.05, dark: 0.1, size: 1.6 });
  pen(L, loop(oak), 2.3);
  for (let i = 0; i < 60; i++) {
    const x = R.r(0, 1800);
    const v = TOWER.top + R.r(8, 54);
    pen(L, course(x, x + R.r(60, 190), v), 0.9, { passes: 1, a: 0.5, gap: 0.1 });
  }
  for (const a of [-0.62, -0.2, 0.42, 0.78]) {
    const x = along(a);
    pen(L, [[x, bend(x, TOWER.top)], [x + 3, bend(x, TOWER.top + 30)], [x - 4, bend(x, TOWER.top + 30)], [x, bend(x, TOWER.top + 62)]], 1.8, { passes: 1 });
  }

  const done = finish(L, scale);
  light(done, "#3f4668", [
    ...(lit ? [[MID - 30, 560, 700, "#ffba78", 0.95, 1.15]] : []),
    [356, 560, 420, "#a9c0ee", 0.62, 1.1],
    [700, 830, 430, "#a9c0ee", 0.66, 1.1],
    [1700, 680, 340, "#a9c0ee", 0.5, 1.2],
    [960, 60, 1100, "#d59a68", 0.34, 0.24],
  ]);
  // the round wall turns away into the dark
  const c = done.c;
  c.save();
  c.globalCompositeOperation = "source-atop";
  const g = c.createLinearGradient(0, 0, 1920, 0);
  for (const [t, a] of [[0, 0.72], [0.12, 0.34], [0.3, 0.06], [0.72, 0.02], [0.9, 0.34], [1, 0.72]]) g.addColorStop(t, `rgba(13,13,28,${a})`);
  c.fillStyle = g;
  c.fillRect(...TOWER.box);
  c.restore();
  return lit ? done.out : dim(done.out);
}

// ---- the stair itself ----------------------------------------------------------------------------

const PILLAR = 30;
const REACH = 286;
const PER_TURN = 15;
const RISE = 37;
const LEAN = 0.3;
const STEP = TAU / PER_TURN;
const LAMP = [1118, 604, 1.15];

/** The lamplighter walks behind the column and behind the steps on our side of it, once he is higher than the lamp. */
export const BEFORE = [[[MID - PILLAR, 0], [MID + PILLAR, 0], [MID + PILLAR, 560], [MID - PILLAR, 560]]];

/** As on the floor below: it lies over the dark stair when the flame catches. */
export const FLAME = { box: [1008, 457, 220, 220] };

export function paintSpiral(scale, lit = true) {
  const L = sheet(scale, 409, TOWER.well);
  const { C, R } = L;
  const [wx, , ww, wh] = TOWER.well;
  const on = (a, r, h) => [MID + r * Math.cos(a), 1250 - h + LEAN * r * Math.sin(a)];

  // the narrow shaft
  C.fillStyle = "#5c5a6c";
  C.fillRect(...TOWER.well);
  const dip = (x, y) => y - 34 * Math.sqrt(Math.max(0, 1 - ((x - MID) / 330) ** 2));
  for (let y = 10; y < wh + 60; ) {
    const h = R.r(34, 50);
    for (let x = wx - R.r(0, 60); x < wx + ww; ) {
      const w = R.r(44, 92) * (1 - 0.45 * Math.abs((x - MID) / 330));
      stone(L, [[x, dip(x, y)], [x + w, dip(x + w, y)], [x + w, dip(x + w, y + h)], [x, dip(x, y + h)]], mix(R.pick(STONES), "#6e6876", R.r(0, 0.5)), { plain: R() < 0.6, blots: 3 });
      x += w;
    }
    y += h;
  }

  slit(L, 1376, 822, 26, 150, false, 22);

  const total = Math.ceil((wh + 300) / RISE);
  const steps = Array.from({ length: total }, (_, k) => ({ k, a: k * STEP + 2.2, h: k * RISE - 60 }));
  const depth = (s) => Math.sin(s.a + STEP / 2);
  const curve = (a, r, h, n = 4) => Array.from({ length: n + 1 }, (_, i) => on(a + (STEP * i) / n, r, h));

  const step = ({ a, h, k }) => {
    const near = Math.sin(a + STEP / 2) > 0;
    const tone = mix("#8f858d", R.pick(["#7f7889", "#8f7d77", "#716f86"]), R.r(0.2, 0.8));
    // under it, the smooth stone belly of the stair
    const belly = [on(a, PILLAR, h - RISE), ...curve(a, REACH, h - RISE), on(a + STEP, PILLAR, h)];
    if (!near) {
      wash(L, [...curve(a, REACH, h), ...curve(a, REACH, h - RISE - 34).reverse()], mix(tone, "#2a2838", 0.4), { blots: 2 });
    } else {
      wash(L, belly.map(([x, y]) => [x, y + 30]), "#3c3949", { blots: 2 });
      const end = [...curve(a, REACH, h), on(a + STEP, REACH, h - 30), ...curve(a, REACH, h - RISE - 30).reverse()];
      if (k > 20) BEFORE.push(end, [on(a, PILLAR, h), ...curve(a, REACH + 6, h), on(a + STEP, PILLAR, h)]);
      wash(L, end, tone, { blots: 3, lit: 0.1, dark: 0.12 });
      pen(L, loop(end), 1.8, { wob: 0.4 });
    }
    // the riser is seen only on the side that climbs away
    if (Math.cos(a) < 0.12) {
      const riser = [on(a, PILLAR, h), on(a, REACH, h), on(a, REACH, h - RISE - 2), on(a, PILLAR, h - RISE - 2)];
      wash(L, riser, mix(tone, "#4b4658", 0.3), { blots: 3 });
      pen(L, loop(riser), 1.6, { wob: 0.4 });
    }
    const tread = [on(a, PILLAR, h), ...curve(a, REACH + 6, h), on(a + STEP, PILLAR, h)];
    wash(L, tread, mix("#bcb0ac", "#a097a4", R.r(0, 0.9)), { blots: 2, warm: 0.5, lit: 0.25, dark: 0.15 });
    pen(L, loop(tread), 1.9, { wob: 0.4 });
    pen(L, [on(a + 0.05, PILLAR + 24, h - 7), on(a + 0.03, REACH, h - 7)], 1, { passes: 1, a: 0.7 });
    if (k % 2) stones(L, ...on(a + STEP * 0.5, REACH * 0.5, h).map((v) => v - 6), ...on(a + STEP * 0.5, REACH * 0.5, h).map((v) => v + 6), 1, 0.5);
  };

  const back = steps.filter((s) => depth(s) <= 0).sort((p, q) => depth(p) - depth(q) || p.k - q.k);
  const front = steps.filter((s) => depth(s) > 0).sort((p, q) => depth(p) - depth(q) || p.k - q.k);
  back.forEach(step);

  let flame;
  const pillar = [[MID - PILLAR, -20], [MID + PILLAR, -20], [MID + PILLAR, wh + 20], [MID - PILLAR, wh + 20]];
  shadow(L, pillar, 0.5, 14, 26, 0);
  for (let y = -20; y < wh; y += 74) {
    const ring2 = [[MID - PILLAR, y], ...quad([MID - PILLAR, y], [MID, y + 13], [MID + PILLAR, y], 8), [MID + PILLAR, y + 74], ...quad([MID + PILLAR, y + 74], [MID, y + 87], [MID - PILLAR, y + 74], 8)];
    wash(L, ring2, mix("#9c9299", R.pick(STONES), R.r(0.1, 0.6)), { blots: 4, lit: 0.45, dark: 0.55 });
    hatch(L, ring2, 0.66, 5, 0.45);
    pen(L, loop(ring2), 1.8, { wob: 0.4 });
  }
  front.forEach(step);
  {
    // the lamp hangs from an arm on the pillar
    const [x, y, s] = LAMP;
    const top = y - 92 * s - 9;
    pen(L, [[MID - PILLAR + 4, top + 26], ...quad([MID - PILLAR + 4, top + 26], [x + 46, top - 30], [x, top - 6], 12)], 5, { gap: 0, wob: 0.3 });
    pen(L, loop(ring(x, top + 1, 5, 9, 12)), 2, { passes: 1, gap: 0 });
    flame = lantern(L, x, y, s, lit);
  }

  const done = finish(L, scale);
  light(done, "#363a58", [
    ...(lit ? [[...flame, 560, "#ffb870", 1.05], [...flame, 210, "#ffcf8c", 0.6]] : [[...flame, 540, "#6478ac", 0.3]]),
    [1420, 1120, 420, "#8aa0d4", 0.3],
    [1376, 790, 190, "#a9c0ee", 0.6],
    [1300, 40, 420, "#e0a068", 0.4],
  ]);
  if (lit) burn(done.c, flame, LAMP[2]);
  return lit ? done.out : dim(done.out);
}
