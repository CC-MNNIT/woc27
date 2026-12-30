import type { CSSProperties } from "react";
import { sponsorsSection } from "@/content/sponsors";
import type { Sponsor } from "@/content/types";
import type { planShelves, planShop } from "@/lib/shop";
import Box, { EmptyCase } from "./Box";
import { Letter, Plank } from "./Letter";
import Picture from "./Picture";

type Props = ReturnType<typeof planShelves<Sponsor>> & { plan: ReturnType<typeof planShop> };

const [ACROSS, DOWN] = [6, 3]; // pieces of frost
const LANTERN = { x: -0.5, y: 0.6 }; // it hangs beside the window, and the frost melts from there
const frost = Array.from({ length: ACROSS * DOWN }, (_, i) => {
  const [x, y] = [i % ACROSS, Math.floor(i / ACROSS)];
  return { x, y, far: Math.hypot(x - LANTERN.x, y - LANTERN.y) / Math.hypot(ACROSS - 1 - LANTERN.x, DOWN - 1 - LANTERN.y) };
});
const MELTS = 9; // how long one piece takes
const CORNERS = ["top-left", "top-right", "bottom-left", "bottom-right"];

/** The shop's window from near by: a shelf for everyone who gives as much, and the letter to the next sponsor. styles/shop.css */
export default function Front({ shelves, letter, plan }: Props) {
  const last = shelves.length - 1;
  return (
    <div className="front" style={{ "--melts": plan.frost.from, "--clear": plan.frost.to, "--slide": plan.slide.from, "--slid": plan.slide.to } as CSSProperties}>
      <div className="front-top">
        <Picture name="shop-top" className="if-wide" />
        <Picture name="shop-top-tall" className="if-tall" />
        <p>{sponsorsSection.sign}</p>
      </div>
      <div className="front-glass">
        <div className="shop-shelves">
          {shelves.map(({ place, items }, row) => (
            <div key={row} className="shop-shelf" data-place={place} data-board={(row % 2) + 1} style={{ "--n": items.length, "--at": plan.names[row] } as CSSProperties}>
              {place === "top" && !items.length && <EmptyCase />}
              {place === "things" && <Things row={row} letter={letter === "shelf" && row === last} at={plan.letter} />}
              {items.length > 0 && (
                <ul>
                  {items.map((sponsor, i) => (
                    <Box key={sponsor.name} sponsor={sponsor} index={i} picture={i + row} />
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
        {CORNERS.map((corner) => (
          <Picture key={corner} name="shop-corner" className={`front-corner ${corner}`} />
        ))}
        <div className="frost">
          {frost.map(({ x, y, far }, i) => (
            <Picture
              key={i}
              name={`shop-frost-${((x + y) % 2) + 1}`}
              style={{ "--fx": x + ((i * 7) % 5 - 2) * 0.09, "--fy": y + ((i * 3) % 5 - 2) * 0.05, "--at": Math.round((plan.frost.from + far * (plan.frost.to - plan.frost.from - MELTS)) * 10) / 10, "--takes": MELTS, scale: `${x % 3 ? 1 : -1} ${y % 2 ? -1 : 1}` } as CSSProperties}
            />
          ))}
        </div>
      </div>
      <Picture name="shop-post" className="front-post" />
      <Picture name="shop-post" className="front-post front-post-right" />
      <div className="front-foot">
        <Picture name="shop-foot" className="if-wide" />
        <Picture name="shop-foot-tall" className="if-tall" />
        {letter === "plank" && <Plank at={plan.letter} />}
      </div>
    </div>
  );
}

/** The shopkeeper's own shelf. The letter to the next sponsor stands in its middle, between a candle and a quill. */
function Things({ row, letter, at }: { row: number; letter: boolean; at: number }) {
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
      <Letter at={at} />
      <Picture name="shop-quill" className="quill" />
      <Picture name="shop-things-4" className="things-owl" />
      <Picture name="shop-things-3" className="if-wide" />
    </div>
  );
}
