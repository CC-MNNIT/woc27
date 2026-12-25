import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { KNOWN_BROWSER_MS, makeToken, type Purpose, readToken, SESSION_MS, signingKey } from "./token";

const COOKIES: Record<Purpose, string> = { session: "woc-organiser", browser: "woc-organiser-browser" };
const PATH = "/organisers";

/** Null when no password is set. Then nobody can log in, and no cookie is accepted. */
export function organiserPassword() {
  return process.env.ORGANISER_PASSWORD?.trim() ? process.env.ORGANISER_PASSWORD : null;
}

async function readCookie(purpose: Purpose) {
  const token = (await cookies()).get(COOKIES[purpose])?.value;
  const password = organiserPassword();
  await io(); // the time must be read for each request, never while Next.js prepares a page ahead
  return token && password ? readToken(signingKey(password), purpose, token, Date.now()) : null;
}

export const organiserSession = () => readCookie("session");
export const knownBrowser = () => readCookie("browser");

export async function startSession(password: string) {
  const store = await cookies();
  const key = signingKey(password);
  const add = (purpose: Purpose, age: number) =>
    store.set(COOKIES[purpose], makeToken(key, purpose, Date.now()), {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: PATH,
      maxAge: age / 1000,
    });
  add("session", SESSION_MS);
  add("browser", KNOWN_BROWSER_MS);
}

export async function endSession() {
  (await cookies()).delete({ name: COOKIES.session, path: PATH });
}
