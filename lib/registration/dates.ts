// Only the opening day is decided, not the hour, so it opens as the day starts in India.
export const OPENS_AT = Date.parse("2027-01-07T00:00:00+05:30");
export const CLOSES_AT = Date.parse("2027-01-13T17:00:00+05:30");

export type Phase = "before" | "open" | "closed";

export function phaseAt(time: number, closesAt: number = CLOSES_AT, opensAt: number = OPENS_AT): Phase {
  if (time < opensAt) return "before";
  return time < closesAt ? "open" : "closed";
}

/** Milliseconds until the phase changes next, or null once registration has closed. */
export function untilNextPhase(time: number, closesAt: number = CLOSES_AT, opensAt: number = OPENS_AT): number | null {
  const next = [opensAt, closesAt].find((change) => time < change);
  return next === undefined ? null : next - time;
}

const DAY_MS = 24 * 60 * 60_000;
const INDIA_MS = 5.5 * 60 * 60_000; // India is always 5 hours 30 minutes ahead of UTC

const indiaDay = (time: number) => Math.floor((time + INDIA_MS) / DAY_MS);

/** Midnights in India between two moments: 0 on the same day, 1 on the day before. The visitor's own time zone doesn't matter. */
export const daysUntil = (time: number, moment: number) => indiaDay(moment) - indiaDay(time);

/** Milliseconds until the date in India changes. */
export const untilNextDay = (time: number) => (indiaDay(time) + 1) * DAY_MS - INDIA_MS - time;

/**
 * A pretend time for local testing: set REGISTRATION_NOW in `.env`, such as 2027-01-08T10:00:00+05:30.
 * Always null in production, so a forgotten setting can never open or close the real form.
 */
export function pretendTime(env: Record<string, string | undefined>): number | null {
  if (env.NODE_ENV === "production" || !env.REGISTRATION_NOW) return null;
  const time = Date.parse(env.REGISTRATION_NOW);
  return Number.isNaN(time) ? null : time;
}
