import type { EventId } from "../../content/types.ts";
import { isEventId } from "./draft.ts";

// The castle at sunrise lights one of its great windows for each event this browser has registered a team for: the
// biggest first. Only the events are remembered, such as ["devjam"], and never who is in the team.

export type Lit = {
  /** In the order they were registered: the first has the biggest window. */
  events: EventId[];
  /** Registered just now: its window stays dark until the name has been written in the book. */
  waiting: EventId | null;
  /** The one that was lit during this visit. */
  newest: EventId | null;
};

const KEY = "woc-windows";
const none: Lit = { events: [], waiting: null, newest: null };
const listeners = new Set<() => void>();
let current: Lit | undefined;

export const serverLit = () => none;

export const readEvents = (value: unknown): EventId[] => (Array.isArray(value) ? [...new Set(value.filter(isEventId))] : []);

export function getLit(): Lit {
  if (current) return current;
  try {
    current = { ...none, events: readEvents(JSON.parse(localStorage.getItem(KEY) ?? "null")) };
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
export function keepWindow(event: EventId) {
  const events = readEvents([...getLit().events, event]);
  set({ events, waiting: event });
  try {
    localStorage.setItem(KEY, JSON.stringify(events));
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
