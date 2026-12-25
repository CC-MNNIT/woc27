// The night above the village: the castle itself, small and far up on its rock, with the hill running down to the roofs.

import { canvas, layer, pen, puddle, rgba, rng, TAU, trace, wash } from "../castle/tools.js";
import { pine } from "../castle/buildings.js";
import { paintCastle } from "../castle/castle.js";
import { paintLights } from "../castle/lights.js";
import { paintLayer } from "../castle/watercolour.js";

const [W, H] = [1920, 820];

export function paintSky(scale) {
  const air = layer(Math.max(1, scale), 801);
  const { C, R } = air;
  const g = C.createLinearGradient(0, 0, 0, H);
  for (const [t, col] of [[0, "#19203e"], [0.35, "#24345a"], [0.62, "#3a4f74"], [0.82, "#56637f"], [1, "#4a5674"]]) g.addColorStop(t, col);
  C.fillStyle = g;
  C.fillRect(0, 0, W, 1080);
  for (let k = 0; k < 46; k++) {
    const y = R.r(-20, 640);
    puddle(air, R.r(-60, W + 60), y, R.r(120, 330), R.r(18, 64), y < 330 ? R.pick(["#121830", "#31476f", "#1c2748", "#3b4a72"]) : R.pick(["#2c3f64", "#6c738c", "#4d5b7c", "#776d86"]), R.r(0.2, 0.45));
  }
  const back = paintLayer(air, scale, { edge: 0.6, loose: 3 }, { view: [0, 0, W, H], grain: 0.6 });

  // the same castle as at the top of the page, seen from the village
  const s = 0.62;
  const [cx, cy] = [1290 - 1300 * s, -8];
  const castle = paintLayer(paintCastle(1.5), 1.5, { edge: 1.1, loose: 0.55 });
  const { lit } = paintLights(1.5, 40);
  const small = canvas(W * scale, H * scale);
  const c = small.getContext("2d");
  c.scale(scale, scale);
  c.beginPath();
  c.rect(cx + 962 * s, 0, 900 * s, H); // not the bridge
  c.clip();
  c.drawImage(castle, cx, cy, W * s, 1080 * s);
  c.globalCompositeOperation = "source-atop";
  c.fillStyle = "rgba(44,60,98,.4)"; // the air between
  c.fillRect(0, 0, W, H);
  c.globalCompositeOperation = "source-over";
  const gold = canvas(lit.width, lit.height);
  const q = gold.getContext("2d");
  q.drawImage(lit, 0, 0);
  q.globalCompositeOperation = "source-in";
  q.fillStyle = "#f6bb5e";
  q.fillRect(0, 0, gold.width, gold.height);
  c.drawImage(gold, cx, cy, W * s, 1080 * s);

  const near = layer(Math.max(1, scale), 811);
  const N = near.R;
  const hill = [];
  for (let x = -40; x <= W + 40; x += 24) {
    const up = 212 * Math.exp(-(((x - 1345) / 400) ** 4)) + 70 * Math.exp(-(((x - 150) / 330) ** 2));
    hill.push([x, 668 - up + Math.sin(x * 0.013) * 9 + N.r(-4, 4)]);
  }
  wash(near, [...hill, [W + 40, 900], [-40, 900]], "#26304c", { blots: 0, lit: 0.06, dark: 0.16 });
  near.C.save();
  near.C.globalCompositeOperation = "source-atop";
  for (let k = 0; k < 60; k++) puddle(near, N.r(0, W), N.r(480, 820), N.r(90, 260), N.r(10, 34), N.pick(["#1a2340", "#3a4260", "#2f3a4c", "#3c3654"]), 0.4);
  near.C.restore();
  pen(near, hill, 1.8);
  const ground = (x) => hill.reduce((m, p) => (Math.abs(p[0] - x) < Math.abs(m[0] - x) ? p : m))[1];
  // the road up to the gate, with a lamp at each turn
  const road = [[1120, 790], [1330, 736], [1180, 690], [1400, 640], [1270, 596], [1390, 556], [1330, 516], [1352, 486]];
  for (let k = 1; k < road.length; k++) {
    near.C.strokeStyle = "rgba(142,128,132,.55)";
    near.C.lineWidth = 15 - k * 1.5;
    near.C.lineCap = "round";
    near.C.beginPath();
    near.C.moveTo(...road[k - 1]);
    near.C.lineTo(...road[k]);
    near.C.stroke();
    for (const d of [-1, 1]) pen(near, [road[k - 1], road[k]].map(([x, y]) => [x, y + d * (7.5 - k * 0.75)]), 1.1, { passes: 1, a: 0.7 });
  }
  for (let k = 0; k < 120; k++) {
    const x = N() < 0.55 ? N.r(-10, 760) : N.r(1560, W + 10);
    pine(near, x, ground(x) + N.r(2, 80), N.r(40, 104), "#17223a");
  }
  for (let k = 0; k < 34; k++) {
    const x = N.r(960, 1640);
    const y = ground(x) + N.r(10, 190);
    if (road.some((p, i) => i && Math.abs(y - (p[1] + road[i - 1][1]) / 2) < 34 && x > Math.min(p[0], road[i - 1][0]) - 20 && x < Math.max(p[0], road[i - 1][0]) + 20)) continue;
    pine(near, x, y, N.r(26, 54), "#1a2540");
  }
  const front = paintLayer(near, scale, { edge: 1, loose: 0.8 }, { view: [0, 0, W, H], grain: 0.6 });

  const out = canvas(W * scale, H * scale);
  const o = out.getContext("2d");
  o.drawImage(back, 0, 0);
  o.scale(scale, scale);
  // the moon and the stars are bare paper
  const S = rng(821);
  o.fillStyle = "#efe4cd";
  for (let k = 0; k < 90; k++) {
    o.globalAlpha = S.r(0.35, 0.95);
    o.beginPath();
    o.arc(S.r(30, W - 30), S.r(20, 360), S.r(0.7, 2), 0, TAU);
    o.fill();
  }
  o.globalAlpha = 1;
  const m = [1010, 176];
  const halo = o.createRadialGradient(...m, 40, ...m, 190);
  halo.addColorStop(0, "rgba(206,200,196,.34)");
  halo.addColorStop(1, "rgba(206,200,196,0)");
  o.fillStyle = halo;
  o.fillRect(m[0] - 200, m[1] - 200, 400, 400);
  o.fillStyle = "#ebe0c9";
  trace(o, Array.from({ length: 60 }, (_, k) => [m[0] + Math.cos((k / 60) * TAU) * (44 + S.r(-0.7, 0.7)), m[1] + Math.sin((k / 60) * TAU) * (44 + S.r(-0.7, 0.7))]));
  o.fill();
  for (const [x, y, r] of [[-12, 8, 20], [14, -12, 15], [10, 18, 11]]) {
    o.fillStyle = "rgba(140,136,150,.13)";
    o.beginPath();
    o.ellipse(m[0] + x, m[1] + y, r, r * 0.7, 0.4, 0, TAU);
    o.fill();
  }
  o.drawImage(small, 0, 0, W, H);
  o.drawImage(front, 0, 0, W, H);
  for (const [x, y] of road.slice(1)) {
    const l = o.createRadialGradient(x, y - 12, 0, x, y - 12, 34);
    l.addColorStop(0, rgba("#ffce6b", 0.6));
    l.addColorStop(0.2, rgba("#e39a50", 0.3));
    l.addColorStop(1, rgba("#e39a50", 0));
    o.fillStyle = l;
    o.fillRect(x - 34, y - 46, 68, 68);
    o.fillStyle = "#ffdf9a";
    o.fillRect(x - 2.5, y - 16, 5, 8);
  }
  return out;
}
