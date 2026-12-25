// The night above the village: the sky, and the hill with the castle, small and far up on its rock. The road to the gate
// has a lamp at each turn; the page lights them one after another, so they are not in these pictures.

import { canvas, layer, pen, puddle, rgba, rng, TAU, trace, wash } from "../castle/tools.js";
import { pine } from "../castle/buildings.js";
import { paintCastle } from "../castle/castle.js";
import { paintLights } from "../castle/lights.js";
import { finished, sketch } from "./tools.js";

const [W, H] = [1920, 900];

/** `part` is "ink" for the sketch. The moon and the stars are bare paper in both. */
export const paintSky = (part) => (scale) => {
  const ink = part === "ink";
  const air = layer(Math.max(1, scale), 801);
  const { C, R } = air;
  const g = C.createLinearGradient(0, 0, 0, H);
  for (const [t, col] of [[0, "#19203e"], [0.35, "#24345a"], [0.62, "#3a4f74"], [0.82, "#56637f"], [1, "#4a5674"]]) g.addColorStop(t, col);
  C.fillStyle = g;
  C.fillRect(0, 0, W, 1080);
  for (let k = 0; k < 46; k++) {
    const y = R.r(-20, 700);
    puddle(air, R.r(-60, W + 60), y, R.r(120, 330), R.r(18, 64), y < 330 ? R.pick(["#121830", "#31476f", "#1c2748", "#3b4a72"]) : R.pick(["#2c3f64", "#6c738c", "#4d5b7c", "#776d86"]), R.r(0.2, 0.45));
  }
  const look = [scale, { edge: 0.6, loose: 3 }, { view: [0, 0, W, H], grain: 0.6 }];
  const back = ink ? sketch(air, "#1f2849", ...look) : finished(air, ...look);

  const near = layer(Math.max(1, scale), 811);
  const N = near.R;
  const hill = [];
  for (let x = -40; x <= W + 40; x += 24) hill.push([x, 716 - 74 * Math.exp(-(((x - 190) / 380) ** 2)) - 52 * Math.exp(-(((x - 1780) / 330) ** 2)) + Math.sin(x * 0.013) * 9 + N.r(-4, 4)]);
  wash(near, [...hill, [W + 40, 960], [-40, 960]], "#26304c", { blots: 0, lit: 0.06, dark: 0.16 });
  near.C.save();
  near.C.globalCompositeOperation = "source-atop";
  for (let k = 0; k < 50; k++) puddle(near, N.r(0, W), N.r(640, 900), N.r(90, 260), N.r(10, 34), N.pick(["#1a2340", "#3a4260", "#2f3a4c", "#3c3654"]), 0.4);
  near.C.restore();
  pen(near, hill, 1.8);
  const ground = (x) => hill.reduce((m, p) => (Math.abs(p[0] - x) < Math.abs(m[0] - x) ? p : m))[1];
  for (let k = 0; k < 170; k++) {
    const x = N.r(-10, W + 10);
    if (Math.sin(x * 0.011 + 1) < N.r(-1.1, 0.5)) continue; // they grow in clumps
    pine(near, x, ground(x) + N.r(2, 90), N.r(36, 98), "#17223a");
  }
  const closer = [scale, { edge: 1, loose: 0.8 }, { view: [0, 0, W, H], grain: 0.6 }];
  const front = ink ? sketch(near, "#252f50", ...closer) : finished(near, ...closer);

  const out = canvas(W * scale, H * scale);
  const o = out.getContext("2d");
  o.drawImage(back, 0, 0);
  o.scale(scale, scale);
  const S = rng(821);
  o.fillStyle = "#efe4cd";
  for (let k = 0; k < 110; k++) {
    o.globalAlpha = S.r(0.35, 0.95) * (ink ? 0.6 : 1);
    o.beginPath();
    o.arc(S.r(30, W - 30), S.r(20, 420), S.r(0.7, 2), 0, TAU);
    o.fill();
  }
  o.globalAlpha = 1;
  const m = [930, 190];
  const halo = o.createRadialGradient(...m, 40, ...m, 190);
  halo.addColorStop(0, `rgba(206,200,196,${ink ? 0.16 : 0.34})`);
  halo.addColorStop(1, "rgba(206,200,196,0)");
  o.fillStyle = halo;
  o.fillRect(m[0] - 200, m[1] - 200, 400, 400);
  o.fillStyle = ink ? "#c3c2c4" : "#ebe0c9";
  trace(o, Array.from({ length: 60 }, (_, k) => [m[0] + Math.cos((k / 60) * TAU) * (44 + S.r(-0.7, 0.7)), m[1] + Math.sin((k / 60) * TAU) * (44 + S.r(-0.7, 0.7))]));
  o.fill();
  for (const [x, y, r] of [[-12, 8, 20], [14, -12, 15], [10, 18, 11]]) {
    o.fillStyle = "rgba(140,136,150,.13)";
    o.beginPath();
    o.ellipse(m[0] + x, m[1] + y, r, r * 0.7, 0.4, 0, TAU);
    o.fill();
  }
  o.drawImage(front, 0, 0, W, H);
  // darker towards the street
  const low = o.createLinearGradient(0, 700, 0, H);
  low.addColorStop(0, "rgba(27,34,64,0)");
  low.addColorStop(1, "rgba(27,34,64,.9)");
  o.fillStyle = low;
  o.fillRect(0, 700, W, 200);
  return out;
};

// ---- the hill and the castle -----------------------------------------------------------------------

/** x and y in the big painting's units; the picture is this window on them. */
export const HILL = { x: 700, y: 20, w: 1300, h: 1050 };
/** The turns of the road, from the street to the gate. The page has the same list: `turns` in lib/street.ts */
const ROAD = [[1120, 790], [1330, 736], [1180, 690], [1400, 640], [1270, 596], [1390, 556], [1330, 516], [1352, 486]];

/** `part`: "ink", "wash" or "windows", the castle's light alone. */
export const paintHill = (part) => (scale) => {
  const s = 0.62; // the castle at the top of the page, made smaller
  const [cx, cy] = [1290 - 1300 * s, -8];
  const out = canvas(HILL.w * scale, HILL.h * scale);
  const o = out.getContext("2d");
  o.scale(scale, scale);
  o.translate(-HILL.x, -HILL.y);

  const stone = paintCastle(1.5);
  const look = [1.5, { edge: 1.1, loose: 0.55 }];
  const castle = part === "ink" ? sketch(stone, "#3a4566", ...look) : finished(stone, ...look);
  const { lit } = paintLights(1.5, 40);
  o.save();
  o.beginPath();
  o.rect(cx + 962 * s, 0, 900 * s, H); // not the bridge
  o.clip();
  if (part === "windows") {
    const gold = canvas(lit.width, lit.height);
    const q = gold.getContext("2d");
    q.drawImage(lit, 0, 0);
    q.globalCompositeOperation = "source-in";
    q.fillStyle = "#f9c064";
    q.fillRect(0, 0, gold.width, gold.height);
    o.filter = `blur(${7 * scale}px)`;
    o.globalAlpha = 0.6;
    o.drawImage(gold, cx, cy, W * s, 1080 * s);
    o.filter = "none";
    o.globalAlpha = 1;
    o.drawImage(gold, cx, cy, W * s, 1080 * s);
    o.restore();
    return out;
  }
  const far = canvas(castle.width, castle.height);
  const f = far.getContext("2d");
  f.drawImage(castle, 0, 0);
  f.globalCompositeOperation = "source-atop";
  f.fillStyle = part === "ink" ? "rgba(48,58,92,.25)" : "rgba(44,60,98,.36)"; // the air between
  f.fillRect(0, 0, far.width, far.height);
  o.drawImage(far, cx, cy, W * s, 1080 * s);
  o.restore();

  const near = layer(Math.max(1, scale), 811, [2060, 1080]);
  const N = near.R;
  const hill = [];
  for (let x = HILL.x - 20; x <= HILL.x + HILL.w + 20; x += 20) hill.push([x, 456 + 640 * (1 - Math.exp(-((Math.abs(x - 1345) / 560) ** 2.7))) + Math.sin(x * 0.013) * 8 + N.r(-4, 4)]);
  wash(near, [...hill, [HILL.x + HILL.w + 20, 1080], [HILL.x - 20, 1080]], "#28334f", { blots: 0, lit: 0.06, dark: 0.16 });
  near.C.save();
  near.C.globalCompositeOperation = "source-atop";
  for (let k = 0; k < 90; k++) puddle(near, N.r(700, 2000), N.r(480, 1060), N.r(90, 240), N.r(10, 34), N.pick(["#1c2643", "#3d4666", "#33404f", "#41395a"]), 0.4);
  near.C.restore();
  pen(near, hill, 1.8);
  const ground = (x) => hill.reduce((m, p) => (Math.abs(p[0] - x) < Math.abs(m[0] - x) ? p : m))[1];
  for (let k = 1; k < ROAD.length; k++) {
    near.C.strokeStyle = "rgba(150,136,138,.6)";
    near.C.lineWidth = 16 - k * 1.5;
    near.C.lineCap = "round";
    near.C.beginPath();
    near.C.moveTo(...ROAD[k - 1]);
    near.C.lineTo(...ROAD[k]);
    near.C.stroke();
    for (const d of [-1, 1]) pen(near, [ROAD[k - 1], ROAD[k]].map(([x, y]) => [x, y + d * (8 - k * 0.75)]), 1.3, { passes: 1, a: 0.8 });
  }
  for (let k = 0; k < 150; k++) {
    const x = N() < 0.45 ? N.r(740, 1090) : N.r(1560, 1960);
    pine(near, x, ground(x) + N.r(2, 120), N.r(34, 92), "#17223a");
  }
  for (let k = 0; k < 34; k++) {
    const x = N.r(1040, 1640);
    const y = ground(x) + N.r(10, 190);
    if (ROAD.some((p, i) => i && Math.abs(y - (p[1] + ROAD[i - 1][1]) / 2) < 34 && x > Math.min(p[0], ROAD[i - 1][0]) - 20 && x < Math.max(p[0], ROAD[i - 1][0]) + 20)) continue;
    pine(near, x, y, N.r(26, 54), "#1a2540");
  }
  // an unlit lamp at every turn
  for (const [x, y] of ROAD.slice(1)) {
    pen(near, [[x, y], [x, y - 13]], 2.2, { passes: 1, wob: 0.2 });
    pen(near, [[x - 3.4, y - 13], [x - 3.4, y - 22], [x + 3.4, y - 22], [x + 3.4, y - 13], [x - 3.4, y - 13]], 1.4, { passes: 1, wob: 0.2 });
  }
  const closer = [scale, { edge: 1, loose: 0.8 }, { view: [HILL.x, HILL.y, HILL.w, HILL.h], grain: 0.6 }];
  const front = part === "ink" ? sketch(near, "#2b3557", ...closer) : finished(near, ...closer);
  o.drawImage(front, HILL.x, HILL.y, HILL.w, HILL.h);
  // it melts into the dark hillside below
  o.globalCompositeOperation = "destination-out";
  const low = o.createLinearGradient(0, 930, 0, 1066);
  low.addColorStop(0, "rgba(0,0,0,0)");
  low.addColorStop(1, "#000");
  o.fillStyle = low;
  o.fillRect(HILL.x, 930, HILL.w, 150);
  return out;
};

/** The small lamp of the hill, lit, with the light around it. */
export function paintSpark(scale) {
  const out = canvas(120 * scale, 120 * scale);
  const o = out.getContext("2d");
  o.scale(scale, scale);
  const g = o.createRadialGradient(60, 60, 0, 60, 60, 58);
  for (const [t, a] of [[0, 0.75], [0.14, 0.42], [0.45, 0.14], [1, 0]]) g.addColorStop(t, rgba(t ? "#e9a052" : "#ffce6b", a));
  o.fillStyle = g;
  o.fillRect(0, 0, 120, 120);
  o.fillStyle = "#ffe2a0";
  o.fillRect(56.8, 55, 6.4, 9.4);
  return out;
}
