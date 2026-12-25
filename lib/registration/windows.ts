import type { EventId } from "../../data/types.ts";
import type { Receipt } from "./rules.ts";

// The castle at sunrise lights a window for each team registered in this browser. Only the windows are remembered,
// such as "devjam-2", and never who is in the team. Many teams share a window, so it says nothing about which one.

/** How many windows each event has in the picture. They are measured in art/sunrise. */
type Counts = Record<EventId, unknown[]>;

export type Lit = {
  windows: string[];
  /** Registered just now: this one stays dark until the name has been written in the book. */
  waiting: string | null;
  /** The one that was lit during this visit. */
  newest: string | null;
};

const KEY = "woc-windows";
const none: Lit = { windows: [], waiting: null, newest: null };
const listeners = new Set<() => void>();
let current: Lit | undefined;

export const serverLit = () => none;

export function windowFor({ event, teamId }: Receipt, counts: Counts): string {
  const number = Number(/\d+$/.exec(teamId)?.[0] ?? 0);
  return `${event}-${number % counts[event].length}`;
}

/** The place of a window in the picture, or undefined if there is no such window (any more). */
export function placeOf<T>(name: string, places: Record<string, T[]>): T | undefined {
  const [event, number] = name.split("-");
  return Object.hasOwn(places, event) ? places[event][Number(number)] : undefined;
}

export function readWindows(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter((name): name is string => typeof name === "string" && /^[a-z]+-\d+$/.test(name)))].slice(0, 9);
}

export function getLit(): Lit {
  if (current) return current;
  try {
    current = { ...none, windows: readWindows(JSON.parse(localStorage.getItem(KEY) ?? "null")) };
  } catch {
    current = none; // storage is blocked or damaged: the castle just stays dark next time
  }
  return current;
}

function set(change: Partial<Lit>) {
  current = { ...getLit(), ...change };
  listeners.forEach((listener) => listener());
}

/** Remembers the window at once, in case the visitor leaves. It is lit by `lightWindow`. */
export function keepWindow(name: string) {
  const windows = readWindows([...getLit().windows, name]);
  set({ windows, waiting: name });
  try {
    localStorage.setItem(KEY, JSON.stringify(windows));
  } catch {}
}

export function lightWindow() {
  const { waiting } = getLit();
  if (waiting) set({ waiting: null, newest: waiting });
}

export function subscribeLit(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
