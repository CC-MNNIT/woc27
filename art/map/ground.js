// Where everything is on the map: the road, the ten spots a stop can have, and the space kept free for its words.
// Two maps: a wide one for laptops and a tall one for phones. Everything here is in map units.

import { rng } from "../castle/tools.js";

/**
 * `foot` is where the drawing of a place stands, `at` the point of the road beside it, and `words` the box for its text:
 * x, y (top), width, and which side the text is aligned to. `along` is where a note is written instead.
 */
export const WIDE = {
  name: "wide",
  w: 1600,
  h: 1300,
  frame: 40,
  view: [70, 54, 344, 193.5],
  road: [
    [42, 486], [104, 446], [178, 424], [260, 432], [336, 446], [420, 402], [500, 384], [580, 398], [680, 438], [770, 420], [850, 396], [940, 410], [1026, 444], [1100, 408],
    [1200, 384], [1330, 388], [1448, 440], [1500, 536], [1444, 634], [1310, 676], [1220, 656], [1150, 640], [1030, 668], [960, 706], [880, 700], [790, 660], [700, 638],
    [630, 652], [560, 678], [480, 676], [400, 648], [320, 660], [250, 694], [140, 742], [92, 836], [138, 926], [204, 982], [300, 1040], [392, 1058], [470, 1056], [620, 1046], [770, 1050], [872, 1056], [904, 1050],
  ],
  river: [[1052, 268], [1010, 316], [1034, 380], [1026, 446], [1002, 506], [1040, 560], [1052, 610], [1030, 668], [1040, 740], [1036, 810], [980, 880], [950, 960]],
  spots: [
    { foot: [178, 402], at: [178, 424], words: [72, 480, 260, "left"] },
    { foot: [500, 362], at: [500, 384], words: [374, 438, 270, "center"] },
    { foot: [846, 374], at: [850, 396], words: [711, 446, 270, "center"], along: [712, 318, 276] },
    { foot: [1200, 364], at: [1200, 386], words: [1092, 422, 260, "center"] },
    { foot: [1156, 618], at: [1150, 640], words: [1250, 530, 190, "left"] },
    { foot: [880, 676], at: [880, 700], words: [742, 734, 270, "center"] },
    { foot: [600, 647], at: [600, 663], words: [455, 704, 270, "center"] },
    { foot: [228, 662], at: [250, 694], words: [186, 734, 240, "left"] },
    { foot: [262, 962], at: [180, 962], words: [358, 846, 200, "left"] },
    { at: [880, 1054], words: [1350, 956, 204, "left"] },
  ],
  // The road is inked in stretches: x, y, width, height, which way the pen goes, and where on the road it starts and stops.
  strokes: [
    { box: [30, 350, 1370, 130], way: "right", ends: [[42, 486], [1400, 416]] },
    { box: [1400, 370, 130, 285], way: "down", ends: [[1400, 416], [1400, 650]] },
    { box: [146, 600, 1254, 145], way: "left", ends: [[1400, 650], [146, 738]] },
    { box: [60, 700, 86, 262], way: "down", ends: [[146, 738], [146, 932]] },
    { box: [146, 890, 254, 190], way: "right", ends: [[146, 932], [400, 1058]] },
  ],
  bridge: { box: [330, 880, 546, 380], way: "right", ends: [[400, 1058], [876, 1054]] },
  keep: [876, 660, 574, 600],
  // The country is drawn a piece at a time, when the pen comes by: x, y, width, height, and the point of the road it waits for.
  // Together they cover the sheet, and no line between two of them runs through a drawing.
  land: [
    [0, 0, 440, 415, 300, 440], [440, 0, 320, 415, 600, 402], [760, 0, 670, 283, 850, 396], [760, 283, 230, 132, 850, 396], [990, 283, 250, 132, 990, 430], [1430, 0, 170, 283, 1330, 388], [1240, 283, 360, 132, 1330, 388],
    [1480, 415, 120, 325, 1480, 480], [1120, 415, 360, 240, 1444, 634], [850, 415, 270, 240, 1030, 668], [560, 415, 290, 240, 700, 638], [300, 415, 260, 240, 480, 676], [0, 415, 300, 320, 250, 694],
    [1285, 740, 315, 185, 1310, 676], [1285, 655, 195, 85, 1310, 676], [920, 655, 365, 245, 960, 706], [540, 655, 380, 245, 560, 678], [300, 655, 240, 245, 400, 648], [0, 735, 300, 165, 140, 742],
    [0, 900, 340, 400, 138, 926], [340, 900, 945, 400, 250, 1012], [1285, 925, 315, 375, 250, 1012],
  ],
};

const left = (y) => ({ foot: [150, y], at: [292, y - 60], words: [340, y - 150, 350, "left"], along: [340, y - 130, 350] });
const right = (y) => ({ foot: [600, y], at: [458, y - 60], words: [60, y - 150, 350, "right"], along: [60, y - 130, 350] });

/** The seven spots in the middle of the phone map lie on the bends of the road, right and left in turn. */
const BENDS = Array.from({ length: 8 }, (_, i) => 1030 + i * 285);

export const TALL = {
  name: "tall",
  w: 750,
  h: 3960,
  frame: 26,
  view: [246, 312, 416, 234],
  road: [
    [28, 742], [90, 736], [200, 728], [292, 742], [340, 800], [430, 862],
    ...BENDS.flatMap((y, i) => (i % 2 ? [[300, y - 130], [290, y - 60], [298, y + 6], [352, y + 78]] : [[450, y - 130], [460, y - 60], [450, y + 6], [392, y + 78]])),
    [250, 3170], [130, 3228], [78, 3310], [74, 3400], [116, 3470], [200, 3482], [280, 3480], [312, 3478],
  ].filter(([x, y]) => x !== 352 || y !== BENDS[7] + 78), // after the last bend it turns to the lake instead
  spots: [
    { foot: [170, 700], at: [186, 728], words: [340, 560, 350, "left"] },
    ...BENDS.map((y, i) => (i % 2 ? left(y) : right(y))),
    { at: [300, 3479], words: [60, 3684, 340, "left"] },
  ],
  strokes: [
    { box: [20, 680, 340, 110], way: "right" },
    { box: [40, 790, 470, 2680], way: "down" },
  ],
  bridge: { box: [40, 3250, 215, 510], way: "right", ends: [[116, 3420], [250, 3482]] },
  keep: [255, 3120, 495, 640],
  land: [
    [0, 0, 750, 640], [0, 640, 375, 255], [375, 640, 375, 255],
    ...BENDS.flatMap((y, i) => [[0, y - 135, 375, i < 7 ? 285 : 335], [375, y - 135, 375, i < 7 ? 285 : 335]]),
    [0, 3225, 750, 735],
  ],
};

/** A smooth line through points, as [x, y, angle] every unit or so. */
export function smooth(points) {
  const out = [];
  for (let i = 0; i < points.length - 1; i++) {
    const [a, b, c, d] = [points[Math.max(0, i - 1)], points[i], points[i + 1], points[Math.min(points.length - 1, i + 2)]];
    const n = Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]));
    for (let k = 0; k < n; k++) {
      const t = k / n;
      const on = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t);
      out.push([on(0), on(1)]);
    }
  }
  out.push(points[points.length - 1]);
  return out.map((p, i) => {
    const [q, r] = [out[Math.max(0, i - 4)], out[Math.min(out.length - 1, i + 4)]];
    return [p[0], p[1], Math.atan2(r[1] - q[1], r[0] - q[0])];
  });
}

const STEP = { wide: 24, tall: 34 };
const APART = { wide: 6.5, tall: 9 };

/** Footprints along the road, left and right in turn: x, y and the turn in degrees (0 is up the page). */
export function footprints(map) {
  const R = rng(12);
  const line = smooth(map.road);
  const prints = [];
  let walked = STEP[map.name] / 2;
  for (let i = 1; i < line.length; i++) {
    walked += Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]);
    if (walked < STEP[map.name]) continue;
    walked -= STEP[map.name];
    const [x, y, turn] = line[i];
    const side = (prints.length % 2 ? 1 : -1) * APART[map.name];
    prints.push([x - Math.sin(turn) * side + R.r(-1, 1), y + Math.cos(turn) * side + R.r(-1, 1), (turn * 180) / Math.PI + 90 + side * 0.9 + R.r(-4, 4)].map(Math.round));
  }
  return prints;
}

/** How far along the road a point is, from 0 to 1. */
export function along(map, [x, y]) {
  const line = smooth(map.road);
  const far = line.map((p) => Math.hypot(p[0] - x, p[1] - y));
  return far.indexOf(Math.min(...far)) / (line.length - 1);
}

/** How many footprints it takes to reach a point of the road. */
export function stepsTo(prints, [x, y]) {
  let best = 0;
  prints.forEach((p, i) => {
    if (Math.hypot(p[0] - x, p[1] - y) < Math.hypot(prints[best][0] - x, prints[best][1] - y)) best = i;
  });
  return best + 1;
}
