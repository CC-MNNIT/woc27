// Shows the finished painting. ?scale=2 for more pixels, ?actual to see them one to one, ?teams=40 to light windows, ?margin=0 for no paper edge.

import { paintBoat, paintCastle, paintFront, paintHills, smoke } from "./castle.js";
import { paintLights } from "./lights.js";
import { paintLayer, paintPicture } from "./watercolour.js";

const ask = new URLSearchParams(location.search);
const scale = Number(ask.get("scale") ?? 1);
const start = performance.now();

const hills = paintLayer(paintHills(scale), scale, { edge: 0.7, loose: 1.5, ink: 0.6 });
const castle = paintLayer(paintCastle(scale), scale, { edge: 1.1, loose: 0.55 });
const front = paintFront(scale);
const lantern = paintBoat(front, 640, 908, 0.92);
const near = paintLayer(front, scale, { edge: 1.2, loose: 0.6 });
const { lit, glow, total } = paintLights(scale, Number(ask.get("teams") ?? 0));

document.body.append(paintPicture(scale, { hills, castle, front: near, lit, glow }, { moon: [956, 232], smoke: [smoke.x, smoke.y], boat: [640, 919], lantern }, Number(ask.get("margin") ?? 26)));
document.title = `Castle, ${total} windows, ${Math.round(performance.now() - start)} ms`;
if (ask.has("actual")) document.querySelector("canvas").style.width = "auto";
