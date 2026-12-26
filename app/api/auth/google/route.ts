import { NextResponse } from "next/server";
import { isDevEmailBypassEnabled } from "@/lib/auth/email";
import { buildGoogleAuthUrl, callbackUrl, readGoogleConfig } from "@/lib/auth/google";
import { createOAuthState } from "@/lib/auth/session";
import { isOrganiserLogin, safeNextPath } from "@/lib/auth/token";

export async function GET(request: Request) {
  const config = readGoogleConfig();
  const baseUrl = config?.appUrl || new URL(request.url).origin;
  if (!config) {
    return NextResponse.redirect(new URL("/dashboard?error=not_configured", baseUrl));
  }

  const next = safeNextPath(new URL(request.url).searchParams.get("next"));
  const { state, verifier } = await createOAuthState(next);
  const redirectUri = callbackUrl(request.url, config);
  const authUrl = buildGoogleAuthUrl({
    clientId: config.clientId,
    redirectUri,
    state,
    verifier,
    // Admins may sign in with any Google account (seniors, personal Gmail), so only students are held to mnnit.ac.in.
    restrictDomain: !isDevEmailBypassEnabled() && !isOrganiserLogin(next),
  });

  return NextResponse.redirect(authUrl);
}
