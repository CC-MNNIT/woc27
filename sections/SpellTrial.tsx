"use client";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Icon from "@/components/Icon";
import SectionHeading from "@/components/SectionHeading";
import { trial } from "@/data/site";

type Phase = "idle" | "watch" | "cast" | "over";

const RUNES = trial.runes;
const RANKS = trial.ranks;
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

  const status = phase === "over" ? trial.status.over.replace("{rank}", rankFor(score)) : trial.status[phase];

  return (
    <section className="trial section-pad" id="trial">
      <SectionHeading eyebrow={trial.eyebrow} title={<>{trial.title}<br /><em>{trial.emphasis}</em></>} description={trial.description} />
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
          {[[trial.scoreLabels.round, score], [trial.scoreLabels.best, best], [trial.scoreLabels.rank, rankFor(best)]].map(([label, value]) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
        {(phase === "idle" || phase === "over") && (
          <button className="button button-gold" onClick={start}>{phase === "over" ? trial.retryButton : trial.startButton}</button>
        )}
      </div>
    </section>
  );
}
