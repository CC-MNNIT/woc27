import type { CSSProperties } from "react";
import { sponsors as confirmed, sponsorsSection } from "@/data/site";

const HOUSES = [1, 3, 2, 4, 3, 4, 1, 3, 2, 1, 2, 4]; // mixed, so neighbours differ

/** Houses in one row of a wide screen: one row for up to five, then rows of about the same length. */
const perRow = (count: number) => (count <= 5 ? count : Math.min(5, Math.ceil(count / Math.ceil(count / 5))));

// Hidden until `sponsors` is filled in. One house per sponsor, with the logo as its shop sign: styles/village.css
export default function Sponsors({ sponsors = confirmed }) {
  if (sponsors.length === 0) return null;
  const row = perRow(sponsors.length);
  return (
    <section id="sponsors" className="village" data-few={sponsors.length <= 3 || undefined} aria-labelledby="sponsors-title">
      {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
      <img className="village-sky" src="/art/village-sky.webp" alt="" loading="lazy" decoding="async" />
      <div className="village-text">
        <h2 id="sponsors-title">{sponsorsSection.title}</h2>
        <p>{sponsorsSection.intro}</p>
      </div>
      <div className="lanes" style={{ "--wide": row } as CSSProperties}>
        <div className="lanes-painting" />
        <ul>
          {sponsors.map((sponsor, i) => (
            <li key={sponsor.name}>
              {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
              <img className="house" src={`/art/village-house-${HOUSES[i % HOUSES.length]}.webp`} alt="" loading="lazy" decoding="async" />
              <a href={sponsor.href}>
                <span className="sign">
                  {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                  <img src="/art/village-sign.webp" alt="" loading="lazy" decoding="async" />
                  {/* eslint-disable-next-line @next/next/no-img-element -- shown exactly as supplied */}
                  <img className="sign-logo" src={`/sponsors/${sponsor.logo}`} alt={sponsor.name} loading="lazy" decoding="async" />
                </span>{" "}
                <span className="sign-tier">{sponsor.tier}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
