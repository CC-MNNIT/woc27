import type { CSSProperties } from "react";
import { sponsorsSection } from "@/content/sponsors";
import type { Sponsor } from "@/content/types";
import type { planBoard } from "@/lib/board";
import { addressOf } from "@/lib/street";
import Picture from "./Picture";

const css = (style: Record<string, number | string>) => style as CSSProperties;

/** Wood for wide and for small screens, as an ink sketch or lit. */
const Wood = ({ lit }: { lit?: boolean }) => (
  <div className={`board-wood ${lit ? "board-lit" : ""}`}>
    {(["top", "row", "foot"] as const).map((part) =>
      part === "row" ? (
        <div key={part} className="board-planks" />
      ) : (
        <picture key={part}>
          <source media="(max-width: 55.99rem), (max-aspect-ratio: 105/100), (max-height: 34.99rem)" srcSet={`/art/village-board-tall-${part}${lit ? "" : "-ink"}.webp`} />
          {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
          <img className={`board-${part}`} src={`/art/village-board-${part}${lit ? "" : "-ink"}.webp`} alt="" loading="lazy" decoding="async" />
        </picture>
      ),
    )}
  </div>
);

/** The lamplighter or his cat, larger than in the street: they come, wait, and leave the other way. */
const Walker = ({ who, out }: { who: "man" | "cat"; out: string }) => (
  <div className={`walker walker-${who}`}>
    <div className="walker-comes">
      <div className="walker-window walker-in">
        <Picture name={`village-${who}`} />
      </div>
      <div className="walker-window walker-waits">
        <Picture name={`village-${who}`} />
      </div>
      <div className="walker-window walker-given">
        <Picture name={out} />
      </div>
      <div className="walker-window walker-out">
        <Picture name={out} />
      </div>
    </div>
  </div>
);

/** In front of the finished street: a wooden board with a parchment for each sponsor, saying what they do. The lamplighter leaves his
    flame in its lantern, and from there a flame goes to the candle of each sponsor. When happens what: lib/board.ts. How: styles/board.css. */
export default function Board({ slips, plan }: { slips: (Sponsor | null)[]; plan: ReturnType<typeof planBoard> }) {
  const { next, go, board } = sponsorsSection;
  return (
    <div
      className="board-place"
      style={css({ "--from": plan.from, "--rises": plan.rises, "--comes": plan.comes, "--lantern": plan.lantern, "--leaves": plan.leaves, "--gone": plan.gone, "--flight": plan.flight, "--columns": plan.columns, "--rows": plan.rows })}
    >
      <div className="board" data-few={plan.rows < 3 || undefined}>
        <div className="board-rises">
          <Wood />
          <Wood lit />
          <div className="board-lantern">
            <Picture name="village-lantern-ink" />
            <i className="board-glow" />
            <Picture name="village-lantern" className="board-lit" />
          </div>
          <p className="board-say">{board}</p>
          <ul className="board-slips">
            {slips.map((sponsor, i) => {
              const { main, column, below, at } = plan.slips[i];
              const paper = main ? "main" : (i % 2) + 1;
              return (
                <li key={sponsor?.name ?? "next"} className="slip" data-main={main || undefined} style={css({ "--column": column, "--below": below, "--at": at })}>
                  <div className="slip-hangs">
                    {["-ink", ""].map((ink) => (
                      <picture key={ink} className={ink ? "" : "slip-lit"}>
                        <source media="(max-width: 55.99rem), (max-aspect-ratio: 105/100), (max-height: 34.99rem)" srcSet={`/art/village-slip-tall${ink}.webp`} />
                        {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                        <img className="slip-paper" src={`/art/village-slip-${paper}${ink}.webp`} alt="" loading="lazy" decoding="async" />
                      </picture>
                    ))}
                    {sponsor ? (
                      // eslint-disable-next-line @next/next/no-img-element -- shown exactly as supplied
                      <img className="slip-logo" src={`/sponsors/${sponsor.logo}`} alt={sponsor.name} loading="lazy" decoding="async" />
                    ) : (
                      <p className="slip-logo slip-next">{next.title}</p>
                    )}
                    <p className="slip-about">{sponsor ? sponsor.about : next.about}</p>
                    <a href={sponsor ? sponsor.href : next.link.href}>{sponsor ? go.replace("{address}", addressOf(sponsor.href)) : next.link.label}</a>
                    <span className="slip-candle">
                      <Picture name="village-candle-ink" />
                      <Picture name="village-candle" className="slip-lit" />
                    </span>
                  </div>
                  <span className="slip-flame">
                    <span>
                      <Picture name="village-candle-flame" />
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
        <Walker who="man" out="village-man-out" />
        <Walker who="cat" out="village-cat" />
      </div>
    </div>
  );
}
