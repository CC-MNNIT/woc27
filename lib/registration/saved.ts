import type { EventId } from "../../content/types.ts";
import { emptyDraft, isEventId, pickEvent, readDraft, type Draft } from "./draft.ts";
import { check, stepOf, stepsFor, type Receipt, type Step } from "./rules.ts";

// What the form remembers in this browser tab, so that opening the PS book and coming back loses nothing.

export type Saved = {
  draft: Draft;
  step: Step;
  /** They have reached the last step once, so Next goes straight back to it. */
  reachedCheck: boolean;
  /** They have broken the seal of the book, so it stays open. */
  opened: boolean;
  /** Set after registering, when the draft has been cleared. */
  receipt: Receipt | null;
};

const KEY = "woc-registration";
const listeners = new Set<() => void>();
const blank: Saved = { draft: emptyDraft(), step: "leader", reachedCheck: false, opened: false, receipt: null };
let current: Saved | undefined;

export const serverSaved = () => blank;

export function getSaved(): Saved {
  if (current) return current;
  try {
    current = readSaved(JSON.parse(sessionStorage.getItem(KEY) ?? "null"));
  } catch {
    current = blank; // storage is blocked or damaged: the form still works, it just forgets
  }
  return current;
}

export function setSaved(change: Partial<Saved>) {
  current = { ...getSaved(), ...change };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(current));
  } catch {}
  listeners.forEach((listener) => listener());
}

/** Forgets everything typed. Keeps only the team ID, if there is one. */
export const clearDraft = (receipt: Receipt | null = null) => setSaved({ ...blank, opened: true, receipt });

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

/** Selects an event from outside the form, and moves to that step if the leader's details are done. */
export function preselect(event: EventId) {
  setSaved(withEvent(getSaved(), event));
}

export function withEvent(saved: Saved, event: EventId): Saved {
  const from = saved.receipt ? { ...blank, opened: true } : saved;
  if (from.draft.event === event) return from;
  const draft = pickEvent(from.draft, event);
  const result = check(draft, []);
  const leaderDone = !("errors" in result) || !Object.keys(result.errors).some((field) => stepOf(field) === "leader");
  return { ...from, draft, step: leaderDone ? "event" : "leader" };
}

/** Reads what the tab saved earlier. An older version of the site may have written it. */
export function readSaved(value: unknown): Saved {
  if (typeof value !== "object" || value === null) return blank;
  const from = value as Partial<Record<keyof Saved, unknown>>;
  const draft = readDraft(from.draft);
  const step = stepsFor(draft.event).find((name) => name === from.step) ?? "leader";
  const receipt = from.receipt as Receipt | null | undefined;
  const whole = typeof receipt?.teamId === "string" && typeof receipt.team === "string" && isEventId(receipt.event);
  return { draft, step, reachedCheck: from.reachedCheck === true, opened: from.opened === true, receipt: whole ? receipt! : null };
}
