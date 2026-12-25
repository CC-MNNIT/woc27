import type { CSSProperties } from "react";
import { sponsors, sponsorsSection } from "@/data/site";

const HOUSES = [1, 3, 2, 4, 3, 4, 1, 3, 2, 1, 2, 4]; // mixed, so neighbours differ

/** Houses in one row of a wide screen: one row for up to five, then rows of about the same length. */
const perRow = (count: number) => (count <= 5 ? count : Math.min(5, Math.ceil(count / Math.ceil(count / 5))));

// eslint-disable-next-line @next/next/no-img-element -- already sized and compressed
const board = <img src="/art/village-sign.webp" alt="" loading="lazy" decoding="async" />;

const EMPTY = 3; // houses on the street while `sponsors` is empty

// One house per sponsor, with the logo as its shop sign: styles/village.css. Until `sponsors` is filled in, the signs
// say that the names are coming.
export default function Sponsors() {
  const houses = sponsors.length ? sponsors : Array.from({ length: EMPTY }, () => null);
  const row = perRow(houses.length);
  return (
    <section id="sponsors" className="village" data-few={houses.length <= 3 || undefined} aria-labelledby="sponsors-title">
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      <img className="village-sky" src="/art/village-sky.webp" alt="" loading="lazy" decoding="async" />
      <div className="village-text">
        <h2 id="sponsors-title">{sponsorsSection.title}</h2>
        <p>{sponsorsSection.intro}</p>
      </div>
      <div className="lanes" style={{ "--wide": row } as CSSProperties}>
        <div className="lanes-painting" />
        <ul>
          {houses.map((sponsor, i) => (
            <li key={sponsor?.name ?? i}>
              {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
              <img className="house" src={`/art/village-house-${HOUSES[i % HOUSES.length]}.webp`} alt="" loading="lazy" decoding="async" />
              {sponsor ? (
                <a className="shop" href={sponsor.href}>
                  <span className="sign">
                    {board}
                    {/* eslint-disable-next-line @next/next/no-img-element -- shown exactly as supplied */}
                    <img className="sign-logo" src={`/sponsors/${sponsor.logo}`} alt={sponsor.name} loading="lazy" decoding="async" />
                  </span>{" "}
                  <span className="sign-tier">{sponsor.tier}</span>
                </a>
              ) : (
                <div className="shop">
                  <span className="sign">
                    {board}
                    <span className="sign-logo sign-soon">{sponsorsSection.soon}</span>
                  </span>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
