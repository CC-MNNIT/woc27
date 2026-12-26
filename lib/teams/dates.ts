import { CLOSES_AT, OPENS_AT, phaseAt, pretendTime, type Phase } from "../registration/dates.ts";

// The portal's dates. Organisers change them on /organisers; these defaults apply until they do.

const INDIA_MS = 5.5 * 60 * 60_000;

export type Schedule = {
  opensAt: number; // team creation, edits, verification
  closesAt: number;
  abstractOpens: number;
  abstractCloses: number;
  finalOpens: number;
  finalCloses: number;
};

export const SCHEDULE_KEYS = ["opensAt", "closesAt", "abstractOpens", "abstractCloses", "finalOpens", "finalCloses"] as const;

export const DEFAULT_SCHEDULE: Schedule = {
  opensAt: OPENS_AT,
  closesAt: CLOSES_AT,
  abstractOpens: CLOSES_AT,
  abstractCloses: Date.parse("2027-01-15T23:59:00+05:30"),
  finalOpens: Date.parse("2027-01-24T00:00:00+05:30"),
  finalCloses: Date.parse("2027-01-25T09:00:00+05:30"),
};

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
export const finalPhase = (now: number, s: Schedule) => windowAt(now, s.finalOpens, s.finalCloses);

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

/** Formats a timestamp as a readable India time string, e.g. "13 Jan 2027, 5:00 PM", or "7 Jan 2027" at midnight. */
export function formatIndiaDateTime(timestamp: number): string {
  const shifted = new Date(timestamp + INDIA_MS);
  const day = shifted.getUTCDate();
  const month = MONTHS[shifted.getUTCMonth()];
  const year = shifted.getUTCFullYear();
  let hours = shifted.getUTCHours();
  const minutes = String(shifted.getUTCMinutes()).padStart(2, "0");
  if (hours === 0 && minutes === "00") return `${day} ${month} ${year}`;
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${day} ${month} ${year}, ${hours}:${minutes} ${period}`;
}
