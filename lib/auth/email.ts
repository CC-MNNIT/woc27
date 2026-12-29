// Validates @mnnit.ac.in emails and extracts registration number + academic year.
// BTech: <name>.<regNo>@mnnit.ac.in, where <regNo> is digits and starts with 2025 (2nd year) or 2026 (1st year).
// MCA, first year only: <name>.2026ca002@mnnit.ac.in, which is the year, "ca" and exactly three digits. Aryan confirmed this form of
// the number on 29 December 2026. That the email ends in it, as BTech ones do, is an assumption: if a real MCA student is turned
// away, loosen MCA_REG_NO below.

import type { Course } from "../../content/types.ts";

export type EligibleYear = 1 | 2;

export type ParsedCollegeEmail = {
  email: string; // normalized lower-case
  regNo: string;
  batch: 2025 | 2026;
  year: EligibleYear;
  course: Course;
};

export type EmailRejection = "invalid_domain" | "invalid_batch";

const DOMAIN = "@mnnit.ac.in";
const MAX_EMAIL_LENGTH = 254;
const LOCAL_PART = /^[a-z0-9][a-z0-9._-]*$/;
const BTECH_REG_NO = /^(2025|2026)\d{4,}$/;
const MCA_REG_NO = /^2026ca\d{3}$/; // the email is in lower case by then

/**
 * Checks whether an email ends with exactly `@mnnit.ac.in`.
 * Returns normalized lower-case email or null.
 */
export function normalizeMnnitEmail(raw: string): string | null {
  if (typeof raw !== "string") return null;
  const email = raw.trim().toLowerCase();
  if (!email || email.length > MAX_EMAIL_LENGTH) return null;
  if (!email.endsWith(DOMAIN)) return null;
  const local = email.slice(0, -DOMAIN.length);
  if (!local || local.includes("@") || local.includes("..") || !LOCAL_PART.test(local)) return null;
  return email;
}

/**
 * Parses an MNNIT student email and verifies that its registration number is one that can take part.
 * Example: `ishwar.20254082@mnnit.ac.in` -> `{ regNo: "20254082", batch: 2025, year: 2, course: "btech" }`.
 */
export function parseCollegeEmail(
  raw: string,
): { ok: true; value: ParsedCollegeEmail } | { ok: false; reason: EmailRejection } {
  const email = normalizeMnnitEmail(raw);
  if (!email) return { ok: false, reason: "invalid_domain" };

  const local = email.slice(0, -DOMAIN.length);
  const dot = local.lastIndexOf(".");
  if (dot <= 0 || dot === local.length - 1) return { ok: false, reason: "invalid_batch" };

  const regNo = local.slice(dot + 1);
  if (MCA_REG_NO.test(regNo)) return { ok: true, value: { email, regNo: regNo.toUpperCase(), batch: 2026, year: 1, course: "mca" } };

  const match = BTECH_REG_NO.exec(regNo);
  if (!match) return { ok: false, reason: "invalid_batch" };

  const batch = Number(match[1]) as 2025 | 2026;
  const year: EligibleYear = batch === 2026 ? 1 : 2;
  return { ok: true, value: { email, regNo, batch, year, course: "btech" } };
}

/**
 * Local testing only: lets non-@mnnit.ac.in or non-2025/2026 emails sign in and test team flows.
 * Always false in production, so a forgotten setting can never weaken real auth.
 */
export function isDevEmailBypassEnabled(env: Record<string, string | undefined> = process.env): boolean {
  return env.NODE_ENV !== "production" && env.DEV_BYPASS_EMAIL_CHECK === "true";
}

/** Year assigned to bypassed test accounts in local development (1 or 2, defaults to 1). */
export function devTestYear(env: Record<string, string | undefined> = process.env): EligibleYear {
  return env.DEV_TEST_YEAR === "2" ? 2 : 1;
}
