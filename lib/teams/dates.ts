import type { EventId } from "../../content/types.ts";
import { CLOSES_AT, OPENS_AT, phaseAt, pretendTime, type Phase } from "../registration/dates.ts";

// All dates of the site. Organisers change them on /organisers; these defaults apply until they do.

const INDIA_MS = 5.5 * 60 * 60_000;

/** Every date, where it stands in the organisers' form. Two in a row are a start and an end. */
export const SCHEDULE_GROUPS = {
  all: [["opensAt", "closesAt"], ["inauguration"], ["mentors"]], // teams are created, edited and verified between the first two
  codestart: [["contest"]], // at midnight: the time is not known yet
  devjam: [
    ["devjamStarts"],
    ["abstractOpens", "abstractCloses"], // DevJam's. It once was Turing's too, hence the name
    ["devjamMidFrom", "devjamMidTo"],
    ["devjamFinalOpens", "devjamFinalCloses"],
    ["devjamJudgingFrom", "devjamJudgingTo"],
    ["devjamRound2Starts", "devjamRound2Ends"],
    ["devjamFinalsFrom", "devjamFinalsTo"],
  ],
  turing: [
    ["turingStarts"],
    ["turingAbstractOpens", "turingAbstractCloses"],
    ["turingMidFrom", "turingMidTo"],
    ["finalOpens", "finalCloses"], // Turing's final submission
    ["turingFinalsFrom", "turingFinalsTo"],
  ],
} as const;

export type ScheduleKey = (typeof SCHEDULE_GROUPS)[keyof typeof SCHEDULE_GROUPS][number][number];
export type Schedule = Record<ScheduleKey, number>;

const ROWS: readonly (readonly ScheduleKey[])[] = Object.values(SCHEDULE_GROUPS).flat();
export const SCHEDULE_KEYS: ScheduleKey[] = ROWS.flat();

/** Whole days, saved as the midnight they start with */
const DAYS = /^mentors$|(From|To)$/;
export const isDay = (key: ScheduleKey) => DAYS.test(key);

const day = (date: string) => Date.parse(`2027-01-${date}T00:00:00+05:30`);

export const DEFAULT_SCHEDULE: Schedule = {
  opensAt: OPENS_AT,
  closesAt: CLOSES_AT,
  inauguration: Date.parse("2027-01-14T11:00:00+05:30"),
  mentors: day("17"),
  devjamStarts: Date.parse("2027-01-14T11:00:00+05:30"),
  abstractOpens: CLOSES_AT,
  abstractCloses: Date.parse("2027-01-15T23:59:00+05:30"),
  devjamMidFrom: day("17"),
  devjamMidTo: day("18"),
  devjamFinalOpens: day("20"),
  devjamFinalCloses: Date.parse("2027-01-20T11:00:00+05:30"),
  devjamJudgingFrom: day("20"),
  devjamJudgingTo: day("21"),
  devjamRound2Starts: Date.parse("2027-01-22T11:00:00+05:30"),
  devjamRound2Ends: Date.parse("2027-01-25T23:00:00+05:30"),
  devjamFinalsFrom: day("26"),
  devjamFinalsTo: day("27"),
  turingStarts: Date.parse("2027-01-14T09:00:00+05:30"),
  turingAbstractOpens: CLOSES_AT,
  turingAbstractCloses: Date.parse("2027-01-15T23:59:00+05:30"),
  turingMidFrom: day("18"),
  turingMidTo: day("18"),
  finalOpens: day("24"),
  finalCloses: Date.parse("2027-01-25T09:00:00+05:30"),
  turingFinalsFrom: day("25"),
  turingFinalsTo: day("26"),
  contest: day("17"),
};

/** The saved dates as times. A date that was never saved falls back to its default. */
export function scheduleFrom(saved: Partial<Record<ScheduleKey, Date | null>>): Schedule {
  // Both events shared one abstract window before.
  const all = { ...saved, turingAbstractOpens: saved.turingAbstractOpens ?? saved.abstractOpens, turingAbstractCloses: saved.turingAbstractCloses ?? saved.abstractCloses };
  return Object.fromEntries(SCHEDULE_KEYS.map((key) => [key, all[key] ? new Date(all[key]).getTime() : DEFAULT_SCHEDULE[key]])) as Schedule;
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

/** When an event takes abstracts. */
export const abstractWindow = (s: Schedule, event: EventId) =>
  event === "devjam" ? { opens: s.abstractOpens, closes: s.abstractCloses } : { opens: s.turingAbstractOpens, closes: s.turingAbstractCloses };

export function abstractPhase(now: number, s: Schedule, event: EventId): Phase {
  const { opens, closes } = abstractWindow(s, event);
  return windowAt(now, opens, closes);
}

/** When an event takes final submissions. DevJam ends earlier than Turing's Playground. */
export const finalWindow = (s: Schedule, event: EventId) =>
  event === "devjam"
    ? { opens: s.devjamFinalOpens, closes: s.devjamFinalCloses }
    : { opens: s.finalOpens, closes: s.finalCloses };

export function finalPhase(now: number, s: Schedule, event: EventId): Phase {
  const { opens, closes } = finalWindow(s, event);
  return windowAt(now, opens, closes);
}

/** Checks a schedule sent from the organisers' form: every date present, and nothing ends before it starts. */
export function validateSchedule(input: Record<string, unknown>): { schedule: Schedule } | { bad: ScheduleKey[] } {
  const schedule = {} as Schedule;
  const bad: ScheduleKey[] = [];
  for (const key of SCHEDULE_KEYS) {
    const value = input[key];
    const time = typeof value === "number" ? value : Number.NaN;
    if (Number.isFinite(time)) schedule[key] = time;
    else bad.push(key);
  }
  if (bad.length) return { bad };
  for (const [from, to] of ROWS) if (to && (isDay(to) ? schedule[to] < schedule[from] : schedule[to] <= schedule[from])) bad.push(to);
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

/** The moment that a field of the organisers' form means: a day, or a day with a time. NaN when it isn't one. */
export const readDate = (key: ScheduleKey, value: string) => fromIndiaInput(isDay(key) ? `${value}T00:00` : value);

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
