import type { CSSProperties } from "react";
import { sponsorsSection } from "@/content/sponsors";
import type { Sponsor } from "@/content/types";
import { planShelves, planShop } from "@/lib/shop";
import { hillFrames, shares, turns } from "@/lib/street";
import Front from "./Front";
import Lamplighter from "./Lamplighter";
import Picture from "./Picture";
import Snow from "./Snow";
import WayBack from "./WayBack";

const at = (time: number, more?: Record<string, number>) => ({ "--at": time, ...more }) as CSSProperties;

// Places in the street are in the units of the shop's painting, art/village/shop.js: --x from its left edge.
const SHOP = 380; // its middle
const HOUSES = [{ x: -435, house: 3 }, { x: -790, house: 1 }, { x: 960, house: 2 }, { x: 1310, house: 4 }, { x: 1660, house: 1 }];
const LAMPS = [-175, 890];
const LANE = 380; // from one picture of the houses far behind to the next
const FAR = 5; // so many of them to each side, enough for a very wide window
const lane = Array.from({ length: FAR * 2 + 1 }, (_, i) => ({ x: SHOP + (i - FAR) * LANE, tile: (i % 3) + 1 }));

/** The later, the further the light has to go from the lantern. */
const reaches = (x: number) => Math.round(Math.abs(x) / 130) + 1;

// Hogsmeade at night, as an ink sketch. A lamplighter comes down from the castle and lights the lantern beside the dark window of a big
// old shop. The shop gets its colour, we go up to the window, the frost melts, and the sponsors stand on the shelves: Front.tsx.
// lib/shop.ts plans it, styles/village.css moves it. docs/07-sponsors.md
export default function Street({ sponsors }: { sponsors: Sponsor[] }) {
  const { shelves, letter } = planShelves(sponsors);
  const plan = planShop(shelves.length);
  const { castle, down, comes, lights, leaves, near } = plan;

  return (
    <section
      id="sponsors"
      className="village"
      style={{ "--stay": plan.stay, "--arrive": plan.arrive, "--lights": lights, "--near": near.from, "--there": near.to, "--rows": shelves.length } as CSSProperties}
      aria-labelledby="sponsors-title"
    >
      <WayBack />
      <div className="village-walk">
        <div className="village-scene">
          <div className="village-street">
            <div className="village-sky">
              <Picture name="village-sky-ink" />
              <Picture name="village-sky" className="comes" style={at(20, { "--takes": 60 })} />
            </div>
            <div className="village-hill">
              <Picture name="village-hill-ink" />
              <Picture name="village-hill" className="comes" style={at(castle, { "--takes": 30 })} />
              <Picture name="village-hill-windows" className="comes" style={at(castle, { "--takes": 7 })} />
              {turns.map(([x, y], i) => (
                <Picture key={i} name="village-spark" className="village-spark comes" style={{ left: `${x}%`, top: `${y}%`, ...at(down.from + shares[i] * (down.to - down.from)) }} />
              ))}
              <style>{hillFrames()}</style>
              <div className="hill-way" style={{ "--from": down.from, "--to": down.to } as CSSProperties}>
                <div className="hill-look">
                  <div className="hill-flame" />
                  <div className="hill-man">
                    <Picture name="village-lamplighter" />
                  </div>
                </div>
              </div>
            </div>
            <div className="village-text">
              <h2 id="sponsors-title">{sponsorsSection.title}</h2>
              <p>{sponsorsSection.intro}</p>
            </div>

            <div className="street">
              {lane.map(({ x, tile }) => (
                <Picture key={x} name={`village-lane-${tile}-ink`} className="street-lane" style={{ "--x": x } as CSSProperties} />
              ))}
              {lane.map(({ x, tile }) => (
                <Picture key={x} name={`village-lane-${tile}`} className="street-lane comes" style={at(lights + reaches(x), { "--x": x, "--takes": 6 })} />
              ))}
              {HOUSES.map(({ x, house }) => (
                <div key={x} className="street-house" style={{ "--x": x } as CSSProperties}>
                  <Picture name={`village-house-${house}-ink`} />
                  <Picture name={`village-house-${house}`} className="comes" style={at(lights + reaches(x), { "--takes": 6 })} />
                  <Picture name={`village-house-${house}-windows`} className="comes" style={at(lights + reaches(x) + 4)} />
                </div>
              ))}
              <div className="street-shop">
                <Picture name="shop-house-ink" />
                <Picture name="shop-house-near" className="comes" style={at(lights + 1)} />
                <Picture name="shop-house-mid" className="comes" style={at(lights + 3, { "--takes": 5 })} />
                <Picture name="shop-house" className="comes" style={at(lights + 6, { "--takes": 5 })} />
                {/* one floor after another */}
                {[1, 2, 3].map((floor) => (
                  <Picture key={floor} name={`shop-house-windows-${floor}`} className="comes" style={at(lights + 4 + floor * 2.5, { "--takes": 2 })} />
                ))}
              </div>
              {LAMPS.map((x) => (
                <div key={x} className="street-lamp" style={{ "--x": x } as CSSProperties}>
                  <Picture name="village-lamp-ink" />
                  <Picture name="village-lamp-light" className="street-light comes" style={at(lights + reaches(x) + 2)} />
                  <Picture name="village-lamp" className="comes" style={at(lights + reaches(x) + 2)} />
                </div>
              ))}
              <div className="street-lantern">
                <Picture name="village-lantern-ink" />
                <Picture name="village-lantern" className="comes" style={at(lights, { "--takes": 2 })} />
                <span className="lantern-glow comes" style={at(lights, { "--takes": 6 })}>
                  <i />
                </span>
              </div>
              <Lamplighter comes={comes} lights={lights} leaves={leaves} />
            </div>
            <Snow />
          </div>
          <Front shelves={shelves} letter={letter} plan={plan} />
        </div>
      </div>
    </section>
  );
}
