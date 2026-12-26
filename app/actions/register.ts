"use server";

import { registerSection } from "@/content/registration";
import { type Errors, type Receipt } from "@/lib/registration/rules";

/** Direct unauthenticated registration is disabled; students register via Google Sign-In on /dashboard. */
export async function register(_input: unknown): Promise<{ receipt: Receipt } | { errors: Errors }> {
  return { errors: { form: registerSection.portal.authRequired } };
}
