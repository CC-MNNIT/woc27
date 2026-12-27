// Validates @mnnit.ac.in emails and extracts registration number + academic year.
// BTech: <name>.<regNo>@mnnit.ac.in, where <regNo> is digits and starts with 2025 (2nd year) or 2026 (1st year).
// MCA: first year only. How the college writes their emails isn't confirmed yet, so anything that ends with 2026 and CA or MCA
// next to each other, and a number, is accepted: asha.2026ca002, asha.2026mca02, mca2026002.

export type EligibleYear = 1 | 2;

export type ParsedCollegeEmail = {
  email: string; // normalized lower-case
  regNo: string;
  batch: 2025 | 2026;
  year: EligibleYear;
};

export type EmailRejection = "invalid_domain" | "invalid_batch";

const DOMAIN = "@mnnit.ac.in";
const MAX_EMAIL_LENGTH = 254;
const LOCAL_PART = /^[a-z0-9][a-z0-9._-]*$/;
const BTECH_REG_NO = /^(2025|2026)\d{4,}$/;
const MCA_REG_NO = /((?<!\d)2026[._-]?m?ca[._-]?\d+|(?<![a-z\d])m?ca[._-]?2026[._-]?\d+)$/;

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
 * Example: `ishwar.20254082@mnnit.ac.in` -> `{ regNo: "20254082", batch: 2025, year: 2 }`.
 */
export function parseCollegeEmail(
  raw: string,
): { ok: true; value: ParsedCollegeEmail } | { ok: false; reason: EmailRejection } {
  const email = normalizeMnnitEmail(raw);
  if (!email) return { ok: false, reason: "invalid_domain" };

  const local = email.slice(0, -DOMAIN.length);
  const mca = MCA_REG_NO.exec(local);
  if (mca) return { ok: true, value: { email, regNo: mca[1].replace(/[._-]/g, "").toUpperCase(), batch: 2026, year: 1 } };

  const dot = local.lastIndexOf(".");
  if (dot <= 0 || dot === local.length - 1) return { ok: false, reason: "invalid_batch" };

  const regNo = local.slice(dot + 1);
  const match = BTECH_REG_NO.exec(regNo);
  if (!match) return { ok: false, reason: "invalid_batch" };

  const batch = Number(match[1]) as 2025 | 2026;
  const year: EligibleYear = batch === 2026 ? 1 : 2;
  return { ok: true, value: { email, regNo, batch, year } };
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
