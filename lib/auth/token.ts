import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import type { EligibleYear } from "./email.ts";

// HMAC-SHA256 signed cookie payloads for student sessions and Google OAuth PKCE state.
// Uses node:crypto directly (zero extra dependencies), matching lib/organisers/token.ts.

export const SESSION_MS = 7 * 24 * 60 * 60 * 1000; // 7 days
export const OAUTH_STATE_MS = 10 * 60 * 1000; // 10 minutes

export type StudentSession = {
  email: string;
  name: string;
  regNo: string;
  year: EligibleYear;
  picture?: string;
  exp: number;
};

export type OAuthState = {
  state: string;
  verifier: string;
  next: string;
  exp: number;
};

function sign(secret: string, payload: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

function sameText(a: string, b: string): boolean {
  const once = randomBytes(32);
  const digest = (value: string) => createHmac("sha256", once).update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

export function sealPayload(secret: string, data: object): string {
  const encoded = Buffer.from(JSON.stringify(data), "utf8").toString("base64url");
  return `${encoded}.${sign(secret, encoded)}`;
}

export function openPayload<T extends { exp?: unknown }>(
  secret: string,
  token: string | undefined,
  now: number,
): T | null {
  if (!secret || !token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;
  if (!sameText(signature, sign(secret, encoded))) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as T;
    if (!parsed || typeof parsed !== "object") return null;
    if (typeof parsed.exp !== "number" || !Number.isFinite(parsed.exp) || parsed.exp <= now) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function makeSessionToken(secret: string, user: Omit<StudentSession, "exp">, now: number): string {
  const session: StudentSession = {
    email: user.email,
    name: user.name,
    regNo: user.regNo,
    year: user.year,
    ...(user.picture ? { picture: user.picture } : {}),
    exp: now + SESSION_MS,
  };
  return sealPayload(secret, session);
}

export function readSessionToken(secret: string, token: string | undefined, now: number): StudentSession | null {
  const data = openPayload<Partial<StudentSession>>(secret, token, now);
  if (!data) return null;
  if (
    typeof data.email !== "string" ||
    typeof data.name !== "string" ||
    typeof data.regNo !== "string" ||
    (data.year !== 1 && data.year !== 2) ||
    typeof data.exp !== "number"
  ) {
    return null;
  }
  return {
    email: data.email,
    name: data.name,
    regNo: data.regNo,
    year: data.year,
    ...(typeof data.picture === "string" ? { picture: data.picture } : {}),
    exp: data.exp,
  };
}

export function makeOAuthStateToken(secret: string, next: string, now: number): {
  token: string;
  state: string;
  verifier: string;
} {
  const state = randomBytes(24).toString("base64url");
  const verifier = randomBytes(32).toString("base64url");
  const payload: OAuthState = { state, verifier, next: safeNextPath(next), exp: now + OAUTH_STATE_MS };
  return { token: sealPayload(secret, payload), state, verifier };
}

export function readOAuthStateToken(secret: string, token: string | undefined, now: number): OAuthState | null {
  const data = openPayload<Partial<OAuthState>>(secret, token, now);
  if (!data) return null;
  if (typeof data.state !== "string" || typeof data.verifier !== "string" || typeof data.exp !== "number") {
    return null;
  }
  return {
    state: data.state,
    verifier: data.verifier,
    next: safeNextPath(typeof data.next === "string" ? data.next : "/dashboard"),
    exp: data.exp,
  };
}

/** Prevents open redirects: allows only same-origin paths starting with a single slash. */
/** Signing in to come back to /organisers means an admin signing in, not a student. */
export const isOrganiserLogin = (next: string) => next === "/organisers" || next.startsWith("/organisers?");

export function safeNextPath(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return "/dashboard";
  return value;
}
