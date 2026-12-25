// Puts the two maps together: the wide one for laptops, the tall one for phones.
// The site draws them as you scroll, so each comes in parts that lie on top of each other: SHEET, LAND, ROAD and CASTLE.

import { rng } from "../castle/tools.js";
import { smooth, TALL, WIDE } from "./ground.js";
import { bird, boat, bridge, castle, chapel, compass, crossing, field, frame, hill, house, peak, ripples, river, road, serpent, tint, toll, tree, trim, tuft, water, wood } from "./land.js";
import { layer } from "./sheet.js";

/** Where nothing may be drawn: the words, the places and the road. */
function keepClear(map, title) {
  const tall = map.name === "tall";
  const boxes = [title];
  for (const { words, foot } of map.spots) {
    boxes.push([words[0] - 10, words[1] - 8, words[2] + 20, tall ? 134 : 112]);
    if (foot) boxes.push(tall ? [foot[0] - 112, foot[1] - 200, 224, 214] : [foot[0] - 88, foot[1] - 146, 176, 158]);
  }
  const line = smooth(map.road).filter((_, i) => i % 8 === 0);
  return (x, y, r = 0) =>
    boxes.every(([bx, by, w, h]) => x < bx - r || x > bx + w + r || y < by || y > by + h + r) && line.every((p) => Math.hypot(p[0] - x, p[1] - y) > 20 + r);
}

/** Pines in loose clumps, wherever there is room. */
function grove(L, clear, x, y, rx, ry, n, h) {
  const R = L.R;
  const spots = [];
  for (let i = 0; i < n * 6 && spots.length < n; i++) {
    const a = R() * 6.283;
    const k = Math.sqrt(R());
    const p = [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k];
    if (clear(p[0], p[1], 12) && clear(p[0], p[1] - h, 6) && spots.every((q) => Math.hypot(q[0] - p[0], (q[1] - p[1]) * 1.8) > h * 0.34)) spots.push(p);
  }
  if (spots.length) tint(L, x, y, rx * 0.9, ry * 0.8, "#7c8a6a", 0.22);
  wood(L, spots, h);
}

function grass(L, clear, n, s) {
  for (let i = 0; i < n; i++) {
    const [x, y] = [L.R.r(60, L.w - 60), L.R.r(60, L.h - 60)];
    if (clear(x, y, 6)) tuft(L, x, y, s * L.R.r(0.6, 1));
  }
}

export const [SHEET, LAND, ROAD, CASTLE] = [1, 2, 3, 4];

/** Paints everything up to a part. Each part has its own chance, so it looks the same whether or not the others are there. */
const parts = (L, upTo, seed) => (part, paint) => {
  L.R = rng(seed + part * 31);
  if (part <= upTo) paint();
};

/** The castle's rock is an island in the lake. Before the castle is there, neither is the island, or it would be a hole in the water. */
const lakeOf = (L, upTo) => (shore, rock, options) => {
  L.R = rng(5);
  water(L, upTo < CASTLE ? [shore] : [shore, rock], options);
  L.R = rng(6);
};

export function paintWide(scale, upTo = CASTLE) {
  const L = layer(WIDE.w, WIDE.h, scale, 407);
  const on = parts(L, upTo, 407);
  const lake = lakeOf(L, upTo);
  const dry = keepClear(WIDE, [60, 40, 690, 220]);
  const stream = smooth(WIDE.river);
  const inLake = (x, y) => y > 890 && x > 350 && !(x > 1410 && y < 1160);
  const inHills = (x, y) => y < 290 && x > 740;
  const clear = (x, y, r = 0) => dry(x, y, r) && !inLake(x, y) && !inHills(x, y) && stream.every((p, i) => i % 9 || Math.hypot(p[0] - x, p[1] - y) > 16 + r);
  const line = smooth(WIDE.road);
  // broad tints first: the high ground, the moor, the plain
  on(SHEET, () => {
    for (const [x, y, rx, ry, col, a] of [[1100, 200, 460, 120, "#7f879c", 0.34], [400, 560, 380, 110, "#8f8258", 0.24], [1230, 560, 330, 110, "#a07c50", 0.26], [220, 920, 220, 190, "#8f8258", 0.26], [1480, 860, 170, 230, "#8f8258", 0.28], [640, 830, 330, 90, "#a07c50", 0.24], [330, 330, 260, 80, "#a07c50", 0.18]]) tint(L, x, y, rx, ry, col, a);
    compass(L, 1466, 172, 104);
    frame(L, WIDE.frame, 34, 9);
  });

  on(LAND, () => {
    const shore = [[372, 1500], [352, 1236], [376, 1172], [356, 1112], [404, 1068], [420, 1004], [476, 950], [566, 914], [668, 904], [770, 912], [850, 930], [930, 948], [1100, 980], [1396, 1090], [1424, 1160], [1494, 1190], [1580, 1180], [1760, 1200], [1760, 1500]];
    const rock = [[868, 1158], [876, 1100], [900, 1060], [1320, 1060], [1350, 1120], [1364, 1160], [1200, 1166], [1000, 1164]];
    lake(shore, rock);
    river(L, stream, 7, 22);

    for (const [x, y, w, h] of [[826, 214, 150, 100], [950, 196, 190, 134], [1262, 190, 180, 122], [1098, 208, 220, 156], [890, 244, 130, 72], [1196, 246, 150, 84], [1000, 258, 136, 66], [1330, 250, 120, 66], [1100, 266, 120, 48]]) peak(L, x, y, w, h);
    for (const [x, y, w, h] of [
      [742, 556, 130, 42], [756, 588, 100, 32], [378, 552, 150, 46], [412, 584, 116, 34], [960, 596, 90, 26], [1400, 742, 200, 52], [1494, 718, 170, 60], [86, 590, 96, 42], [640, 868, 190, 48], [744, 884, 150, 40],
      [476, 812, 120, 30], [326, 344, 140, 42], [1410, 330, 170, 44], [1500, 350, 130, 36], [150, 1190, 170, 46], [240, 1212, 150, 40], [980, 836, 90, 26],
    ]) hill(L, x, y, w, h);

    field(L, [[84, 1068], [170, 1056], [178, 1104], [92, 1118]], 0.1);
    field(L, [[182, 1056], [252, 1068], [250, 1116], [188, 1106]], 1.3);
    field(L, [[1404, 1102], [1462, 1098], [1476, 1132], [1430, 1142]], 1.2);
    field(L, [[1472, 1096], [1546, 1100], [1548, 1136], [1486, 1134]], 0.1);
    field(L, [[1290, 700], [1330, 694], [1338, 716], [1296, 722]], 0.4);

    grove(L, clear, 1400, 344, 150, 44, 20, 44);
    grove(L, clear, 336, 340, 74, 50, 14, 42);
    grove(L, clear, 630, 330, 50, 40, 8, 42);
    grove(L, clear, 1070, 330, 30, 24, 5, 38);
    grove(L, clear, 950, 560, 46, 60, 12, 44);
    grove(L, clear, 660, 590, 90, 30, 9, 40);
    grove(L, clear, 430, 600, 40, 30, 6, 40);
    grove(L, clear, 160, 570, 60, 30, 8, 40);
    grove(L, clear, 590, 850, 80, 30, 12, 42);
    grove(L, clear, 1530, 640, 36, 90, 14, 44);
    grove(L, clear, 170, 1240, 110, 30, 18, 44);
    grove(L, clear, 320, 1140, 24, 50, 6, 40);
    grove(L, clear, 860, 878, 90, 30, 14, 40);
    grove(L, clear, 1450, 1164, 60, 16, 5, 34);
    grove(L, clear, 66, 660, 20, 60, 6, 40);
    grove(L, clear, 180, 810, 60, 30, 6, 40);
    grove(L, clear, 420, 812, 40, 20, 4, 38);

    // the village, on the hill behind the castle
    for (const [x, y, s, roof, flip] of [[1452, 812, 0.86, "#7d3f3b", 1], [1524, 820, 0.8, "#3a5273", -1], [1408, 844, 0.86, "#3a5273", -1], [1482, 860, 0.92, "#7d3f3b", 1], [1528, 880, 0.84, "#7d3f3b", -1], [1432, 890, 0.86, "#7d3f3b", 1]]) house(L, x, y, s, roof, flip);
    chapel(L, 1490, 794, 0.9);
    for (const [x, y, r] of [[1386, 890, 9], [1548, 900, 10], [1464, 906, 8]]) tree(L, x, y, r);

    boat(L, 520, 1228, 0.86);
    serpent(L, 800, 1246, 0.9);
    ripples(L, 640, 990, 6);
    ripples(L, 1040, 1236, 7);
    ripples(L, 690, 1190, 5);
    for (const [x, y] of [[700, 270], [728, 256], [748, 278]]) bird(L, x - 14, y, 1);
    grass(L, clear, 130, 0.8);
  });

  on(ROAD, () => {
    road(L, line, 22, ([x, y]) => x > 392 && y > 1000);
    crossing(L, 1026, 442, 48, 26);
    crossing(L, 1032, 664, 50, 26);
  });

  on(CASTLE, () => {
    bridge(L, { x0: 394, x1: 880, join: 628, y: 1052, foot: 1152, arches: [[416, 74], [508, 92]], bents: [690, 748, 806, 850] });
    toll(L, 628, 1052);
    castle(L, 1118, 1056, 0.88, 128);
  });
  trim(L, WIDE.frame);
  return L;
}

export function paintTall(scale, upTo = CASTLE) {
  const L = layer(TALL.w, TALL.h, scale, 408);
  const on = parts(L, upTo, 408);
  const lake = lakeOf(L, upTo);
  const dry = keepClear(TALL, [40, 60, 670, 600]);
  const clear = (x, y, r = 0) => dry(x, y, r) && y < 3360 && !(x > 330 && y > 3090);
  const line = smooth(TALL.road);
  const R = rng(8);
  on(SHEET, () => {
    for (let i = 0; i < 17; i++) tint(L, R.r(80, 670), 780 + i * 150, R.r(160, 300), R.r(60, 120), R.pick(["#8f8258", "#a07c50", "#7f879c"]), 0.27);
    compass(L, 596, 3770, 112);
    frame(L, TALL.frame, 42, 9);
  });

  on(LAND, () => {
    const rock = [[256, 3600], [262, 3520], [290, 3490], [900, 3490], [900, 3604], [500, 3606]];
    lake([[-300, 3500], [60, 3500], [104, 3512], [150, 3440], [210, 3396], [320, 3380], [500, 3380], [1000, 3400], [1000, 4300], [-300, 4300]], rock, { reach: 90, lines: 5, gap: 11 });

    TALL.spots.slice(1, 9).forEach(({ foot }, i) => {
      // behind each place the country is a little different
      const x = foot[0];
      const y = foot[1] + 74;
      const out = x > 375 ? 1 : -1;
      if (i % 3 === 2) {
        field(L, [[x - 96, y - 40], [x - 8, y - 46], [x - 2, y - 4], [x - 90, y + 6]], 0.12);
        field(L, [[x + 6, y - 46], [x + 84, y - 38], [x + 80, y + 2], [x + 10, y - 4]], 1.3);
      } else if (i < 7) {
        hill(L, x + out * 20, y - 12, 190, 52);
        if (i % 3 === 0) hill(L, x - out * 44, y + 8, 130, 38);
      }
      if (i % 3 !== 2) grove(L, clear, x + out * 30, y - 4, 110, 44, 9, 48);
      grove(L, clear, 750 - x + out * -40, foot[1] + 4, 90, 40, 7, 46);
  });
  grove(L, clear, 640, 780, 90, 60, 14, 48);
  grove(L, clear, 80, 830, 60, 60, 9, 48);
  grove(L, clear, 180, 3300, 60, 70, 9, 48);

  boat(L, 408, 3872, 1);
  ripples(L, 430, 3700, 5, 1.2);
  ripples(L, 180, 3870, 6, 1.2);
  grass(L, clear, 170, 1.1);
  });

  on(ROAD, () => road(L, line, 34, ([x, y]) => x > 96 && y > 3440));

  on(CASTLE, () => {
    bridge(L, { x0: 98, x1: 290, join: 196, y: 3480, foot: 3592, arches: [[114, 62]], bents: [232, 268], wide: 30 });
    toll(L, 196, 3480);
    castle(L, 504, 3486, 0.86, 142);
  });
  trim(L, TALL.frame);
  return L;
}
