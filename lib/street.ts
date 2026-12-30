// The road down the hill behind the sponsors' shop, and the lamplighter's way on it. When things happen is in lib/shop.ts.

/** The turns of the road up the hill, in percent of the picture. The same as ROAD in art/village/sky.js. */
export const turns = [[1330, 736], [1180, 690], [1400, 640], [1270, 596], [1390, 556], [1330, 516], [1352, 486]].map(
  ([x, y]) => [((x - 700) / 1300) * 100, ((y - 18 - 20) / 1050) * 100],
);

/** Where the road ends, behind the houses. */
const FOOT = [((1120 - 700) / 1300) * 100, ((790 - 18) / 1050) * 100];
/** His way down, from the gate, under the lamps. `share` is how much of it lies behind him there. */
const road = [...[...turns].reverse().map(([x, y]) => [x, y + (20 / 1050) * 100]), FOOT].reduce<{ x: number; y: number; share: number }[]>((all, [x, y]) => {
  const last = all[all.length - 1];
  return [...all, { x, y, share: last ? last.share + Math.hypot((x - last.x) * 1300, (y - last.y) * 1050) : 0 }];
}, []);
road.forEach((point) => (point.share /= road[road.length - 1].share));
/** The same for each of `turns`. */
export const shares = turns.map((_, i) => road[turns.length - 1 - i].share);

const round = (n: number) => Math.round(n * 100) / 100;

const FAR = 0.55; // how large he is at the gate, next to his size at the end of the road

/** His way down the hill as keyframes: where he is, in percent of the picture, and which way he looks. */
export function hillFrames() {
  const place = road.map(({ x, y, share }) => `${round(share * 100)}% { transform: translate(${round(x)}%, ${round(y)}%) scale(${round(FAR + (1 - FAR) * share)}); }`);
  const look = road.slice(0, -1).map(({ x, share }, i) => `${round(share * 100)}% { transform: scaleX(${road[i + 1].x < x ? -1 : 1}); }`);
  return `@keyframes hill-way { ${place.join(" ")} }\n@keyframes hill-look { ${look.join(" ")} }`;
}

/** A sponsor's address as it is written on their box. */
export const addressOf = (href: string) => new URL(href).hostname.replace(/^www\./, "");
