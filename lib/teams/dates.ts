import { CLOSES_AT, OPENS_AT, phaseAt, pretendTime, type Phase } from "../registration/dates.ts";

// Dates read from environment variables for team management and abstract submission.

const INDIA_MS = 5.5 * 60 * 60_000;

function parseEnvDate(value: string | undefined): number | null {
  if (!value?.trim()) return null;
  const parsed = Date.parse(value.trim());
  return Number.isNaN(parsed) ? null : parsed;
}

/** Current time, honoring dev-only REGISTRATION_NOW when set. */
export function currentTime(env: Record<string, string | undefined> = process.env): number {
  return pretendTime(env) ?? Date.now();
}

/**
 * Deadline after which creating, editing, verifying, declining, or deleting teams is locked.
 * Reads TEAM_EDIT_DEADLINE from env; falls back to CLOSES_AT if unset or invalid.
 */
export function teamEditDeadline(env: Record<string, string | undefined> = process.env): number {
  return parseEnvDate(env.TEAM_EDIT_DEADLINE) ?? CLOSES_AT;
}

/**
 * Current registration phase using OPENS_AT (7 January 2027) and TEAM_EDIT_DEADLINE.
 * Shared by both the home page admission book and the /dashboard portal.
 */
export function teamPhase(now: number, env: Record<string, string | undefined> = process.env): Phase {
  return phaseAt(now, teamEditDeadline(env));
}

export { OPENS_AT };

/**
 * Moment when project abstract submission opens.
 * Reads ABSTRACT_SUBMISSION_START from env. Returns null if unset or invalid (submission stays closed).
 */
export function abstractSubmissionStart(env: Record<string, string | undefined> = process.env): number | null {
  return parseEnvDate(env.ABSTRACT_SUBMISSION_START);
}

export function canEditTeam(now: number, env: Record<string, string | undefined> = process.env): boolean {
  return teamPhase(now, env) === "open";
}

export function canSubmitAbstract(now: number, env: Record<string, string | undefined> = process.env): boolean {
  const start = abstractSubmissionStart(env);
  return start !== null && now >= start;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Formats a timestamp as a readable India time string, e.g. "13 Jan 2027, 5:00 PM". */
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
