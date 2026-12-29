// The owl that brings the letters, in the air and seen from its side. It is a barn owl: pale enough to be seen in front of a dark wall.
// One strip with a wingbeat, the glide, and the moment it reaches out with its claws. It flies to the right.

import { canvas, mix, pen, puddle, quad, rgba, trace, TAU, wash } from "../castle/tools.js";
import { finish, light, loop, sheet } from "../climb/tools.js";
import { ring } from "../people/frames.js";
import { quill } from "../post/post.js";
import { envelope } from "./owls.js";
import { smooth } from "./space.js";

const COAT = "#cda269";
const PALE = "#e9dfca";
const DISC = "#f1e8d6";
const MARK = "#7d5e42";
const rad = (deg) => (deg * Math.PI) / 180;

/** What one pose covers, in units. (0, 0) is the middle of its body. */
export const CELL = [-172, -234, 352, 402];

/**
 * Its wings: `arm` and `hand` are where the two parts point (degrees; -90 is up, 0 is ahead), `wide` how much of the wing is seen
 * and `back` where its feathers trail. `tip` turns the whole owl, and `legs` are drawn up (0) or stretched out (1).
 */
export const POSES = [
  { arm: -102, hand: -88, wide: 0.94, back: 172 },
  { arm: -72, hand: -84, wide: 0.92, back: 170 },
  { arm: -40, hand: -52, wide: 0.78, back: 168 },
  { arm: 48, hand: 28, wide: 0.6, back: 176 },
  { arm: 74, hand: 58, wide: 0.8, back: 186 },
  { arm: 96, hand: 112, wide: 0.82, back: 192 },
  { arm: 34, hand: 132, wide: 0.54, back: 180 },
  { arm: -74, hand: 168, wide: 0.72, back: 164 },
  // gliding, and reaching for the letter with its wings thrown back
  { arm: -132, hand: -150, wide: 0.86, back: 190, legs: 0.2 },
  { arm: -122, hand: -100, wide: 0.9, back: 192, legs: 1, tip: -20 },
];

const between = (a, b, t) => a + (b - a) * t;

/** `near` is the wing on our side. Raised, it shows its pale underside; lowered, its golden back. */
function wing(L, [sx, sy], { arm, hand, wide, back }, near) {
  const { C, R } = L;
  const raised = arm < 0 ? Math.min(1, -arm / 50) : 0;
  const under = near ? raised : 1 - raised;
  const tone = (t) => {
    const c = mix(mix(COAT, MARK, 0.08 + t * 0.16), PALE, under * 0.82);
    return near ? c : mix(c, "#2b2c46", 0.42);
  };
  const bars = under > 0.5 ? "#b79f7c" : "#ecd8b0";
  const [la, lh] = [74 * wide, 62 * wide];
  const [a, h] = [rad(arm), rad(hand)];
  const wrist = [sx + Math.cos(a) * la, sy + Math.sin(a) * la];
  const tip = [wrist[0] + Math.cos(h) * lh, wrist[1] + Math.sin(h) * lh];
  let swing = hand - back;
  while (swing > 180) swing -= 360;
  while (swing < -180) swing += 360;
  // the long feathers: from the body outwards, so that each lies over the one before
  for (let k = 0; k < 7; k++) {
    const t = k / 6;
    quill(L, between(sx - 4, wrist[0], t), between(sy + 4, wrist[1], t), rad(back + swing * 0.1 * t + R.r(-2, 2)), between(66, 82, t) * between(1, wide, 0.4), 25, tone(t * 0.4), bars, 0.16);
  }
  for (let k = 0; k < 9; k++) {
    const t = k / 8;
    quill(L, between(wrist[0], tip[0], t * 0.8), between(wrist[1], tip[1], t * 0.8), rad(back + swing * (0.14 + 0.82 * t) + R.r(-1.5, 1.5)), (84 + Math.sin(t * 2.6) * 26) * between(1, wide, 0.4), 22 - t * 5, tone(0.4 + t * 0.6), bars, 0.16);
  }
  for (let k = 0; k < 9; k++) {
    const t = k / 8;
    const on = t < 0.55 ? [between(sx, wrist[0], t / 0.55), between(sy, wrist[1], t / 0.55)] : [between(wrist[0], tip[0], (t - 0.55) / 0.55), between(wrist[1], tip[1], (t - 0.55) / 0.55)];
    quill(L, ...on, rad(back + swing * (t < 0.55 ? 0.05 : (t - 0.5) * 1.3)), 40, 21, mix(tone(0), PALE, 0.2), bars, 0.1);
  }
  // the arm, with its short feathers
  const side = (p, q, d) => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    return [(-(q[1] - p[1]) / l) * d, ((q[0] - p[0]) / l) * d];
  };
  const [n, m] = [side([sx, sy], wrist, 13), side(wrist, tip, 8)];
  const skin = smooth([[sx + n[0], sy + n[1]], [between(sx, wrist[0], 0.5) + n[0] * 0.8, between(sy, wrist[1], 0.5) + n[1] * 0.8], [wrist[0] + (n[0] + m[0]) * 0.5, wrist[1] + (n[1] + m[1]) * 0.5], [tip[0] + m[0] * 0.3, tip[1] + m[1] * 0.3], [tip[0] - m[0] * 0.3, tip[1] - m[1] * 0.3], [wrist[0] - (n[0] + m[0]) * 0.5, wrist[1] - (n[1] + m[1]) * 0.5], [between(sx, wrist[0], 0.5) - n[0] * 0.8, between(sy, wrist[1], 0.5) - n[1] * 0.8], [sx - n[0], sy - n[1]]]);
  wash(L, skin, tone(0), { blots: 4, warm: 0.7, lit: 0.2, dark: 0.3, pale: false });
  C.fillStyle = rgba(under > 0.5 ? "#a58a66" : "#f0e0bd", 0.5);
  for (let k = 0; k < 16; k++) {
    const t = R();
    const u = R.r(-7, 7);
    const p = t < 0.6 ? [between(sx, wrist[0], t / 0.6), between(sy, wrist[1], t / 0.6)] : [between(wrist[0], tip[0], (t - 0.6) / 0.6), between(wrist[1], tip[1], (t - 0.6) / 0.6)];
    C.beginPath();
    C.ellipse(p[0] + u, p[1] + u * 0.4, 2.3, 1.4, 0.4, 0, TAU);
    C.fill();
  }
  pen(L, loop(skin), 1.7, { passes: 1, wob: 0.4 });
}

function leg(L, x, y, out) {
  const { C } = L;
  const knee = [x + 8 + out * 8, y + 12 + out * 8];
  const foot = [x - 4 + out * 34, y + 18 + out * 20];
  const thigh = smooth([[x - 9, y - 6], [x + 10, y - 6], [knee[0] + 6, knee[1]], [foot[0] + 3, foot[1]], [foot[0] - 4, foot[1] - 1], [knee[0] - 9, knee[1]]]);
  wash(L, thigh, PALE, { blots: 2, lit: 0.1, dark: 0.3, pale: false });
  pen(L, loop(thigh), 1.4, { passes: 1, wob: 0.3 });
  for (const d of [-0.5, 0.05, 0.6]) {
    const a = between(1.9, 0.75, out) + d;
    const toe = quad(foot, [foot[0] + Math.cos(a) * 9, foot[1] + Math.sin(a) * 9], [foot[0] + Math.cos(a + 0.5) * 15, foot[1] + Math.sin(a + 0.5) * 15], 5);
    C.strokeStyle = "#8e7a66";
    C.lineWidth = 4.4;
    C.lineCap = "round";
    C.beginPath();
    toe.forEach((p, i) => (i ? C.lineTo(...p) : C.moveTo(...p)));
    C.stroke();
    pen(L, toe, 1.6, { passes: 1, wob: 0.2, gap: 0 });
  }
}

export function flier(L, pose) {
  const { C, I, R } = L;
  const legs = pose.legs ?? 0;
  for (const c of [C, I]) {
    c.save();
    c.rotate(rad(pose.tip ?? -6));
  }
  wing(L, [22, -20], { ...pose, arm: pose.arm + (pose.arm < 0 ? 12 : -8), hand: pose.hand + 8, wide: pose.wide * 0.92 }, false);
  // the tail is a fan
  for (let k = 0; k < 5; k++) quill(L, -52, 8 + k * 1.6, rad(188 - k * 9), 66 - Math.abs(k - 2) * 3, 19, mix(COAT, PALE, 0.35), "#7d5e42");
  leg(L, -14, 24, legs);
  const body = smooth([[-70, 10], [-40, -16], [-4, -31], [34, -34], [56, -14], [50, 14], [26, 31], [-8, 33], [-44, 24]]);
  wash(L, body, PALE, { blots: 5, warm: 0.6, lit: 0.1, dark: 0.22, pale: false });
  C.save();
  trace(C, body);
  C.clip();
  const back = smooth([[-80, 12], [-44, -4], [-4, -13], [40, -20], [70, -40], [0, -60], [-80, -20]]);
  C.fillStyle = COAT;
  trace(C, back);
  C.fill();
  for (let k = 0; k < 10; k++) puddle(L, R.r(-60, 40), R.r(-34, -10), R.r(8, 18), R.r(4, 9), R.pick(["#8f6d47", "#d6b27c", "#a07a50"]), 0.4, 6);
  for (let k = 0; k < 26; k++) {
    C.fillStyle = rgba(MARK, R.r(0.35, 0.7));
    C.beginPath();
    C.ellipse(R.r(-46, 40), R.r(-2, 28), 1.5, 1.9, 0, 0, TAU);
    C.fill();
  }
  const g = C.createLinearGradient(0, 4, 0, 36);
  g.addColorStop(0, "rgba(40,36,60,0)");
  g.addColorStop(1, "rgba(40,36,60,.42)");
  C.fillStyle = g;
  C.fillRect(-90, 0, 180, 40);
  C.restore();
  pen(L, loop(body), 1.9, { wob: 0.4 });
  leg(L, 0, 26, legs);

  // the head looks where it flies, and a little to us
  const [hx, hy] = [60, -24];
  const p = (u, v) => [hx + u, hy + v];
  const skull = smooth([p(-27, 6), p(-27, -12), p(-14, -28), p(6, -30), p(23, -19), p(28, 0), p(20, 18), p(2, 27), p(-16, 22)]);
  wash(L, skull, COAT, { blots: 4, warm: 0.7, lit: 0.2, dark: 0.34, pale: false });
  for (let k = 0; k < 14; k++) {
    C.fillStyle = rgba(R() < 0.5 ? "#7f6142" : "#ecd9b2", 0.55);
    C.fillRect(...p(R.r(-23, 6), R.r(-22, 8)), 1.4, 2.4);
  }
  pen(L, loop(skull), 1.9, { wob: 0.4 });
  const heart = smooth([p(9, -14), p(0, -21), p(-10, -14), p(-11, 0), p(-3, 14), p(10, 23), p(21, 13), p(27, 0), p(25, -14), p(17, -20)]);
  wash(L, heart, DISC, { blots: 2, lit: 0.06, dark: 0.12, pale: false });
  pen(L, loop(heart), 1.6, { passes: 1, wob: 0.3 });
  for (const [u, r] of [[-1, 4.6], [18, 3.9]]) {
    puddle(L, ...p(u + (u < 5 ? 2 : -2), 1), 5, 7, "#a47a56", 0.45, 5);
    I.fillStyle = "#fff";
    trace(I, ring(...p(u, -3), r, r * 1.08, 16));
    I.fill();
    I.fillStyle = "#000";
    I.beginPath();
    I.arc(...p(u - 1.3, -4.6), 1.2, 0, TAU);
    I.fill();
    C.fillStyle = "#fff6df";
    C.beginPath();
    C.arc(...p(u - 1.3, -4.6), 1.3, 0, TAU);
    C.fill();
  }
  const beak = [p(8, -2), p(12, -3), p(14.5, 3), p(13.5, 11), p(10, 8), p(8, 3)];
  wash(L, beak, "#d3ad8a", { blots: 0, lit: 0.4 });
  pen(L, loop(beak), 1.2, { passes: 1, wob: 0.2 });

  wing(L, [6, -19], pose, true);
  for (const c of [C, I]) c.restore();
}

/** Where paint ends, bare paper shines through. Cut out of its background that is a pale fringe, so the edge becomes ink. */
export function inkEdge(out) {
  const c = out.getContext("2d");
  const all = c.getImageData(0, 0, out.width, out.height);
  const d = all.data;
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3] / 255;
    if (a === 0 || a > 0.97) continue;
    const keep = 0.2 + 0.8 * a ** 3;
    for (let k = 0; k < 3; k++) d[i + k] *= keep;
  }
  c.putImageData(all, 0, 0);
  return out;
}

/** All poses side by side. */
export function paintFlight(scale, poses = POSES) {
  const out = canvas(CELL[2] * scale * poses.length, CELL[3] * scale);
  const c = out.getContext("2d");
  poses.forEach((pose, i) => {
    const L = sheet(scale, 1301, CELL);
    flier(L, pose);
    const done = finish(L, scale);
    light(done, "#cfc7c9", [[60, -170, 420, "#ffd9a8", 0.45]]);
    c.drawImage(inkEdge(done.out), i * CELL[2] * scale, 0);
  });
  return out;
}

/** The letter it carries, and drops. */
export const POST = [-62, -40, 124, 80];
export function paintPost(scale) {
  const L = sheet(scale, 1311, POST);
  envelope(L, 0, 0, 104, 60, 0, { tone: "#dccba6", wax: "#7a2f30", soft: 3 });
  const done = finish(L, scale);
  light(done, "#8d8794", [[0, -40, 160, "#ffd9a4", 0.5]]);
  return inkEdge(done.out);
}
