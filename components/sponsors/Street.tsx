import type { CSSProperties } from "react";
import { sponsorsSection } from "@/content/sponsors";
import type { Sponsor } from "@/content/types";
import { planShelves, planShop } from "@/lib/shop";
import { PIECES, turns } from "@/lib/street";
import Front from "./Front";
import Picture from "./Picture";
import Snow from "./Snow";
import StreetStage from "./StreetStage";

// Hogsmeade at night, as an ink sketch. A lamplighter comes down from the castle and lights the lantern beside the closed window of a big
// old shop. The shop gets its colour, we go up to the window, its shutter rolls up, and the sponsors stand on the shelves: Front.tsx.
// StreetStage.tsx draws all this. The pictures here are the finished street, for those without JavaScript or who want no motion.
// docs/07-sponsors.md
export default function Street({ sponsors }: { sponsors: Sponsor[] }) {
  const { shelves, letter } = planShelves(sponsors);
  const plan = planShop(shelves.length);
  return (
    <section id="sponsors" className="village" style={{ "--stay": plan.stay, "--arrive": plan.arrive, "--rows": shelves.length } as CSSProperties} aria-labelledby="sponsors-title">
      <div className="village-walk">
        <div className="village-scene">
          <div className="village-street">
            <div className="village-sky">
              <Picture name="village-sky" />
            </div>
            <div className="village-hill">
              <Picture name="village-hill" />
              <Picture name="village-hill-windows" />
              {turns.map(([x, y], i) => (
                <Picture key={i} name="village-spark" className="village-spark" style={{ left: `${x}%`, top: `${y}%` }} />
              ))}
            </div>
            <div className="street">
              {PIECES.map(({ name, x, y, w, h, passing }, i) =>
                passing ? null : (
                  <Picture key={i} name={name} className={name === "shop-house" ? "street-shop" : undefined} style={{ "--x": x - w / 2, "--y": y, "--w": w, "--h": h } as CSSProperties} />
                ),
              )}
            </div>
            <StreetStage plan={plan} />
            <div className="village-text">
              <h2 id="sponsors-title">{sponsorsSection.title}</h2>
              <p>{sponsorsSection.intro}</p>
            </div>
            <Snow />
          </div>
          <Front shelves={shelves} letter={letter} />
        </div>
      </div>
    </section>
  );
}
