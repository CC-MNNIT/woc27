"use server";

import { registerSection } from "@/content/registration";
import { getSession } from "@/lib/auth/session";
import { type Errors, type Receipt } from "@/lib/registration/rules";

/** Direct unauthenticated registration is disabled; students register via Google Sign-In on /dashboard. */
export async function register(_input: unknown): Promise<{ receipt: Receipt } | { errors: Errors }> {
  const session = await getSession();
  if (!session) return { errors: { form: registerSection.portal.authRequired } };
  return { errors: { form: registerSection.portal.authRequired } };
}
