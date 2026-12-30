import type { CSSProperties, ReactNode } from "react";
import { sponsorsSection } from "@/content/sponsors";
import type { Sponsor } from "@/content/types";
import { addressOf } from "@/lib/street";
import Drop from "./Drop";
import Picture from "./Picture";
import { Lamplighter, StreetLamp } from "./StreetLane";

const HOUSES = [1, 3, 2, 4, 3, 4, 1, 2, 3]; // the pictures, mixed so that neighbours differ. The first sponsor's is "main"

type Props = { sponsor: Sponsor | null; place: { x: number; at: number; back: boolean }; index: number; count: number };

/** A small board that hangs under the sign */
const Plank = ({ className, children }: { className?: string; children: ReactNode }) => (
  <span className={`shop-plank ${className ?? ""}`}>
    <Picture name="village-plank-ink" />
    <Picture name="village-plank" className="shop-lit" />
    <span>{children}</span>
  </span>
);

/** What the link says aloud: whose site it opens, and what they are to us */
const nameOf = ({ name, href, tier, flag }: Sponsor) =>
  [sponsorsSection.visit.replace("{name}", name).replace("{address}", addressOf(href)), tier, flag].filter(Boolean).join(". ");

/** One sponsor's house with its sign. On small screens the houses stand in pairs, the first one alone, and every row
    has a lamp and a lamplighter of its own. */
export default function Shop({ sponsor, place, index, count }: Props) {
  const house = index ? HOUSES[(index - 1) % HOUSES.length] : "main";
  const alone = index === 0 || (index === count - 1 && index % 2 === 1);
  const side = alone ? "alone" : index % 2 ? "left" : "right";
  const last = index >= count - 2 && side !== "right";
  const sign = (
    <span className="shop-sign">
      <Picture name="village-sign-ink" />
      <Picture name="village-sign" className="shop-lit" />
      {sponsor ? (
        // eslint-disable-next-line @next/next/no-img-element -- shown exactly as supplied
        <img className="shop-logo" src={`/sponsors/${sponsor.logo}`} alt={sponsor.name} loading="lazy" decoding="async" />
      ) : (
        <span className="shop-logo shop-soon">{sponsorsSection.soon}</span>
      )}
    </span>
  );
  return (
    <li
      className="shop"
      data-main={index === 0 || undefined}
      data-back={place.back || undefined}
      data-side={side}
      data-last={last || undefined}
      style={{ "--x": place.x, "--at": place.at } as CSSProperties}
    >
      {side !== "right" && (
        <div className="shop-row">
          <Picture name="village-lane-2-ink" />
          <Picture name="village-lane-3-ink" />
          <Picture name="village-lane-2" className="street-stretch" />
          <Picture name="village-lane-3" className="street-stretch" />
        </div>
      )}
      <div className="shop-house">
        <Picture name={`village-house-${house}-ink`} />
        <Picture name={`village-house-${house}-near`} className="shop-near" />
        <Picture name={`village-house-${house}-mid`} className="shop-mid" />
        <Picture name={`village-house-${house}`} className="shop-whole" />
        <Picture name={`village-house-${house}-windows`} className="shop-windows" />
        {sponsor?.flag && (
          <span className="shop-flag" aria-hidden="true">
            <span className="shop-flag-pole" />
            <span className="shop-flag-cloth">
              <span className="shop-flag-text">{sponsor.flag}</span>
            </span>
          </span>
        )}
      </div>
      {sponsor ? (
        <a className="shop-front" href={sponsor.href} aria-label={nameOf(sponsor)}>
          {sign}
          {sponsor.tier && <Plank>{sponsor.tier}</Plank>}
          <Plank className="shop-address">{addressOf(sponsor.href)}</Plank>
          <Drop />
        </a>
      ) : (
        <div className="shop-front">{sign}</div>
      )}
      {side !== "right" && (
        <>
          <StreetLamp />
          <Lamplighter />
        </>
      )}
    </li>
  );
}
