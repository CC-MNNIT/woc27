"use client";
import type { IconName } from "@/data/types";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Icon from "@/components/Icon";
import SectionHeading from "@/components/SectionHeading";

type Phase = "idle" | "watch" | "cast" | "over";

const RUNES: { name: string; icon: IconName; color: string; tone: number }[] = [
  { name: "Flame", icon: "cauldron", color: "#c4553f", tone: 262 },
  { name: "Quill", icon: "feather", color: "#c7a56a", tone: 330 },
  { name: "Vision", icon: "orb", color: "#9a8bb8", tone: 392 },
  { name: "Wisdom", icon: "book", color: "#7f9b83", tone: 523 },
];
const RANKS: [number, string][] = [[0, "Novice"], [3, "Apprentice"], [6, "Spellcaster"], [10, "Archmage"]];
const BEST_KEY = "woc27-trial-best";

const NUMERALS = ["I", "II", "III", "IV"];

const rankFor = (score: number) => [...RANKS].reverse().find(([min]) => score >= min)![1];
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const noSubscription = () => () => {};
const readBest = () => {
  try { return Number(localStorage.getItem(BEST_KEY)) || 0; } catch { return 0; }
};

export default function SpellTrial() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [lit, setLit] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const storedBest = useSyncExternalStore(noSubscription, readBest, () => 0);
  const [sessionBest, setBest] = useState(0);
  const best = Math.max(storedBest, sessionBest);
  const sequence = useRef<number[]>([]);
  const step = useRef(0);
  const run = useRef(0);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => {
    return () => { run.current += 1; audio.current?.close(); };
  }, []);

  const flash = async (index: number) => {
    setLit(index);
    const ctx = audio.current;
    if (ctx) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = RUNES[index].tone;
      gain.gain.setValueAtTime(0.12, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
      osc.connect(gain).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.4);
    }
    await wait(350);
    setLit(null);
  };

  const nextRound = async () => {
    const id = run.current;
    setPhase("watch");
    sequence.current.push(Math.floor(Math.random() * RUNES.length));
    step.current = 0;
    await wait(700);
    for (const index of sequence.current) {
      if (id !== run.current) return;
      await flash(index);
      await wait(180);
    }
    if (id === run.current) setPhase("cast");
  };

  const start = () => {
    audio.current ||= new AudioContext();
    run.current += 1;
    sequence.current = [];
    setScore(0);
    nextRound();
  };

  const cast = (index: number) => {
    if (phase !== "cast") return;
    flash(index);
    if (sequence.current[step.current] !== index) return setPhase("over");
    step.current += 1;
    if (step.current < sequence.current.length) return;

    const reached = sequence.current.length;
    setScore(reached);
    if (reached > best) {
      setBest(reached);
      try { localStorage.setItem(BEST_KEY, String(reached)); } catch {}
    }
    nextRound();
  };

  const status = {
    idle: "Watch the runes glow, then repeat the spell.",
    watch: "Watch closely…",
    cast: "Your turn. Cast the spell.",
    over: `The spell broke. You earned the rank of ${rankFor(score)}.`,
  }[phase];

  return (
    <section className="trial section-pad" id="trial">
      <SectionHeading eyebrow="THE MEMORY DUEL" title={<>Test your<br /><em>spellcraft.</em></>} description="Each round adds one rune. How long can you hold the spell?" />
      <div className="trial-board">
        <output className="trial-status">{status}</output>
        <div className="trial-runes">
          {RUNES.map((rune, index) => (
            <button key={rune.name} className={`rune ${lit === index ? "is-lit" : ""}`} style={{ "--rune": rune.color } as CSSProperties}
              onClick={() => cast(index)} disabled={phase !== "cast"}>
              <small aria-hidden="true">{NUMERALS[index]}</small>
              <i><Icon name={rune.icon} size={38} /></i>
              <span>{rune.name}</span>
            </button>
          ))}
        </div>
        <dl className="trial-score">
          {[["Round", score], ["Best", best], ["Rank", rankFor(best)]].map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        {(phase === "idle" || phase === "over") && (
          <button className="button button-gold" onClick={start}>{phase === "over" ? "Try again" : "Begin the duel"}</button>
        )}
      </div>
    </section>
  );
}
