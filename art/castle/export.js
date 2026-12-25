// Paints every layer once and saves it to public/art, with the places the site needs to know in castle.json.
// Paper grain is left out: the site's shader adds it, which keeps these files small and always sharp.

import { paintBoat, paintCastle, paintFront, paintHills, smoke } from "./castle.js";
import { windows } from "./buildings.js";
import { paintLights } from "./lights.js";
import { layer, rng } from "./tools.js";
import { paintBackdrop, paintFrame, paintLayer, paintPicture } from "./watercolour.js";

const log = document.querySelector("pre");
const round = (n) => Math.round(n * 100) / 100;

async function save(name, picture, quality) {
  const blob = await new Promise((done) => picture.toBlob(done, "image/webp", quality));
  await fetch(`/${name}.webp`, { method: "PUT", body: blob });
  log.textContent += `${name}.webp ${picture.width}x${picture.height} ${Math.round(blob.size / 1024)} KB\n`;
}

const BOAT = [510, 780, 260, 170];
const CASTLE = { edge: 1.1, loose: 0.55 };
const HILLS = { edge: 0.7, loose: 1.5, ink: 0.6 };
const hills = paintLayer(paintHills(1.5), 1.5, HILLS, { grain: 0 });
const places = {};

for (const [name, tall, back, view, scale, moon] of [
  ["wide", false, [0, 0, 1920, 812], [0, 40, 1920, 776], 1.3, [956, 232]],
  ["tall", true, [830, -420, 1060, 1232], [830, 40, 1060, 776], 1.1, [1108, 20]],
]) {
  await save(`castle-${name}-back`, paintBackdrop(tall ? 0.9 : 1.15, hills, moon, { view: back, grain: 0 }), 0.72);
  const L = paintCastle(2, tall);
  await save(`castle-${name}-wash`, paintLayer(L, scale, { ...CASTLE, part: "wash" }, { view, grain: 0 }), 0.7);
  await save(`castle-${name}-ink`, paintLayer(L, scale, { ...CASTLE, part: "ink" }, { view, grain: 0 }), 0.6);

  // Windows in the order teams light them. The rooms and lamps come first and are always lit.
  const R = rng(5);
  const plain = windows.filter((w) => !w.room).map((w) => [R(), w]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
  places[name] = {
    back,
    view,
    moon,
    smoke: [smoke.x, smoke.y].map(round),
    windows: [...windows.filter((w) => w.room), ...plain].map((w) => ({ x: round(w.x), y: round(w.y), w: round(w.w), h: round(w.h), tilt: round(w.tilt), ...(w.room && { room: w.room }) })),
  };
}

await save("castle-front", paintLayer(paintFront(1.5), 1.1, { edge: 1.2, loose: 0.6 }, { view: [0, 830, 1920, 250], grain: 0 }), 0.7);

const boat = layer(2, 9);
windows.length = 0;
const lantern = paintBoat(boat, 640, 908, 0.92);
await save("castle-boat", paintLayer(boat, 1.6, { edge: 1.2, loose: 0.6 }, { view: BOAT, grain: 0 }), 0.75);
places.boat = { view: BOAT, water: 919, lantern: lantern.map(round) };

await save("paper-edge", paintFrame(0.9, 24), 0.8);

// The finished pictures, for browsers without WebGL and for the moment before it is ready
for (const [name, tall] of [["wide", false], ["tall", true]]) {
  const castle = paintLayer(paintCastle(1.5, tall), 1.5, CASTLE);
  const at = tall ? [1010, 868, 0.8] : [640, 908, 0.92];
  const shore = tall ? layer(1.5, 9) : paintFront(1.5);
  windows.length = windows.filter((w) => w.room !== "lamp" || w.y < 800).length;
  const lamp = paintBoat(shore, ...at);
  const { lit, glow } = paintLights(1.5, 0);
  const layers = { hills, castle, front: paintLayer(shore, 1.5, { edge: 1.2, loose: 0.6 }), lit, glow };
  const spots = { moon: places[name].moon, smoke: places[name].smoke, boat: [at[0], at[1] + 11], lantern: lamp };
  const view = tall ? [990, -330, 760, 1650] : [0, 0, 1920, 1080];
  await save(`castle-${name}`, paintPicture(tall ? 1 : 0.9, layers, spots, 0, { view }), 0.6);
}

await fetch("/castle.json", { method: "PUT", body: `${JSON.stringify(places)}\n` });
document.title = "Exported";
log.textContent += "castle.json\nDone\n";
