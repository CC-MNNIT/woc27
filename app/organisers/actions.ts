"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { organisersPage } from "@/content/organisers";
import { addToCount } from "@/db/queries/organisers";
import { SCHEDULE_TAG, saveSchedule } from "@/db/queries/schedule";
import { endSession, knownBrowser, organiserPassword, organiserSession, startSession } from "@/lib/organisers/access";
import { type Scope, takeGuess, visitorAddress } from "@/lib/organisers/attempts";
import { sameText, sign, signingKey } from "@/lib/organisers/token";
import { fromIndiaInput, SCHEDULE_KEYS, validateSchedule } from "@/lib/teams/dates";

const text = organisersPage.login;

/** Returns what went wrong, or nothing when the login worked. */
export async function logIn(_before: string, form: FormData): Promise<string> {
  // Anyone can call this directly with anything, so even the form may be missing.
  const given = form instanceof FormData ? form.get("password") : null;
  const password = organiserPassword();
  if (!password || typeof given !== "string") return text.wrong;

  const browser = await knownBrowser();
  const address = visitorAddress((await headers()).get("x-forwarded-for"));
  const scopes: Scope[] = browser
    ? [{ name: "browser", id: browser.id }]
    : [
        { name: "address", id: sign(signingKey(password), address) },
        { name: "everyone", id: "" },
      ];

  try {
    const guess = await takeGuess(addToCount, scopes, Date.now());
    if (!guess.allowed) return text.blocked.replace("{minutes}", String(guess.minutes));
    if (!sameText(given, password)) return text.wrong;
    await guess.giveBack();
  } catch (error) {
    // Without the count there is no limit on guesses, so nobody gets in.
    console.error("Organiser login: the attempt count failed:", error instanceof Error ? error.name : "unknown error");
    return text.failed;
  }

  await startSession(password);
  return "";
}

export async function logOut() {
  await endSession();
}

/** Saves the portal dates. Returns what to show under the form. */
export async function saveDates(_before: string, form: FormData): Promise<string> {
  const words = organisersPage.dates;
  if (!(await organiserSession())) return organisersPage.needLogin;
  if (!(form instanceof FormData)) return words.invalid;

  const input = Object.fromEntries(SCHEDULE_KEYS.map((key) => [key, fromIndiaInput(String(form.get(key) ?? ""))]));
  const checked = validateSchedule(input);
  if ("bad" in checked) return words.invalid + " " + checked.bad.map((key) => words.fields[key]).join(", ");

  try {
    await saveSchedule(checked.schedule);
  } catch (error) {
    console.error("Could not save the schedule:", error instanceof Error ? error.name : "unknown error");
    return words.failed;
  }
  updateTag(SCHEDULE_TAG);
  return words.saved;
}
