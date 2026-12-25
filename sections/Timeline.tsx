import type { CSSProperties, ReactNode } from "react";
import MapWalk from "@/components/MapWalk";
import { timeline, timelineSection } from "@/content/timeline";
import { type Box, DRAWN, MAPS, PLACE, PLACE_SCALE, placeStops, type Shape, SHAPES, TIMES } from "@/lib/map/layout";

// On a laptop the painted castle gets smaller and becomes the ink drawing beside the title. Then, as the page scrolls, the road,
// the country and the stops are drawn. All of it is CSS: styles/map.css. Without it, this is simply the finished map.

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

const at = (from: number, to: number) => style({ "--from": from, "--to": to });

/** A window that slides open over a drawing that stays where it is, as if a pen passed over it. */
const Inked = ({ way, className = "", style, children }: { way: string; className?: string; style: CSSProperties; children: ReactNode }) => (
  <div className={`map-inked ${className}`} data-way={way} style={style}>
    <div>{children}</div>
  </div>
);

/** One part of a map's pictures. They are as big as the map, and `box` is the piece that shows. */
function Part({ shape, name, box, on, way, }: { shape: Shape; name: string; box: Box; on: readonly number[]; way?: string }) {
  const [x, y, w, h] = box;
  const { w: all, h: high } = MAPS[shape];
  const file = (
    // oxlint-disable-next-line nextjs/no-img-element -- already the right size
    <img src={`/art/map-${shape}-${name}.webp`} alt="" width={all} height={high} loading="lazy" decoding="async" style={{ left: part(-x, shape), top: part(-y, shape) }} />
  );
  const place = { left: part(x, shape), top: part(y, shape), width: part(w, shape), height: part(h, shape) };
  const vars = { ...at(on[0], on[1]), ...style({ "--w": part(w, shape), "--h": part(h, shape) }) };
  return way ? (
    <Inked way={way} className={`map-part map-${shape}`} style={{ ...place, ...vars }}>
      {file}
    </Inked>
  ) : (
    <div className={`map-part map-fades map-${shape}`} style={{ ...place, ...vars }}>
      {file}
    </div>
  );
}

function Land({ shape }: { shape: Shape }) {
  const { land, strokes, bridge, keep, spots } = MAPS[shape];
  const castle = spots[9].on;
  return (
    <>
      {land.map(({ box, on }) => (
        <Part key={box.join()} shape={shape} name="land" box={box} on={span(on, TIMES.land[shape])} />
      ))}
      {strokes.map(({ box, way, on }) => (
        <Part key={box.join()} shape={shape} name="road" box={box} way={way} on={on} />
      ))}
      <Part shape={shape} name="ink" box={bridge.box} way={bridge.way} on={bridge.on} />
      <Part shape={shape} name="ink" box={keep} way="up" on={span(castle, TIMES.castle.lines)} />
      <Part shape={shape} name="castle" box={bridge.box} on={span(castle, TIMES.castle.colour)} />
      <Part shape={shape} name="castle" box={keep} on={span(castle, TIMES.castle.colour)} />
    </>
  );
}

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
      <Inked way="right" className="map-both" style={when(spot, TIMES.lines)}>
        {file("-ink")}
      </Inked>
      <div className="map-both map-fades" style={when(spot, TIMES.colour)}>
        {file("")}
      </div>
    </div>
  );
}

/** Where the small castle is, for the flight in styles/map.css */
const view = Object.fromEntries(SHAPES.flatMap((shape) => ["x", "y", "w"].map((name, i) => [`--${shape}-view-${name}`, round(MAPS[shape].view[i] / MAPS[shape].w)]))) as Vars;

const drawing = { src: "/art/map-view.webp", srcSet: "/art/map-view-small.webp 640w, /art/map-view.webp 1240w", loading: "lazy", decoding: "async" } as const;

export default function Timeline() {
  const { placed, spare } = placeStops(timeline);
  return (
    <section id="timeline" className="map-section" style={style({ ...view, "--wide-end": DRAWN.wide, "--tall-end": DRAWN.tall })}>
      <div className="map-scene">
        <div className="map">
          <picture>
            <source media="(min-width: 75rem)" srcSet="/art/map-wide.webp" width={MAPS.wide.w} height={MAPS.wide.h} />
            <img className="map-sheet" src="/art/map-tall.webp" alt="" width={MAPS.tall.w} height={MAPS.tall.h} loading="lazy" />
          </picture>
          {SHAPES.map((shape) => (
            <Land key={shape} shape={shape} />
          ))}
          {/* oxlint-disable-next-line nextjs/no-img-element -- already the right size */}
          <img className="map-view" {...drawing} alt="" sizes="26rem" width={1920} height={1080} style={boxes((shape) => ({ x: MAPS[shape].view[0], y: MAPS[shape].view[1], w: MAPS[shape].view[2] }))} />
          <div className="map-title">
            <h2>{timelineSection.title}</h2>
          </div>
          {spare.map(({ spot, picture }) => picture && <Picture key={spot} name={picture} spot={spot} />)}
          <MapWalk />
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
