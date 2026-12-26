import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { readGoogleConfig } from "./google";
import {
  makeOAuthStateToken,
  makeSessionToken,
  OAUTH_STATE_MS,
  type OAuthState,
  readOAuthStateToken,
  readSessionToken,
  SESSION_MS,
  type StudentSession,
} from "./token";

export const SESSION_COOKIE = "woc-session";
export const OAUTH_STATE_COOKIE = "woc-oauth-state";

const cookieOptions = (maxAgeSeconds: number) => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
  maxAge: maxAgeSeconds,
});

export function isAuthConfigured(): boolean {
  return readGoogleConfig() !== null;
}

export async function getSession(): Promise<StudentSession | null> {
  const config = readGoogleConfig();
  if (!config) return null;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  await io(); // read current time per request, never at build/prerender time
  return readSessionToken(config.authSecret, token, Date.now());
}

export async function startStudentSession(user: Omit<StudentSession, "exp">): Promise<void> {
  const config = readGoogleConfig();
  if (!config) throw new Error("Google auth is not configured");
  const token = makeSessionToken(config.authSecret, user, Date.now());
  (await cookies()).set(SESSION_COOKIE, token, cookieOptions(Math.floor(SESSION_MS / 1000)));
}

export async function clearStudentSession(): Promise<void> {
  (await cookies()).delete({ name: SESSION_COOKIE, path: "/" });
}

export async function createOAuthState(next: string): Promise<{ state: string; verifier: string }> {
  const config = readGoogleConfig();
  if (!config) throw new Error("Google auth is not configured");
  const { token, state, verifier } = makeOAuthStateToken(config.authSecret, next, Date.now());
  (await cookies()).set(OAUTH_STATE_COOKIE, token, cookieOptions(Math.floor(OAUTH_STATE_MS / 1000)));
  return { state, verifier };
}

export async function consumeOAuthState(): Promise<OAuthState | null> {
  const config = readGoogleConfig();
  const store = await cookies();
  const token = store.get(OAUTH_STATE_COOKIE)?.value;
  store.delete({ name: OAUTH_STATE_COOKIE, path: "/" });
  if (!config || !token) return null;
  return readOAuthStateToken(config.authSecret, token, Date.now());
}
