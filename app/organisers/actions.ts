"use server";

import { headers } from "next/headers";
import { organisersPage } from "@/content/organisers";
import { addToCount } from "@/db/queries/organisers";
import { endSession, knownBrowser, organiserPassword, startSession } from "@/lib/organisers/access";
import { type Scope, takeGuess, visitorAddress } from "@/lib/organisers/attempts";
import { sameText, sign, signingKey } from "@/lib/organisers/token";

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
