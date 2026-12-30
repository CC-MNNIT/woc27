import type { CSSProperties } from "react";
import { sponsorsSection } from "@/content/sponsors";
import type { Sponsor } from "@/content/types";
import { addressOf } from "@/lib/street";
import Picture from "./Picture";

/** What each shelf holds, and how many different ones are painted */
const KINDS = { top: ["shop-case", 0], big: ["shop-trunk", 4], middle: ["shop-box", 5], small: ["shop-jar", 4] } as const;

/** What the link says aloud: whose site it opens, and what they are to us */
const nameOf = ({ name, href, tag }: Sponsor) => [sponsorsSection.visit.replace("{name}", name).replace("{address}", addressOf(href)), tag].filter(Boolean).join(". ");

/** One sponsor: a trunk, a box, a jar or the glass case, with the logo and what they do on its label. All of it is the link. */
export default function Box({ sponsor, index, picture }: { sponsor: Sponsor; index: number; picture: number }) {
  const [kind, kinds] = KINDS[sponsor.place];
  const about = `about-${sponsor.logo.replace(/\W/g, "-")}`;
  return (
    <li className="item" style={{ "--late": index } as CSSProperties}>
      <a className="box" href={sponsor.href} aria-label={nameOf(sponsor)} aria-describedby={about}>
        <Picture name={kinds ? `${kind}-${(picture % kinds) + 1}` : kind} className="box-picture" />
        {!kinds && <Picture name="shop-label" className="box-paper" />}
        <span className="box-label">
          <span className="box-words">
            {/* eslint-disable-next-line @next/next/no-img-element -- shown exactly as supplied */}
            <img className="box-logo" src={`/sponsors/${sponsor.logo}`} alt="" loading="lazy" decoding="async" />
            <span id={about} className="box-about">
              {sponsor.about}
            </span>
          </span>
        </span>
        <span className="box-lid" aria-hidden="true">
          {sponsor.tag && (
            <span className="box-tag">
              <span>{sponsor.tag}</span>
            </span>
          )}
          <span className="box-address">{addressOf(sponsor.href)}</span>
          <svg className="box-arrow" viewBox="0 0 12 12">
            <path d="M3 9 9 3M4 3h5v5" />
          </svg>
        </span>
      </a>
    </li>
  );
}

/** Until there is a main sponsor: a wand that waits in the glass case. Nothing to click, for there is only one invitation. */
export const EmptyCase = () => (
  <div className="item item-empty">
    <div className="box">
      <Picture name="shop-case" className="box-picture" />
      <p className="case-waits">
        <Picture name="shop-floating" />
        <span>{sponsorsSection.waiting}</span>
      </p>
    </div>
  </div>
);
