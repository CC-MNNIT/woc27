import { NextResponse } from "next/server";
import { clearStudentSession } from "@/lib/auth/session";
import { readGoogleConfig } from "@/lib/auth/google";

export async function POST(request: Request) {
  await clearStudentSession();
  const baseUrl = (readGoogleConfig()?.appUrl || new URL(request.url).origin).replace(/\/+$/, "");
  return NextResponse.redirect(`${baseUrl}/dashboard`, 303);
}
