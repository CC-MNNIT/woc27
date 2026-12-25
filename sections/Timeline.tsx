import type { CSSProperties } from "react";
import MapWalk from "@/components/MapWalk";
import { timeline, timelineSection } from "@/data/site";
import { MAPS, PLACE, PLACE_SCALE, placeStops, SHAPES } from "@/lib/map/layout";

/** Positions on both maps, as custom properties. styles/map.css picks the ones for the map on screen. */
function boxes(give: (shape: (typeof SHAPES)[number]) => (number | string)[]) {
  const style: Record<string, string> = {};
  for (const shape of SHAPES) {
    const { w, h } = MAPS[shape];
    const [x, y, width, more] = give(shape) as [number, number, number, string | number | undefined];
    style[`--${shape}-x`] = `${((x / w) * 100).toFixed(2)}%`;
    style[`--${shape}-y`] = `${((y / h) * 100).toFixed(2)}%`;
    style[`--${shape}-w`] = `${((width / w) * 100).toFixed(2)}%`;
    if (more) style[`--${shape}-side`] = String(more);
  }
  return style as CSSProperties;
}

function Picture({ name, spot }: { name: string; spot: number }) {
  const style = boxes((shape) => {
    const k = PLACE_SCALE[shape];
    const [x, y] = MAPS[shape].spots[spot].foot!;
    return [x - (PLACE.w / 2) * k, y - PLACE.foot * k, PLACE.w * k];
  });
  // Already the right size, and too small to gain from next/image.
  // oxlint-disable-next-line next/no-img-element
  return <img className="map-place" src={`/art/map-${name}.webp`} alt="" width={PLACE.w} height={PLACE.h} loading="lazy" style={style} />;
}

export default function Timeline() {
  const { placed, spare } = placeStops(timeline);
  return (
    <section id="timeline" className="map-section">
      <div className="map">
        <picture>
          <source media="(min-width: 75rem)" srcSet="/art/map-wide.webp" width={MAPS.wide.w} height={MAPS.wide.h} />
          <img className="map-sheet" src="/art/map-tall.webp" alt="" width={MAPS.tall.w} height={MAPS.tall.h} loading="lazy" />
        </picture>
        <div className="map-title">
          <h2>{timelineSection.title}</h2>
        </div>
        {spare.map(({ spot, picture }) => picture && <Picture key={spot} name={picture} spot={spot} />)}
        <MapWalk />
        <ol>
          {placed.map(({ stop, spot, picture }) => (
            <li key={stop.title} className="map-stop" data-note={stop.note}>
              {picture && <Picture name={picture} spot={spot} />}
              <div
                className="map-words"
                style={{
                  ...boxes((shape) => {
                    const { along, words } = MAPS[shape].spots[spot];
                    return stop.note && along ? [...along, "center"] : words;
                  }),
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
    </section>
  );
}
