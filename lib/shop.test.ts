import assert from "node:assert/strict";
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { sponsors } from "../content/sponsors.ts";
import { LETTERS, planShop, planShelves, ROOM } from "./shop.ts";

type Place = keyof typeof ROOM;
const some = (counts: Partial<Record<Place, number>>) =>
  Object.entries(counts).flatMap(([place, n]) => Array.from({ length: n }, (_, i) => ({ name: `${place} ${i}`, place: place as Place })));
const sizes = (counts: Partial<Record<Place, number>>) => planShelves(some(counts)).shelves.map((s) => `${s.place} ${s.items.length}`);

// ---- the shelves

test("the glass case is on the top shelf, and empty until there is a main sponsor", () => {
  const [first] = planShelves(some({ big: 4 })).shelves;
  assert.deepEqual([first.place, first.items], ["top", []]);
  assert.equal(planShelves(some({ big: 2, top: 1 })).shelves[0].items[0].name, "top 0");
});

test("four equal sponsors stand in one row, and the letter gets a shelf of its own", () => {
  assert.deepEqual(sizes({ big: 4 }), ["top 0", "big 4", "things 0"]);
});

test("what they give decides the shelf, wherever they are in the list, and a shelf keeps the order of the list", () => {
  const { shelves } = planShelves([...some({ small: 2 }), ...some({ middle: 1 }), ...some({ big: 3 })]);
  assert.deepEqual(shelves.map((s) => s.place), ["top", "big", "middle", "small"]);
  assert.deepEqual(shelves[1].items.map((s) => s.name), ["big 0", "big 1", "big 2"]);
});

test("a row that is too long is split into even rows", () => {
  assert.deepEqual(sizes({ middle: 7 }), ["top 0", "middle 4", "middle 3", "things 0"]);
  assert.deepEqual(sizes({ top: 1, big: 3, middle: 5, small: 6 }), ["top 1", "big 3", "middle 5", "small 6"]);
  assert.deepEqual(sizes({ top: 1, big: 4, middle: 9, small: 6 }), ["top 1", "big 4", "middle 5", "middle 4", "small 6"]);
});

test("the shop never looks empty, and there is always exactly one invitation", () => {
  assert.deepEqual(sizes({}), ["top 0", "things 0", "things 0"]);
  assert.equal(planShelves(some({ big: 4 })).letter, "shelf");
  assert.equal(planShelves(some({ big: 4, middle: 5, small: 5 })).letter, "plank");
});

test("things happen one after another, and the visitor has time to read", () => {
  for (const count of [3, 4, 5, 7]) {
    const t = planShop(count);
    const all = [t.castle, t.down.from, t.down.to, t.lights, t.near.from, t.frost.from, t.near.to, ...t.names, t.letter, t.slide.from, t.slide.to, t.stay];
    assert.deepEqual(all, [...all].sort((a, b) => a - b));
    assert.equal(t.names.length, count);
    assert.ok(t.stay - t.slide.to >= 20);
    assert.ok(t.frost.from < t.near.to && t.names[0] < t.frost.to, "no empty moments");
  }
  assert.ok(planShop(3).stay < 220, "a visitor who isn't interested is soon past it");
});

test("he lights the lantern when he has come to it, and is gone before the shelves are read", () => {
  const { down, comes, lights, leaves, near, names } = planShop(3);
  assert.ok(comes.from <= down.to && comes.from >= down.to - 4, "there is one lamplighter: on the hill, then in the street");
  assert.ok(comes.to < lights && lights < leaves.from);
  assert.ok(leaves.from < near.from && leaves.to < names[0]);
});

test("the menu's link arrives when everything is there, and before the view leaves the main sponsor", () => {
  for (const count of [3, 4, 5, 7]) {
    const { letter, slide, arrive, stay } = planShop(count);
    assert.ok(arrive >= letter + 10 && arrive < stay);
    if (count > 4) assert.ok(arrive <= slide.from);
  }
});

// ---- content/sponsors.ts follows docs/07-sponsors.md

const logos = join(import.meta.dirname, "..", "public", "sponsors");

test("there is one main sponsor at most, and nobody is listed twice", () => {
  assert.ok(sponsors.filter((s) => s.place === "top").length <= 1, "only one sponsor can have place: \"top\"");
  assert.equal(new Set(sponsors.map((s) => s.name)).size, sponsors.length);
});

for (const { name, place, about, tag, logo, href } of sponsors) {
  test(`${name} is entered as docs/07-sponsors.md asks`, () => {
    assert.ok(about.length <= LETTERS[place], `about has ${about.length} letters. With place: "${place}" there is room for ${LETTERS[place]}`);
    assert.ok(!tag || tag.length <= 20, "tag has more than 20 letters");
    const url = new URL(href);
    assert.equal(url.protocol, "https:", "href must start with https://");
    assert.equal(url.search, "", "href must have nothing after a ?");
    assert.match(logo, /\.(svg|png|webp)$/, "logo must be an SVG, PNG or WebP");
    assert.ok(existsSync(join(logos, logo)), `public/sponsors/${logo} is missing`);
    assert.ok(statSync(join(logos, logo)).size <= 40 * 1024, `public/sponsors/${logo} is larger than 40 KB`);
  });
}

test("no logo is left behind when a sponsor is removed", () => {
  const used = new Set(sponsors.map((s) => s.logo));
  assert.deepEqual(readdirSync(logos).filter((file) => !file.startsWith(".") && !used.has(file)), []);
});
