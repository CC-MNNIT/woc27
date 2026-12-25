// The castle on its cliff, the bridge, the workshop at the foot of the rock, and the near shore.

import { arc, group, H, hatch, layer, mix, pen, puddle, quad, rgba, stones, TAU, trace, W, wash, WATER } from "./tools.js";
import { chimney, crenels, dropHiddenWindows, gable, lancet, pine, rock, tower, wall, win, windows } from "./buildings.js";

const FAR = "#5f6c8b";
const MID = "#474e6b";
const NEAR = "#383d57";
const SLATE = "#29404f";
const PLUM = "#40325a";
const OX = "#6b3433";
const ROCK = "#3a3f55";
const PINE = "#17222f";

/** Where coloured smoke leaves the workshop chimney, in page units. */
export const smoke = { x: 0, y: 0 };

// ---- mountains --------------------------------------------------------------------------------

function ridge(R, y0, amp, rough) {
  const a = Array.from({ length: 6 }, () => R() * TAU);
  const pts = [];
  for (let x = -60; x <= W + 60; x += 7) {
    const u = x / W;
    let v = 0;
    let k = 0.56;
    let f = 4.3;
    for (let o = 0; o < 6; o++) {
      v += k * (o < 2 ? 0.5 + 0.5 * Math.sin(u * f * 1.7 + a[o]) : 1 - Math.abs(Math.sin(u * f + a[o] + Math.sin(u * 3.1 + o) * 0.7)));
      k *= 0.5;
      f *= 2.13;
    }
    // a pass between the mountains, where the last light comes through
    const pass = 1 - 0.62 * Math.exp(-Math.pow((x - 560) / 210, 2));
    pts.push([x, y0 - amp * v * pass - R.r(-1, 1) * rough]);
  }
  return pts;
}

function range(L, y0, amp, col, foot, lines) {
  const { C, R } = L;
  const p = ridge(R, y0, amp, 1.6);
  const shape = [...p, [W + 60, foot], [-60, foot]];
  C.save();
  trace(C, shape);
  C.clip();
  // Strong at the ridge, thinned with water towards the foot, where the mist lies.
  const g = C.createLinearGradient(0, y0 - amp * 0.9, 0, foot);
  g.addColorStop(0, rgba(col, 0.96));
  g.addColorStop(0.5, rgba(mix(col, "#8f9ab0", 0.35), 0.96));
  g.addColorStop(1, rgba(mix(col, "#a3a9b8", 0.75), 0.96));
  C.fillStyle = g;
  C.fillRect(-60, 0, W + 120, foot);
  C.restore();
  C.save();
  C.globalCompositeOperation = "source-atop";
  for (let i = 3; i < p.length - 3; i++) {
    const [x, y] = p[i];
    if (!(y < p[i - 2][1] && y < p[i + 2][1])) continue;
    // every peak: a shadow side falling to the right, a warm side to the left
    const drop = (y0 - y) * R.r(0.5, 0.95) + 16;
    const down = [[x, y]];
    for (let k = 1; k <= 6; k++) down.push([x + drop * 0.1 * k * R.r(-0.2, 0.7), y + (drop * k) / 6]);
    C.fillStyle = `rgba(20,29,58,${R.r(0.16, 0.34)})`;
    trace(C, [...down, [x + drop * R.r(0.6, 1), y + drop * 0.9], [x + drop * 0.35, y + drop * 0.35]]);
    C.fill();
    C.fillStyle = `rgba(206,160,136,${R.r(0.1, 0.24)})`;
    trace(C, [...down.slice(0, 5), [x - drop * 0.4, y + drop * 0.62], [x - drop * 0.18, y + drop * 0.22]]);
    C.fill();
    if (lines) pen(L, down.slice(0, 5), 1, { a: lines, passes: 1, gap: 0.2 });
  }
  for (let i = 0; i < 26; i++) puddle(L, R.r(0, W), R.r(y0 - amp * 0.5, foot), R.r(40, 170), R.r(16, 50), R.pick(["#2b3b63", "#7b6a80", "#94a0b4"]), 0.16);
  C.restore();
  if (lines) pen(L, p.filter((_, k) => k % 2 === 0), 1.2, { a: lines * 1.3, gap: 0.16, passes: 1, wob: 1.2 });
}

export function paintHills(scale) {
  const L = layer(scale, 77);
  range(L, 690, 330, "#7483a0", 830, 0);
  range(L, 770, 210, "#52638a", 830, 0.32);
  return L;
}

// ---- the castle -------------------------------------------------------------------------------

function body(L) {
  const { C, I } = L;
  // a covered walk between the library tower and its neighbour
  const walk = [[1360, 372], [1360, 346], [1478, 338], [1478, 366], ...arc(1386, 1462, 369, 15).reverse()];
  wash(L, walk, MID, { blots: 5 });
  pen(L, [walk[1], walk[2]], 1.7, { over: 6 });
  pen(L, [walk[3], ...walk.slice(4), walk[0]], 1.6);
  for (let k = 0; k < 5; k++) win(L, 1382 + k * 17, 359 - k * 1.2, 5, 9);
  pen(L, [[1356, 344], [1480, 335]], 1.3, { passes: 1 });
  // far towers, thin with distance
  tower(L, { x: 1120, y: 620, w: 42, top: 366, lean: -16, sway: 5, col: FAR, head: [54, 34], roof: [122, "#4c5f78", -20], wins: [[-6, 420], [7, 474], [0, 356, 8, 16]] });
  tower(L, { x: 1232, y: 620, w: 34, top: 300, lean: 6, sway: -7, col: FAR, roof: [84, "#50597a", 7], wins: [[0, 342], [-5, 398], [6, 440]] });
  tower(L, { x: 1462, y: 620, w: 46, top: 300, lean: 20, sway: -6, col: FAR, head: [62, 38], roof: [150, "#4b5d78", 26], wins: [[-7, 366], [8, 412], [0, 288, 9, 18], [-3, 470]] });
  tower(L, { x: 1548, y: 640, w: 34, top: 420, lean: 9, col: FAR, roof: [104, "#544f70", 12], wins: [[0, 460], [4, 510]] });
  wall(L, 1096, 1572, 640, 478, mix(FAR, MID, 0.5), { top2: 470 });
  for (let k = 0; k < 9; k++) if (k !== 4) win(L, 1128 + k * 48, 520 + (k % 2) * 8, 6.5, 14);

  // the keep, and the library high above it
  wall(L, 1258, 1432, 640, 420, MID);
  for (let r = 0; r < 3; r++) for (let k = 0; k < 4; k++) if (!(r === 1 && k === 2)) win(L, 1282 + k * 41, 462 + r * 46, 7.5, 17);
  tower(L, {
    x: 1338, y: 640, w: 80, top: 252, lean: -20, sway: 15, col: MID, head: [122, 80], roof: [152, SLATE, 40], bands: 3,
    wins: [[-20, 330], [15, 372], [-10, 418, 8, 18], [20, 292], [0, 243, 46, 60, "library"]],
  });
  // turrets hung on its sides, like swallows' nests
  const nest = (x, y, w, h, roof, bend) => {
    const cup = [[x - w / 2, y], [x + w / 2, y], [x + w * 0.2, y + w * 0.9], [x, y + w * 1.15], [x - w * 0.2, y + w * 0.9]];
    wash(L, cup, MID, { blots: 3 });
    pen(L, [cup[0], cup[4], cup[3], cup[2], cup[1]], 1.5);
    tower(L, { x, y: y + 2, w, top: y - h, col: MID, roof: [w * 2.6, roof, bend], bands: 0, wins: [[0, y - h * 0.3, 6, 13]] });
  };
  nest(1383, 310, 25, 40, PLUM, 9);
  nest(1290, 420, 24, 38, OX, -9);

  // the right wing steps down
  tower(L, { x: 1500, y: 660, w: 60, top: 446, lean: 10, sway: -5, col: mix(MID, NEAR, 0.5), head: [78, 42], roof: [128, OX, 24], wins: [[-12, 508], [12, 540], [-16, 436, 8, 19], [6, 436, 8, 19], [-4, 592]] });
  wall(L, 1520, 1644, 690, 556, NEAR, { top2: 584 });
  win(L, 1548, 610);
  win(L, 1576, 618);
  win(L, 1550, 652);
  chimney(L, 1592, 580, 13, 44, "#5b4147", -4);
  tower(L, { x: 1650, y: 706, w: 46, top: 552, lean: 12, sway: 3, col: NEAR, roof: [106, SLATE, 24], wins: [[-7, 598], [8, 634], [-2, 672]] });

  // the duelling hall: a crooked stepped gable faces the lake, and a tired roof sags away behind it
  chimney(L, 1232, 446, 15, 58, "#54404a", 9);
  gable(L, 1128, 1284, 512, 418, SLATE, 13, 14);
  const dormer = [[1196, 492], [1212, 456], [1226, 490], [1222, 504], [1200, 504]];
  wash(L, dormer, PLUM, { blots: 2 });
  pen(L, [...dormer, dormer[0]], 1.4, { passes: 1 });
  win(L, 1211, 502, 8, 15);
  wall(L, 1130, 1284, 664, 514, NEAR, { cren: false, top2: 508 });
  win(L, 1181, 624, 17, 92, "hall");
  win(L, 1230, 612, 30, 64, "hall");
  for (const [bx, w] of [[1205, 7], [1256, 9]]) {
    const p = [[bx - w - 4, 666], [bx - w, 590], [bx - w * 0.6, 524], [bx + w * 0.6, 520], [bx + w, 590], [bx + w + 4, 666]];
    wash(L, p, mix(NEAR, "#8b8078", 0.12), { blots: 2 });
    pen(L, p, 1.5, { passes: 1, wob: 0.7 });
  }
  const steps = [[1038, 666], [1034, 512], [1046, 510], [1045, 482], [1057, 481], [1057, 452], [1069, 451], [1070, 422], [1082, 421], [1084, 398], [1101, 396], [1103, 424], [1115, 424], [1117, 456], [1129, 457], [1130, 488], [1142, 489], [1143, 516], [1155, 517], [1152, 666]];
  wash(L, steps, mix(MID, NEAR, 0.4), { blots: 8 });
  stones(L, 1044, 520, 1064, 654, 16, 0.55);
  stones(L, 1126, 524, 1142, 654, 12, 0.55);
  stones(L, 1066, 456, 1112, 486, 7, 0.55);
  pen(L, steps, 2, { wob: 0.7 });
  pen(L, [[1032, 667], [1156, 667]], 1.5);
  win(L, 1093, 462, 11, 19);
  win(L, 1094, 630, 52, 128, "hall");

  // the round tower where the hall meets the keep
  tower(L, { x: 1312, y: 676, w: 60, top: 506, lean: -8, sway: 4, col: NEAR, head: [84, 40], roof: [128, OX, -26], wins: [[-14, 556], [-18, 495, 8, 18], [2, 494, 8, 19]] });
  wall(L, 1330, 1504, 690, 600, NEAR, { top2: 606 });
  for (let k = 0; k < 4; k++) win(L, 1356 + k * 38, 646, 7.5, 17);

  // the gatehouse, where the bridge arrives
  tower(L, { x: 966, y: 694, w: 38, top: 584, lean: -7, col: NEAR, roof: [92, SLATE, -17], wins: [[0, 626]] });
  tower(L, { x: 1034, y: 690, w: 42, top: 552, lean: 5, sway: -3, col: NEAR, roof: [104, PLUM, 17], wins: [[-3, 596], [6, 640]] });
  wall(L, 976, 1022, 694, 616, NEAR);
  C.fillStyle = "#0b0e19";
  lancet(C, 999, 694, 25, 48);
  C.fill();
  I.fillStyle = "#000";
  lancet(I, 999, 694, 25, 48);
  I.fill();
  I.strokeStyle = "#fff";
  I.lineWidth = 1.7;
  lancet(I, 999, 694, 28, 51);
  I.stroke();
}

/** Old and mended: two stone arches as far as the toll house, and timber trestles where the rest fell down. */
function bridge(L) {
  const { C, R } = L;
  const x0 = 372;
  const x1 = 1050;
  const pier = 664;
  const deck = (x) => 640 - Math.sin(((x - x0) / (x1 - x0)) * Math.PI) * 15 - ((x - x0) / (x1 - x0)) * 6;
  const along = (a, b, n, up = 0) => Array.from({ length: n + 1 }, (_, k) => [a + ((b - a) * k) / n, deck(a + ((b - a) * k) / n) - up]);

  // timber first, so the stone pier overlaps its end
  const wood = "#4b3a3a";
  const stick = (a, b, w) => {
    const dx = b[1] === a[1] ? 0 : w / 2;
    const dy = b[1] === a[1] ? w / 2 : 0;
    const p = [[a[0] - dx, a[1] - dy], [b[0] - dx, b[1] - dy], [b[0] + dx, b[1] + dy], [a[0] + dx, a[1] + dy]];
    wash(L, p, wood, { blots: 1, warm: 0.7, lit: 0.6 });
    pen(L, [...p, p[0]], 1.3, { passes: 1, wob: 0.5 });
  };
  const bents = [744, 806, 872, 930];
  const foot = WATER + 4;
  bents.forEach((x, i) => {
    const top = deck(x) + 10;
    const next = bents[i + 1];
    if (next) {
      const low = deck(next) + 10;
      stick([x + 6, top + 14], [next - 8, i % 2 ? foot - 36 : foot - 62], 3.6);
      if (i !== 1) stick([next - 6, low + 14], [x + 9, foot - 46], 3.6);
    }
    stick([x - 7, top], [x - 14, foot], 6.5);
    stick([x + 7, top], [x + 15, foot], 6.5);
    stick([x - 17, top + 48 + R.r(-6, 6)], [x + 17, top + 48.2 + R.r(-6, 6)], 5);
    stick([x - 20, foot - 48 + R.r(-6, 6)], [x + 20, foot - 47.8 + R.r(-6, 6)], 5);
  });
  // planks, laid unevenly
  for (let x = pier + 20; x < 1024; x += R.r(9, 14)) {
    const y = deck(x) + R.r(-1.6, 1.6);
    const p = [[x, y], [x + 12, y + R.r(-1, 1)], [x + 12, y + 9], [x, y + 9]];
    wash(L, p, mix(wood, "#7b6152", R() * 0.4), { blots: 0, lit: 0.3, dark: 0.25 });
    pen(L, [...p, p[0]], 1.1, { passes: 1, wob: 0.4 });
  }
  for (let x = pier + 40; x < 1010; x += R.r(26, 36)) pen(L, [[x, deck(x)], [x + R.r(-2, 2), deck(x) - R.r(13, 17)]], 1.7, { passes: 1, wob: 0.3 });
  pen(L, along(pier + 20, 1016, 24, 14).map(([x, y]) => [x, y + Math.sin(x * 0.1) * 1.4]), 1.5, { passes: 1 });

  // stone
  const face = along(x0, pier + 34, 40);
  const under = [];
  for (const [a, w, rise] of [[394, 84, 16], [508, 128, 15]]) {
    const crown = deck(a + w / 2) + rise;
    const spring = crown + w * 0.56 + 8;
    under.push([a - 3, foot], [a, spring]);
    for (let q = 1; q < 14; q++) {
      const t = Math.PI - (q / 14) * Math.PI;
      under.push([a + w / 2 + (Math.cos(t) * w) / 2, spring - Math.pow(Math.sin(t), 0.82) * (spring - crown)]);
    }
    under.push([a + w, spring], [a + w + 3, foot]);
  }
  const shape = [...face, [pier + 32, deck(pier) + 40], [pier + 38, foot], ...under.slice().reverse(), [x0, foot]];
  wash(L, shape, NEAR, { blots: 24, lit: 0.34, dark: 0.35 });
  stones(L, 484, 668, 498, 780, 14, 0.65);
  stones(L, 644, 664, 686, 790, 34, 0.65);
  stones(L, 484, 646, 520, 660, 5, 0.6);
  for (const [a, b] of [[478, 508], [636, 702]]) {
    const cutwater = [[a - 6, foot], [a - 3, foot - 30], [(a + b) / 2, foot - 42], [b + 3, foot - 30], [b + 6, foot]];
    wash(L, cutwater, mix(NEAR, ROCK, 0.5), { blots: 2 });
    pen(L, cutwater, 1.6);
  }
  pen(L, under, 1.9);
  pen(L, [[pier + 34, deck(pier)], [pier + 32, deck(pier) + 40], [pier + 38, foot]], 2);
  pen(L, face, 2.1);
  pen(L, face.map(([x, y]) => [x, y + 8]), 1.2, { passes: 1 });
  crenels(L, x0 + 4, pier - 26, deck(x0) - 3, NEAR, 9, 6, deck(pier - 26) - deck(x0));

  // the toll house leans over the join
  const ty = deck(pier) + 3;
  tower(L, { x: pier, y: ty + 4, w: 44, top: ty - 54, lean: 7, col: NEAR, head: [58, 30], roof: [74, OX, 21], bands: 0, wins: [[-10, ty - 66, 8, 16], [10, ty - 66, 8, 16]] });
  for (const c of [C, L.I]) {
    c.fillStyle = c === C ? "#0b0e19" : "#000";
    lancet(c, pier, ty, 22, 36);
    c.fill();
  }
  L.I.strokeStyle = "#fff";
  L.I.lineWidth = 1.5;
  lancet(L.I, pier, ty, 25, 38);
  L.I.stroke();
  for (const lx of [520, 840]) {
    pen(L, [[lx, deck(lx) - 5], [lx + 1, deck(lx) - 28]], 1.7, { passes: 1, wob: 0.2 });
    windows.push({ x: lx + 1, y: deck(lx) - 27, w: 6, h: 9, tilt: 0, room: "lamp" });
  }
}

/** Crooked timber on its own ledge at the waterline, with a jetty. Local units, drawn bigger by its group. */
function workshop(L) {
  const wx = 0;
  const by = 0;
  const wood = "#5b4238";
  const base = [[-52, 20], [-54, -5], [78, -7], [77, 20]];
  wash(L, base, NEAR, { blots: 5 });
  pen(L, base, 1.5);
  stones(L, -48, 0, 54, 10, 14, 0.7);
  const low = [[-46, -4], [-50, -47], [56, -50], [54, -4]];
  wash(L, low, wood, { blots: 7, warm: 0.75 });
  pen(L, [...low, low[0]], 1.8);
  for (const x of [-27, -4, 22, 40]) pen(L, [[x, -5], [x - 1, -47]], 1.5, { passes: 1 });
  pen(L, [[-46, -6], [-27, -46]], 1.3, { passes: 1 });
  pen(L, [[54, -6], [40, -48]], 1.3, { passes: 1 });
  const up = [[-38, -47], [-46, -88], [28, -94], [28, -49]];
  wash(L, up, mix(wood, "#7b6152", 0.3), { blots: 6, warm: 0.75 });
  pen(L, [...up, up[0]], 1.7);
  pen(L, [[-42, -68], [28, -72]], 1.3, { passes: 1 });
  chimney(L, 64, 6, 21, 158, "#6a4642", 7);
  const [sx, sy] = L.at(71, -160);
  smoke.x = sx;
  smoke.y = sy;
  const roof = [[-62, -80], [-36, -122], [-20, -154], [-13, -160], [6, -128], [42, -84], [30, -90], [-40, -84]];
  wash(L, roof, OX, { blots: 5, warm: 0.8, dark: 0.45 });
  hatch(L, roof, 0.45, 4.2, 0.65);
  for (let k = 1; k < 6; k++) pen(L, [[-60 + k * 8, -80 - k * 13], [38 - k * 9, -86 - k * 12]], 0.9, { passes: 1, gap: 0.3, a: 0.6 });
  pen(L, [...roof, roof[0]], 2);
  win(L, wx - 18, by - 57, 17, 22, "workshop");
  win(L, wx + 9, by - 59, 14, 21, "workshop");
  win(L, wx - 37, by - 15, 10, 20, "workshop");
  win(L, wx + 9, by - 14, 17, 25, "workshop");
  win(L, wx + 43, by - 15, 9, 20, "workshop");
  // the water wheel dips into the lake
  const { C, I } = L;
  const [hx, hy] = [-78, 10];
  const spoke = (k, r) => [hx + Math.cos((k / 8) * TAU + 0.2) * r, hy + Math.sin((k / 8) * TAU + 0.2) * r];
  C.strokeStyle = "#5b4238";
  C.lineWidth = 6;
  C.beginPath();
  C.arc(hx, hy, 23, 0, TAU);
  C.stroke();
  C.lineWidth = 3.6;
  for (let k = 0; k < 8; k++) {
    C.beginPath();
    C.moveTo(hx, hy);
    C.lineTo(...spoke(k, 31));
    C.stroke();
  }
  I.fillStyle = "#000";
  for (const r of [26.5, 19.5]) {
    I.strokeStyle = "rgba(255,255,255,.95)";
    I.lineWidth = 1.5;
    I.beginPath();
    I.arc(hx, hy, r, 0, TAU);
    I.stroke();
  }
  for (let k = 0; k < 8; k++) {
    pen(L, [spoke(k, 3), spoke(k, 19)], 1.5, { passes: 1, wob: 0.2 });
    pen(L, [spoke(k - 0.12, 31), spoke(k + 0.12, 31), spoke(k + 0.1, 24)], 1.6, { passes: 1, wob: 0.2 });
  }
  // the jetty
  for (let k = 0; k < 5; k++) pen(L, [[84 + k * 11, 12], [85 + k * 11, 36]], 2.2, { passes: 1, wob: 0.3 });
  const plank = [[74, 8], [136, 10], [136, 15], [74, 14]];
  wash(L, plank, wood, { blots: 3 });
  pen(L, [...plank, plank[0]], 1.4);
}

/** `tall` is the phone version: the workshop tucks in closer, so the castle can be bigger on a narrow screen. */
export function paintCastle(scale, tall = false) {
  const near = tall ? -128 : 0;
  windows.length = 0;
  const L = layer(scale, 2027);
  const { C, R } = L;

  bridge(L);
  wash(L, [[1022, 660], [1024, 596], [1330, 590], [1620, 600], [1622, 660]], NEAR, { blots: 12 });
  group(L, { px: 1340, py: 690, s: 0.84, dx: 6, dy: -64 }, () => body(L));

  // the cliff, carrying the castle well clear of the water
  rock(L, [[1000, 640], [1022, 625], [1070, 612], [1150, 606], [1240, 610], [1330, 618], [1420, 625], [1500, 626], [1580, 632], [1628, 640], [1650, 672], [1662, 706], [1690, 732], [1716, 770], [1732, 800]], WATER + 4, ROCK, { blots: 70 });
  rock(L, [[968, 800], [980, 752], [1002, 716], [1020, 700], [1046, 742], [1070, 800]], WATER + 4, mix(ROCK, "#20263b", 0.4), { blots: 12 });
  // the ledge under the workshop
  rock(L, [[1530, 802], [1544, 782], [1572, 776], [1640, 774], [1722, 774], [1790, 778], [1806, 792], [1818, 803]].map(([x, y]) => [x + near, y]), WATER + 4, mix(ROCK, "#20263b", 0.3), { blots: 14 });
  // the headland where the bridge begins
  rock(L, [[-20, 566], [60, 580], [140, 604], [230, 618], [310, 634], [384, 640], [408, 676], [424, 726], [452, 770], [476, 802]], WATER + 4, mix(ROCK, "#20263b", 0.45), { blots: 60 });

  // steps cut from the workshop up to the castle wall
  let px = 1560 + near;
  let py = 774;
  for (const [qx, qy] of [[1512, 750], [1532, 726], [1478, 702], [1500, 678], [1462, 654], [1474, 628]].map(([x, y]) => [x + near, y])) {
    const m = Math.ceil(Math.abs(qx - px) / 6);
    const p = [[px, py]];
    for (let k = 1; k <= m; k++) p.push([px + ((qx - px) * k) / m, py + ((qy - py) * (k - 1)) / m], [px + ((qx - px) * k) / m, py + ((qy - py) * k) / m]);
    C.strokeStyle = "rgba(150,126,120,.6)";
    C.lineWidth = 6;
    C.beginPath();
    p.forEach((q, k) => (k ? C.lineTo(q[0], q[1] + 2) : C.moveTo(q[0], q[1] + 2)));
    C.stroke();
    pen(L, p, 1.2, { passes: 1, wob: 0.2, gap: 0 });
    px = qx;
    py = qy;
  }
  group(L, { px: 0, py: 0, s: 1.26, dx: 1694 + near, dy: 764 }, () => workshop(L));

  for (const [x, y, h] of [[1636, 648, 40], ...(tall ? [[1690, 742, 46], [1704, 758, 36]] : []), [1052, 624, 30], [1040, 628, 40]]) pine(L, x, y, h, PINE);
  for (let k = 0; k < 64; k++) {
    const x = R.r(-14, 366);
    pine(L, x, 574 + x * 0.17 + R.r(0, 24), R.r(48, 122) * (1 - x / 720), PINE);
  }
  // where rock meets water: a dark, broken wet edge
  for (let x = -10; x < 1834; x += 5) {
    if (x > 480 && x < 964) continue;
    C.fillStyle = `rgba(9,12,24,${R.r(0.25, 0.6)})`;
    C.beginPath();
    C.ellipse(x, WATER - 1 + R.r(-2, 2), R.r(5, 14), R.r(2, 5), 0, 0, TAU);
    C.fill();
  }
  dropHiddenWindows(L, scale);
  return L;
}

// ---- near shore and boat ----------------------------------------------------------------------

export function paintFront(scale) {
  const L = layer(scale, 9);
  const { C, R } = L;
  const bank = (x0, x1, y0, y1, reeds) => {
    const t = [];
    for (let k = 0; k <= 34; k++) {
      const u = k / 34;
      t.push([x0 + (x1 - x0) * u, y0 + (y1 - y0) * u * u - Math.sin(u * 9) * 5 + R.r(-4, 4)]);
    }
    wash(L, [[x0, H + 20], ...t, [x1, H + 20]], "#10141f", { blots: 0, lit: 0.03, dark: 0.3 });
    pen(L, t, 2.2);
    for (let k = 0; k < reeds; k++) {
      const u = Math.pow(R(), 1.35);
      const q = t[Math.floor(u * 34)];
      const hh = R.r(34, 150) * (1 - u * 0.7);
      const b = R.gauss() * 24 + 6;
      const tip = [q[0] + b, q[1] - hh];
      const p = quad([q[0], q[1] + 12], [q[0] + b * 0.1, q[1] - hh * 0.65], tip, 9);
      C.strokeStyle = rgba(R() < 0.3 ? "#2d3a3b" : "#10141f", 0.92);
      C.lineCap = "round";
      for (let j = 1; j < p.length; j++) {
        C.lineWidth = 3.4 * (1 - j / 11);
        C.beginPath();
        C.moveTo(...p[j - 1]);
        C.lineTo(...p[j]);
        C.stroke();
      }
      if (R() < 0.2) {
        C.lineWidth = 6.5;
        C.strokeStyle = "#35252a";
        C.beginPath();
        C.moveTo(...p[8]);
        C.lineTo(...p[6]);
        C.stroke();
      }
      if (R() < 0.45) pen(L, p, 1, { passes: 1, a: 0.6 });
    }
  };
  bank(-20, 520, 1000, 1104, 110);
  bank(1950, 1400, 978, 1106, 120);
  return L;
}

/** A small boat at (x, y), y being its waterline. Returns where its lantern hangs. */
export function paintBoat(L, x, y, s) {
  let lantern;
  group(L, { px: 0, py: 0, s, dx: x, dy: y }, () => {
    // a hooded ferryman standing at the stern, leaning on a long pole
    const pole = [[-20, -122], [8, 34]];
    pen(L, pole, 2.4, { passes: 1, gap: 0 });
    const cloak = [[-62, -8], [-60, -36], [-55, -62], [-48, -72], [-51, -80], [-47, -91], [-35, -101], [-32, -90], [-34, -78], [-37, -72], [-29, -63], [-16, -67], [-14, -61], [-27, -52], [-27, -30], [-23, -8]];
    wash(L, cloak, "#1c2033", { blots: 2, warm: 0, lit: 0.5 });
    pen(L, [...cloak, cloak[0]], 1.7);
    pen(L, quad([-46, -66], [-49, -36], [-45, -10]), 1.1, { passes: 1 });
    pen(L, quad([-38, -60], [-36, -34], [-34, -10]), 1.1, { passes: 1 });
    L.C.fillStyle = "#07090f";
    L.C.beginPath();
    L.C.ellipse(-37, -83, 4, 6, 0.3, 0, TAU);
    L.C.fill();
    const hull = [...quad([-84, -20], [-30, -4], [4, -5]), ...quad([4, -5], [54, -5], [88, -26]), ...quad([88, -26], [72, 10], [40, 11], 8), ...quad([40, 11], [-60, 14], [-84, -20], 8)];
    wash(L, hull, "#33262b", { blots: 6, warm: 0.7, lit: 0.6 });
    pen(L, [...hull, hull[0]], 1.9);
    pen(L, [...quad([-78, -13], [-28, 3], [6, 2]), ...quad([6, 2], [52, 1], [82, -17])], 1.1, { passes: 1 });
    pen(L, quad([80, -20], [92, -52], [76, -70]), 2, { passes: 1 });
    pen(L, [[76, -70], [72, -62]], 1.3, { passes: 1 });
    const [lx, ly] = L.at(72, -46);
    lantern = [lx, ly];
    windows.push({ x: lx, y: ly, w: 10 * s, h: 16 * s, tilt: 0, room: "lamp" });
    L.I.strokeStyle = "#fff";
    L.I.lineWidth = 1.4;
    L.I.strokeRect(66, -63, 12, 18);
  });
  return lantern;
}
