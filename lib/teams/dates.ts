import type { EventId } from "../../content/types.ts";
import { CLOSES_AT, OPENS_AT, phaseAt, pretendTime, type Phase } from "../registration/dates.ts";

// The portal's dates. Organisers change them on /organisers; these defaults apply until they do.

const INDIA_MS = 5.5 * 60 * 60_000;

export type Schedule = {
  opensAt: number; // team creation, edits, verification
  closesAt: number;
  abstractOpens: number;
  abstractCloses: number;
  devjamFinalOpens: number; // DevJam's final submission
  devjamFinalCloses: number;
  finalOpens: number; // Turing's Playground's final submission
  finalCloses: number;
};

export const SCHEDULE_KEYS = [
  "opensAt",
  "closesAt",
  "abstractOpens",
  "abstractCloses",
  "devjamFinalOpens",
  "devjamFinalCloses",
  "finalOpens",
  "finalCloses",
] as const;

export const DEFAULT_SCHEDULE: Schedule = {
  opensAt: OPENS_AT,
  closesAt: CLOSES_AT,
  abstractOpens: CLOSES_AT,
  abstractCloses: Date.parse("2027-01-15T23:59:00+05:30"),
  devjamFinalOpens: Date.parse("2027-01-20T00:00:00+05:30"),
  devjamFinalCloses: Date.parse("2027-01-20T11:00:00+05:30"),
  finalOpens: Date.parse("2027-01-24T00:00:00+05:30"),
  finalCloses: Date.parse("2027-01-25T09:00:00+05:30"),
};

/** The saved dates as times. A date that was never saved falls back to its default. */
export function scheduleFrom(saved: Partial<Record<keyof Schedule, Date | null>>): Schedule {
  return Object.fromEntries(
    SCHEDULE_KEYS.map((key) => [key, saved[key] ? new Date(saved[key]).getTime() : DEFAULT_SCHEDULE[key]]),
  ) as Schedule;
}

/** Current time, honoring dev-only REGISTRATION_NOW when set. */
export function currentTime(env: Record<string, string | undefined> = process.env): number {
  return pretendTime(env) ?? Date.now();
}

/** Before, during or after a window that opens at `start` and shuts at `end`. */
export function windowAt(now: number, start: number, end: number): Phase {
  return phaseAt(now, end, start);
}

export const teamPhase = (now: number, s: Schedule) => windowAt(now, s.opensAt, s.closesAt);
export const abstractPhase = (now: number, s: Schedule) => windowAt(now, s.abstractOpens, s.abstractCloses);

/** When an event takes final submissions. DevJam ends earlier than Turing's Playground. */
export const finalWindow = (s: Schedule, event: EventId) =>
  event === "devjam"
    ? { opens: s.devjamFinalOpens, closes: s.devjamFinalCloses }
    : { opens: s.finalOpens, closes: s.finalCloses };

export function finalPhase(now: number, s: Schedule, event: EventId): Phase {
  const { opens, closes } = finalWindow(s, event);
  return windowAt(now, opens, closes);
}

/** Checks a schedule sent from the organisers' form: every date present, and each window opens before it shuts. */
export function validateSchedule(input: Record<string, unknown>): { schedule: Schedule } | { bad: (keyof Schedule)[] } {
  const schedule = {} as Schedule;
  const bad: (keyof Schedule)[] = [];
  for (const key of SCHEDULE_KEYS) {
    const value = input[key];
    const time = typeof value === "number" ? value : Number.NaN;
    if (Number.isFinite(time)) schedule[key] = time;
    else bad.push(key);
  }
  if (bad.length) return { bad };
  if (schedule.closesAt <= schedule.opensAt) bad.push("closesAt");
  if (schedule.abstractCloses <= schedule.abstractOpens) bad.push("abstractCloses");
  if (schedule.devjamFinalCloses <= schedule.devjamFinalOpens) bad.push("devjamFinalCloses");
  if (schedule.finalCloses <= schedule.finalOpens) bad.push("finalCloses");
  return bad.length ? { bad } : { schedule };
}

/** "2027-01-13T17:00" (what a datetime-local input shows) for a moment, in India time. */
export function toIndiaInput(timestamp: number): string {
  return new Date(timestamp + INDIA_MS).toISOString().slice(0, 16);
}

/** The moment a datetime-local value means, read as India time. NaN when it isn't one. */
export function fromIndiaInput(value: string): number {
  return /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value) ? Date.parse(`${value}:00+05:30`) : Number.NaN;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Formats a timestamp as a readable India time string, e.g. "13 Jan 2027, 5:00 PM". Always with the time, so a midnight deadline can't read as "all of that day". */
export function formatIndiaDateTime(timestamp: number): string {
  const shifted = new Date(timestamp + INDIA_MS);
  const day = shifted.getUTCDate();
  const month = MONTHS[shifted.getUTCMonth()];
  const year = shifted.getUTCFullYear();
  let hours = shifted.getUTCHours();
  const minutes = String(shifted.getUTCMinutes()).padStart(2, "0");
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${day} ${month} ${year}, ${hours}:${minutes} ${period}`;
}
