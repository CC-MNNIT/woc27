import { NextResponse } from "next/server";
import { connectDB } from "@/db";
import { User } from "@/db/models/user";
import { devTestYear, isDevEmailBypassEnabled, parseCollegeEmail } from "@/lib/auth/email";
import { callbackUrl, exchangeGoogleCode, readGoogleConfig } from "@/lib/auth/google";
import { consumeOAuthState, startStudentSession } from "@/lib/auth/session";
import { isOrganiserLogin } from "@/lib/auth/token";
import { isAdmin } from "@/db/queries/admins";
import { organiserPassword, startSession } from "@/lib/organisers/access";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const config = readGoogleConfig();
  const baseUrl = (config?.appUrl || url.origin).replace(/\/+$/, "");
  const fail = (code: string) => NextResponse.redirect(`${baseUrl}/dashboard?error=${encodeURIComponent(code)}`);

  if (!config) return fail("not_configured");
  if (url.searchParams.get("error")) return fail("cancelled");

  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const saved = await consumeOAuthState();

  if (!code || !state || !saved || saved.state !== state) {
    return fail("invalid_state");
  }

  let identity;
  try {
    identity = await exchangeGoogleCode({
      code,
      verifier: saved.verifier,
      redirectUri: callbackUrl(request.url, config),
      clientId: config.clientId,
      clientSecret: config.clientSecret,
    });
  } catch (error) {
    const { name } = error as { name?: string };
    console.error("Google token exchange failed:", name);
    return fail("exchange_failed");
  }

  if (!identity) return fail("exchange_failed");
  if (!identity.emailVerified) return fail("unverified_email");

  // An admin: no student checks, no student session. Only emails on the Admins list get in.
  const toOrganisers = (error?: string) => NextResponse.redirect(`${baseUrl}/organisers${error ? `?error=${error}` : ""}`);
  const adminLogin = async (): Promise<NextResponse | null> => {
    const password = organiserPassword();
    if (!password) return null;
    try {
      if (!(await isAdmin(identity.email))) return null;
    } catch (error) {
      console.error("Could not check the admin list:", error instanceof Error ? error.name : "unknown error");
      return toOrganisers("failed");
    }
    await startSession(password);
    return toOrganisers();
  };

  if (isOrganiserLogin(saved.next)) return (await adminLogin()) ?? toOrganisers("not_admin");

  const parsed = parseCollegeEmail(identity.email);
  let student: { email: string; regNo: string; year: 1 | 2 };
  if (parsed.ok) {
    student = parsed.value;
  } else if (isDevEmailBypassEnabled()) {
    const year = devTestYear();
    student = {
      email: identity.email.trim().toLowerCase(),
      regNo: year === 1 ? "2026DEV0" : "2025DEV0",
      year,
    };
  } else {
    // Admins who are not 1st or 2nd years often try the student sign-in first.
    return (await adminLogin()) ?? fail(parsed.reason);
  }

  try {
    await connectDB();
    await User.findOneAndUpdate(
      { email: student.email },
      {
        $set: {
          name: identity.name,
          regNo: student.regNo,
          year: student.year,
          ...(identity.picture ? { picture: identity.picture } : {}),
          lastLoginAt: new Date(),
        },
        $setOnInsert: { email: student.email },
      },
      { upsert: true, returnDocument: "after" },
    );
  } catch (error) {
    const { name, code: errCode } = error as { name?: string; code?: unknown };
    console.error("Could not upsert user:", name, errCode ?? "");
    return fail("unknown");
  }

  await startStudentSession({
    email: student.email,
    name: identity.name,
    regNo: student.regNo,
    year: student.year,
    ...(identity.picture ? { picture: identity.picture } : {}),
  });

  return NextResponse.redirect(`${baseUrl}${saved.next}`);
}
