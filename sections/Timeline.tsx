import { io } from "next/cache";
import { type CSSProperties, Suspense } from "react";
import MapWalk from "@/components/MapWalk";
import { timeline, timelineSection } from "@/content/timeline";
import { getSchedule } from "@/db/queries/schedule";
import { DRAWN, MAPS, PLACE, PLACE_SCALE, placeStops, type Shape, SHAPES, TIMES } from "@/lib/map/layout";
import { DEFAULT_SCHEDULE, type Schedule } from "@/lib/teams/dates";
import { timelineOn } from "@/lib/teams/words";

// On a laptop the painted castle gets smaller and becomes the ink drawing beside the title. Then, as the page scrolls, the road,
// the country and the stops are drawn. The stops are CSS (styles/map.css), the rest is one canvas (lib/map/ink.ts). Without them,
// this is simply the finished map.

type Vars = Record<`--${string}`, string | number>;

const style = (vars: Vars) => vars as CSSProperties;
const round = (n: number) => +n.toFixed(4);
/** Everything on the map is measured in hundredths of its width, also its height. */
const part = (n: number, shape: Shape) => `${round((n / MAPS[shape].w) * 100)}cqw`;
const span = (on: number, [from, to]: readonly number[]) => [round(on + from), round(on + to)] as const;

/** Positions on both maps, as custom properties. styles/map.css picks the ones for the map on screen. */
function boxes(give: (shape: Shape) => { x: number; y: number; w: number; side?: string }) {
  const vars: Vars = {};
  for (const shape of SHAPES) {
    const { x, y, w, side } = give(shape);
    vars[`--${shape}-x`] = part(x, shape);
    vars[`--${shape}-y`] = part(y, shape);
    vars[`--${shape}-w`] = part(w, shape);
    if (side) vars[`--${shape}-side`] = side;
  }
  return style(vars);
}

/** When something is drawn, on both maps: from where to where the pen goes meanwhile. */
function when(spot: number, times: readonly number[]) {
  const [wide, tall] = [span(MAPS.wide.spots[spot].on, times), span(MAPS.tall.spots[spot].on, times)];
  return style({ "--wide-from": wide[0], "--wide-to": wide[1], "--tall-from": tall[0], "--tall-to": tall[1] });
}

/** The country, the road and the castle, in the order they lie on each other. Where the map is drawn, lib/map/ink.ts does it in the canvas instead. */
const LAYERS = ["land", "road", "ink", "castle"];

/** First its lines, then its colours over them */
function Picture({ name, spot }: { name: string; spot: number }) {
  const place = boxes((shape) => {
    const k = PLACE_SCALE[shape];
    const [x, y] = MAPS[shape].spots[spot].foot!;
    return { x: x - (PLACE.w / 2) * k, y: y - PLACE.foot * k, w: PLACE.w * k };
  });
  const file = (ink: string) => (
    // oxlint-disable-next-line nextjs/no-img-element -- already the right size
    <img src={`/art/map-${name}${ink}.webp`} alt="" width={PLACE.w} height={PLACE.h} loading="lazy" decoding="async" />
  );
  return (
    <div className="map-place" style={place}>
      <div className="map-both map-fades" style={when(spot, TIMES.lines)}>
        {file("-ink")}
      </div>
      <div className="map-both map-fades" style={when(spot, TIMES.colour)}>
        {file("")}
      </div>
    </div>
  );
}

/** Where the small castle is, for the flight in styles/map.css */
const view = Object.fromEntries(SHAPES.flatMap((shape) => ["x", "y", "w"].map((name, i) => [`--${shape}-view-${name}`, round(MAPS[shape].view[i] / MAPS[shape].w)]))) as Vars;

const drawing = { src: "/art/map-view.webp", srcSet: "/art/map-view-small.webp 640w, /art/map-view.webp 1240w", loading: "lazy", decoding: "async" } as const;

/** The places with their words, and the footprints to today's. When registration opens and closes is set on /organisers. */
function Stops({ schedule }: { schedule: Schedule }) {
  const { placed, spare } = placeStops(timelineOn(timeline, schedule));
  return (
    <>
      {spare.map(({ spot, picture }) => picture && <Picture key={spot} name={picture} spot={spot} />)}
      <MapWalk dates={placed.map(({ stop }) => stop.date)} />
      <ol>
        {placed.map(({ stop, spot, picture, last }) => (
          <li key={stop.title} className="map-stop" data-note={stop.note}>
            {picture && <Picture name={picture} spot={spot} />}
            <div
              className="map-words map-both map-fades"
              style={{
                ...boxes((shape) => {
                  const { along, words } = MAPS[shape].spots[spot];
                  const [x, y, w, side] = (stop.note && along ? [...along, "center"] : words) as [number, number, number, string];
                  return { x, y, w, side };
                }),
                ...when(spot, last ? TIMES.castle.words : TIMES.words),
                ...(stop.note && { "--wide-turn": `${MAPS.wide.spots[spot].turn}deg`, "--tall-turn": `${MAPS.tall.spots[spot].turn}deg` }),
              }}
            >
              <h3>{stop.title}</h3>
              <p>
                <time dateTime={stop.date.includes("T") ? `${stop.date}+05:30` : stop.date}>{stop.when}</time>
              </p>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

async function LiveStops() {
  await io();
  return <Stops schedule={await getSchedule()} />;
}

export default function Timeline() {
  return (
    <section id="timeline" className="map-section" style={style({ ...view, "--wide-end": DRAWN.wide, "--tall-end": DRAWN.tall })}>
      <div className="map-scene">
        <div className="map">
          <picture>
            <source media="(min-width: 75rem)" srcSet="/art/map-wide.webp" width={MAPS.wide.w} height={MAPS.wide.h} />
            <img className="map-sheet" src="/art/map-tall.webp" alt="" width={MAPS.tall.w} height={MAPS.tall.h} loading="lazy" decoding="async" />
          </picture>
          {SHAPES.map((shape) =>
            LAYERS.map((name) => (
              // oxlint-disable-next-line nextjs/no-img-element -- already the right size
              <img key={shape + name} className={`map-layer map-${shape}`} src={`/art/map-${shape}-${name}.webp`} alt="" width={MAPS[shape].w} height={MAPS[shape].h} loading="lazy" decoding="async" />
            )),
          )}
          <canvas className="map-ink" aria-hidden="true" />
          {/* oxlint-disable-next-line nextjs/no-img-element -- already the right size */}
          <img className="map-view" {...drawing} alt="" sizes="26rem" width={1920} height={1080} style={boxes((shape) => ({ x: MAPS[shape].view[0], y: MAPS[shape].view[1], w: MAPS[shape].view[2] }))} />
          <div className="map-title">
            <h2>{timelineSection.title}</h2>
          </div>
          <Suspense fallback={<Stops schedule={DEFAULT_SCHEDULE} />}>
            <LiveStops />
          </Suspense>
        </div>
        {/* The castle the rooms ended with, and the same castle in ink under it */}
        <div className="map-plate" aria-hidden="true">
          {["", " map-beyond"].map((side) => (
            <div key={side} className={`map-lines${side}`}>
              {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
              <img className="castle-picture" {...drawing} alt="" sizes="100vw" />
            </div>
          ))}
          <div className="map-paint">
            {/* oxlint-disable-next-line nextjs/no-img-element -- already sized and compressed */}
            <img className="castle-picture" src="/art/castle-wide.webp" alt="" loading="lazy" decoding="async" />
          </div>
        </div>
      </div>
    </section>
  );
}
