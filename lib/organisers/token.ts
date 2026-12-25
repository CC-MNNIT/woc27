import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

// Everything the organiser page signs uses a key made from the password itself.
// So there is no second secret to manage, and changing the password logs everyone out.

export const SESSION_MS = 4 * 60 * 60 * 1000;
export const KNOWN_BROWSER_MS = 30 * 24 * 60 * 60 * 1000;

/** `session` lets someone in. `browser` only gives a browser that has logged in before its own count of wrong guesses. */
export type Purpose = "session" | "browser";
export type Token = { id: string; expires: number };

let last: { password: string; key: Buffer } | undefined;

/** Slow on purpose, so a stolen cookie can't be used to guess the password quickly. Remembered, so it runs once. */
export function signingKey(password: string) {
  if (last?.password !== password) last = { password, key: scryptSync(password, "woc-organisers", 32) };
  return last.key;
}

export function sign(key: Buffer, text: string) {
  return createHmac("sha256", key).update(text).digest("base64url");
}

/** Compares fixed-length digests under a one-time key, so the time taken says nothing about either text. */
export function sameText(a: string, b: string) {
  const once = randomBytes(32);
  const digest = (text: string) => createHmac("sha256", once).update(text).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export function makeToken(key: Buffer, purpose: Purpose, now: number) {
  const expires = now + (purpose === "session" ? SESSION_MS : KNOWN_BROWSER_MS);
  const body = `${purpose}.${randomBytes(12).toString("base64url")}.${expires}`;
  return `${body}.${sign(key, body)}`;
}

export function readToken(key: Buffer, purpose: Purpose, token: string | undefined, now: number): Token | null {
  const parts = token?.split(".") ?? [];
  if (parts.length !== 4) return null;
  const [kind, id, expiry, signature] = parts;
  if (!sameText(signature, sign(key, `${kind}.${id}.${expiry}`))) return null;
  const expires = Number(expiry);
  return kind === purpose && expires > now ? { id, expires } : null;
}
