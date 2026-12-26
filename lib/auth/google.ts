import { createHash } from "node:crypto";

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const VALID_ISSUERS = new Set(["https://accounts.google.com", "accounts.google.com"]);

export type GoogleConfig = {
  clientId: string;
  clientSecret: string;
  authSecret: string;
  appUrl?: string;
};

export function readGoogleConfig(env: Record<string, string | undefined> = process.env): GoogleConfig | null {
  const clientId = env.GOOGLE_CLIENT_ID?.trim();
  const clientSecret = env.GOOGLE_CLIENT_SECRET?.trim();
  const authSecret = env.AUTH_SECRET?.trim();
  if (!clientId || !clientSecret || !authSecret) return null;
  return {
    clientId,
    clientSecret,
    authSecret,
    appUrl: env.APP_URL?.trim() || undefined,
  };
}

export function callbackUrl(requestUrl: string, config: GoogleConfig): string {
  const base = (config.appUrl || new URL(requestUrl).origin).replace(/\/+$/, "");
  return `${base}/api/auth/callback/google`;
}

export function pkceChallenge(verifier: string): string {
  return createHash("sha256").update(verifier).digest("base64url");
}

export function buildGoogleAuthUrl(params: {
  clientId: string;
  redirectUri: string;
  state: string;
  verifier: string;
  restrictDomain?: boolean;
}): string {
  const url = new URL(AUTH_URL);
  url.searchParams.set("client_id", params.clientId);
  url.searchParams.set("redirect_uri", params.redirectUri);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("scope", "openid email profile");
  url.searchParams.set("state", params.state);
  url.searchParams.set("code_challenge", pkceChallenge(params.verifier));
  url.searchParams.set("code_challenge_method", "S256");
  if (params.restrictDomain !== false) {
    url.searchParams.set("hd", "mnnit.ac.in");
  }
  url.searchParams.set("prompt", "select_account");
  return url.toString();
}

export type GoogleIdentity = {
  email: string;
  emailVerified: boolean;
  name: string;
  picture?: string;
};

type IdTokenClaims = {
  iss?: string;
  aud?: string;
  exp?: number;
  email?: string;
  email_verified?: boolean | string;
  name?: string;
  picture?: string;
};

/**
 * Exchanges an authorization code with Google's token endpoint over TLS and validates the ID token claims
 * (per OIDC Core 3.1.3.7, direct server-to-server token exchange authenticates the issuer response).
 */
export async function exchangeGoogleCode(params: {
  code: string;
  verifier: string;
  redirectUri: string;
  clientId: string;
  clientSecret: string;
}): Promise<GoogleIdentity | null> {
  const body = new URLSearchParams({
    code: params.code,
    client_id: params.clientId,
    client_secret: params.clientSecret,
    redirect_uri: params.redirectUri,
    grant_type: "authorization_code",
    code_verifier: params.verifier,
  });

  const response = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
    cache: "no-store",
  });
  if (!response.ok) return null;

  const data = (await response.json()) as { id_token?: string };
  if (typeof data.id_token !== "string") return null;

  const segments = data.id_token.split(".");
  if (segments.length !== 3) return null;

  let claims: IdTokenClaims;
  try {
    claims = JSON.parse(Buffer.from(segments[1], "base64url").toString("utf8")) as IdTokenClaims;
  } catch {
    return null;
  }

  const nowSec = Math.floor(Date.now() / 1000);
  if (!claims.iss || !VALID_ISSUERS.has(claims.iss)) return null;
  if (claims.aud !== params.clientId) return null;
  if (typeof claims.exp !== "number" || claims.exp <= nowSec) return null;
  if (typeof claims.email !== "string" || !claims.email.trim()) return null;

  const emailVerified = claims.email_verified === true || claims.email_verified === "true";
  const email = claims.email.trim().toLowerCase();
  const name = (typeof claims.name === "string" && claims.name.trim()) || email.split("@")[0];
  return {
    email,
    emailVerified,
    name: name.slice(0, 80),
    ...(typeof claims.picture === "string" && claims.picture.startsWith("https://")
      ? { picture: claims.picture }
      : {}),
  };
}
