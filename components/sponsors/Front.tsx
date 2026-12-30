import type { CSSProperties } from "react";
import { sponsorsSection } from "@/content/sponsors";
import type { Sponsor } from "@/content/types";
import type { planShelves } from "@/lib/shop";
import Box, { EmptyCase } from "./Box";
import { Letter, Plank } from "./Letter";
import Picture from "./Picture";

type Props = ReturnType<typeof planShelves<Sponsor>>;

/** The shop's window from near by: a shelf for everyone who gives as much, and the letter to the next sponsor.
    Its shutter is up unless StreetStage.tsx lets it down. styles/shop.css */
export default function Front({ shelves, letter }: Props) {
  const last = shelves.length - 1;
  return (
    <div className="front">
      <div className="front-top">
        <Picture name="shop-top" className="if-wide" />
        <Picture name="shop-top-tall" className="if-tall" />
        <p>{sponsorsSection.sign}</p>
      </div>
      <div className="front-glass">
        <div className="shop-shelves">
          {shelves.map(({ place, items }, row) => (
            <div key={row} className="shop-shelf" data-place={place} data-board={(row % 2) + 1} style={{ "--n": items.length } as CSSProperties}>
              {place === "top" && !items.length && <EmptyCase />}
              {place === "things" && <Things row={row} letter={letter === "shelf" && row === last} />}
              {items.length > 0 && (
                <ul>
                  {items.map((sponsor, i) => (
                    <Box key={sponsor.name} sponsor={sponsor} picture={i + row} />
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
        <div className="shutter">
          <Picture name="shop-shutter" className="if-wide" />
          <Picture name="shop-shutter-tall" className="if-tall" />
        </div>
      </div>
      <Picture name="shop-post" className="front-post" />
      <Picture name="shop-post" className="front-post front-post-right" />
      <div className="front-foot">
        <Picture name="shop-foot" className="if-wide" />
        <Picture name="shop-foot-tall" className="if-tall" />
        {letter === "plank" && <Plank />}
      </div>
    </div>
  );
}

/** The shopkeeper's own shelf. The letter to the next sponsor stands in its middle, between a candle and a quill. */
function Things({ row, letter }: { row: number; letter: boolean }) {
  if (!letter)
    return (
      <div className="things">
        {[4, 3, 1, 2].map((k) => (
          <Picture key={k} name={`shop-things-${((k + row) % 4) + 1}`} />
        ))}
      </div>
    );
  return (
    <div className="things">
      <Picture name="shop-things-1" className="if-wide" />
      <span className="things-candle">
        <Picture name="shop-things-2" />
        <Picture name="village-candle-flame" className="candle-light" />
      </span>
      <Letter />
      <Picture name="shop-quill" className="quill" />
      <Picture name="shop-things-4" className="things-owl" />
      <Picture name="shop-things-3" className="if-wide" />
    </div>
  );
}
