import type { CSSProperties } from "react";
import { sponsorsSection } from "@/content/sponsors";
import type { Sponsor } from "@/content/types";
import { hillFrames, housesFor, planStreet, shares, turns } from "@/lib/street";
import { planBoard, slipsFor } from "@/lib/board";
import Board from "./Board";
import Picture from "./Picture";
import Shop from "./Shop";
import StreetLane, { StreetLamp } from "./StreetLane";
import Snow from "./Snow";
import WayBack from "./WayBack";

// The street starts as an ink sketch. A lamplighter comes down the hill from the castle, and its lamps light as he passes. Then he
// walks along the street, each lamp brings the colour to the next house, and he is gone. lib/street.ts plans it, styles/village.css moves it.
// Then a board comes up in front of the street, with what each sponsor does: Board.tsx.
// With fewer than three sponsors, the signs of the other houses say that more are coming.
export default function Street({ sponsors }: { sponsors: Sponsor[] }) {
  const houses = housesFor(sponsors);
  const street = planStreet(houses.length);
  const slips = slipsFor(sponsors);
  const board = planBoard(slips.length, street.stay - 6);
  const places = street.lanes.flatMap((lane, back) => lane.houses.map((house) => ({ ...house, back: back > 0 })));

  return (
    <section
      id="sponsors"
      className="village"
      data-lanes={street.lanes.length}
      style={{ "--wide": street.wide, "--stay": board.stay, "--done": street.stay } as CSSProperties}
      aria-labelledby="sponsors-title"
    >
      <WayBack />
      <div className="village-walk">
        <div className="village-scene">
          <div className="village-sky">
            <Picture name="village-sky-ink" />
            <Picture name="village-sky" className="village-colour" />
          </div>
          <div className="village-hill" style={{ "--castle": street.castle, "--gate": street.down.from, "--foot": street.down.to } as CSSProperties}>
            <Picture name="village-hill-ink" />
            <Picture name="village-hill" className="village-colour" />
            <Picture name="village-hill-windows" className="village-windows" />
            {turns.map(([x, y], i) => (
              <Picture key={i} name="village-spark" className="village-spark" style={{ left: `${x}%`, top: `${y}%`, "--turn": street.hill[i], "--share": shares[i] } as CSSProperties} />
            ))}
            <style>{hillFrames()}</style>
            <div className="hill-way">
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
          {street.lanes.map((lane, i) => (
            <StreetLane key={i} lane={lane} stay={board.stay} back={i > 0} />
          ))}
          <ul className="village-houses">
            {houses.map((sponsor, i) => (
              <Shop key={sponsor?.name ?? i} sponsor={sponsor} place={places[i]} index={i} count={houses.length} />
            ))}
          </ul>
          {/* in front of the houses */}
          {street.lanes.map((lane, i) => (
            <div key={i} className="village-lamps" data-back={i > 0 || undefined}>
              {lane.lamps.map((lamp) => (
                <StreetLamp key={lamp.x} style={{ "--x": lamp.x, "--at": lamp.at } as CSSProperties} />
              ))}
            </div>
          ))}
          <Snow />
          <div className="village-dusk" style={{ "--at": board.from, "--takes": board.rises } as CSSProperties} />
          <div className="village-owl" style={{ "--from": board.from, "--to": board.leaves } as CSSProperties}>
            <span>
              {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
              <img src="/art/owlery-flight.webp" alt="" loading="lazy" decoding="async" />
            </span>
          </div>
        </div>
        <Board slips={slips} plan={board} />
      </div>
    </section>
  );
}
