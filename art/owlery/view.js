// Shows one piece of the owlery: ?piece=room, roof, rack, letter, owls, and "tall" after a name for a phone's.
// ?save=owlery writes all the pictures to public/art, and ?save=owlery-tall only those for phones.
// Run `node art/serve.mjs`, then open http://localhost:4110/owlery/

import { canvas } from "../castle/tools.js";
import { finish, sheet } from "../climb/tools.js";
import { BOX, LAYERS } from "./room.js";
import { paintFlight, paintPost, POSES } from "./flight.js";
import * as life from "./life.js";
import { LETTERS, paintHead, paintLetter } from "./letter.js";
import { paintRack, RACKS } from "./rack.js";
import { paintRoof, ROOFS } from "./roof.js";
import { paintFootTall, paintSkyTall, paintTile, paintWallTall } from "./tall.js";
import { envelope, feather, owl, scroll, straw } from "./owls.js";

const ask = new URLSearchParams(location.search);
const SCALE = Number(ask.get("scale") ?? 1);
const pieces = {
  /** Everyone who lives here, and what they carry */
  owls: () => {
    const L = sheet(SCALE, 5, [0, 0, 1400, 760]);
    L.C.fillStyle = "#4a475a";
    L.C.fillRect(0, 0, 1400, 760);
    ["tawny", "eared", "barn", "snowy", "little"].forEach((k, i) => {
      owl(L, 150 + i * 270, 330, 2.6, k, { eyes: ["open", "open", "open", "half", "open"][i], look: i % 2 ? 0.8 : -0.6, turn: [0, 0.6, -0.5, 0, 0.3][i], tilt: [0, 0, 0.18, 0, -0.1][i] });
      owl(L, 110 + i * 270, 520, 1.2, k, { eyes: ["shut", "half", "open", "shut", "half"][i] });
    });
    envelope(L, 230, 610, 150, 84, -0.1);
    envelope(L, 420, 610, 110, 62, 0.2, { back: false });
    scroll(L, 560, 600, 120, 15, -0.2);
    straw(L, 660, 860, 620, 90);
    feather(L, 920, 620, 110, -0.3);
    feather(L, 1100, 640, 70, 0.3, "#8a7360");
    return finish(L, SCALE).out;
  },
};
pieces.rack = () => paintRack(SCALE, RACKS.wide);
pieces.racktall = () => paintRack(SCALE, RACKS.tall);
pieces.read = () => paintRack(SCALE, RACKS.wide, { read: true });
pieces.readtall = () => paintRack(SCALE, RACKS.tall, { read: true });
pieces.roof = () => paintRoof(SCALE, ROOFS.wide);
pieces.flight = () => paintFlight(SCALE);
pieces.post = () => paintPost(SCALE);
for (const where of ["wide", "tall"]) {
  const end = where === "tall" ? "tall" : "";
  pieces["heads" + end] = () => life.paintHeads(where, SCALE);
  pieces["puffs" + end] = () => life.paintPuffs(where, SCALE);
  pieces["hop" + end] = () => life.paintHop(where, SCALE);
  for (const piece of [0, 1, 2]) pieces["dark" + piece + end] = () => life.paintDark(where, piece, SCALE);
}
pieces.shine = () => life.paintShine(SCALE);
pieces.flames = () => life.paintFlames(SCALE);
pieces.smoke = () => life.paintSmoke(SCALE);
pieces.clouds = () => life.paintClouds(SCALE);
pieces.feather = () => life.paintFeather(SCALE);
pieces.wax = () => life.paintWax(SCALE);
pieces.places = () => (console.log(life.places()), canvas(1, 1));
pieces.letter = () => paintLetter(SCALE, LETTERS.wide);
pieces.lettertall = () => paintLetter(SCALE, LETTERS.tall, true);

/** Everything the site uses: file, picture, quality. The numbers are pixels to a unit. */
const EXPORTS = [
  ["owlery-sky", () => LAYERS.sky(0.9), 0.72],
  ["owlery-wall", () => LAYERS.wall(1.1), 0.66],
  ["owlery-near", () => LAYERS.near(1.1), 0.7],
  ["owlery-front", () => LAYERS.front(1.1), 0.68],
  ["owlery-roof", () => paintRoof(1, ROOFS.wide), 0.66],
  ["owlery-rack", () => paintRack(1.3, RACKS.wide), 0.7],
  ["owlery-rack-read", () => paintRack(1.3, RACKS.wide, { read: true }), 0.7],
  ["owlery-letter", () => paintLetter(1.3, LETTERS.wide), 0.7],
  ["owlery-letter-head", () => paintHead(1.3), 0.7],
  ["owlery-flight", () => paintFlight(0.84), 0.52],
  ["owlery-post", () => paintPost(1.3), 0.7],
  ["owlery-heads", () => life.paintHeads("wide", 1.1), 0.46],
  ["owlery-puffs", () => life.paintPuffs("wide", 1.1), 0.5],
  ["owlery-hop", () => life.paintHop("wide", 1.05), 0.52],
  ["owlery-shine", () => life.paintShine(1.7), 0.6],
  ["owlery-flames", () => life.paintFlames(1.4), 0.6],
  ["owlery-smoke", () => life.paintSmoke(1), 0.5],
  ["owlery-clouds", () => life.paintClouds(0.75), 0.5],
  ["owlery-feather", () => life.paintFeather(1.5), 0.7],
  ["owlery-wax", () => life.paintWax(1.5), 0.7],
  ...[0, 1, 2].map((piece) => [`owlery-dark-${piece}`, () => life.paintDark("wide", piece, 0.2), 0.5]),
  ["owlery-tall-sky", () => paintSkyTall(1.2), 0.7],
  ["owlery-tall-wall", () => paintWallTall(1.35), 0.62],
  ["owlery-tall-stones", () => paintTile(1.2), 0.55],
  ["owlery-tall-front", () => paintFootTall(1.35), 0.64],
  ["owlery-tall-roof", () => paintRoof(1.3, ROOFS.tall), 0.62],
  ["owlery-tall-rack", () => paintRack(1.35, RACKS.tall), 0.66],
  ["owlery-tall-rack-read", () => paintRack(1.35, RACKS.tall, { read: true }), 0.66],
  ["owlery-tall-back", () => paintRack(1, RACKS.tall, { bare: true }), 0.6],
  ["owlery-tall-flight", () => paintFlight(0.44, POSES.slice(0, 9)), 0.5],
  ["owlery-tall-heads", () => life.paintHeads("tall", 1.05), 0.42],
  ["owlery-tall-hop", () => life.paintHop("tall", 1), 0.46],
  ...[0, 1, 2].map((piece) => [`owlery-tall-dark-${piece}`, () => life.paintDark("tall", piece, 0.2), 0.5]),
  ["owlery-tall-letter", () => paintLetter(1.35, LETTERS.tall, true), 0.6],
];
pieces.save = async () => {
  for (const [name, paint, quality] of EXPORTS) {
    if (!name.startsWith(ask.get("save"))) continue;
    const picture = paint();
    const blob = await new Promise((done) => picture.toBlob(done, "image/webp", quality));
    await fetch(`/${name}.webp`, { method: "PUT", body: blob });
    document.querySelector("pre").textContent += `${name}.webp ${picture.width}x${picture.height} ${(blob.size / 1000).toFixed(1)} KB\n`;
  }
  return canvas(1, 1);
};
pieces.room = () => {
  const out = canvas(BOX[2] * SCALE, BOX[3] * SCALE);
  const c = out.getContext("2d");
  c.scale(SCALE, SCALE);
  for (const [name, paint] of Object.entries(LAYERS)) {
    if (ask.has("only") && ask.get("only") !== name) continue;
    c.drawImage(paint(SCALE), ...(name === "sky" ? [960 - BOX[0], 150 - BOX[1], 1000, 640] : [0, 0, BOX[2], BOX[3]]));
  }
  return out;
};
const out = await pieces[ask.has("save") ? "save" : (ask.get("piece") ?? "room")]();
document.body.append(out);
document.title = "Finished";
