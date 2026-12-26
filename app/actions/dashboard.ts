"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { connectDB } from "@/db";
import { tooManyTries } from "@/db/limit-tries";
import {
  createPortalTeam,
  declinePortalInvite,
  deletePortalTeam,
  saveTeamSubmission,
  type TeamDTO,
  updatePortalTeam,
  verifyPortalMember,
} from "@/db/teams";
import { dashboardPage } from "@/content/dashboard";
import { problems } from "@/content/problems";
import { registerSection } from "@/content/registration";
import { isDevEmailBypassEnabled } from "@/lib/auth/email";
import { clearStudentSession, getSession } from "@/lib/auth/session";
import { getSchedule } from "@/db/queries/schedule";
import { abstractPhase, currentTime, finalPhase, formatIndiaDateTime, teamPhase } from "@/lib/teams/dates";
import { type Errors, validateAbstract, validateFinal, validateTeamInput } from "@/lib/teams/rules";

export type TeamActionResult = { team: TeamDTO } | { errors: Errors };
export type DeleteActionResult = { ok: true } | { errors: Errors };

const text = dashboardPage.errors;
const problemNumbers = problems.map((p) => p.number);

async function editWindowError(): Promise<string | null> {
  const schedule = await getSchedule();
  const phase = teamPhase(currentTime(), schedule);
  if (phase === "before") {
    return registerSection.notOpen
      .replace("{opens}", formatIndiaDateTime(schedule.opensAt))
      .replace("{closes}", formatIndiaDateTime(schedule.closesAt));
  }
  if (phase === "closed") return text.editClosed;
  return null;
}

async function visitorAddress() {
  return (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
}

function dbError(label: string, error: unknown): { errors: Errors } {
  // Never log student details, only error name and code.
  const { name, code } = error as { name?: string; code?: unknown };
  console.error(`${label}:`, name, code ?? "");
  return { errors: { form: text.busy } };
}

export async function createTeamAction(input: unknown): Promise<TeamActionResult> {
  const session = await getSession();
  if (!session) return { errors: { form: text.unauthenticated } };
  const windowError = await editWindowError();
  if (windowError) return { errors: { form: windowError } };

  const checked = validateTeamInput(input, session, problemNumbers, { devBypass: isDevEmailBypassEnabled() });
  if ("errors" in checked) return checked;

  try {
    await connectDB();
    if (await tooManyTries(await visitorAddress(), session.email)) {
      return { errors: { form: text.tooMany } };
    }
    const result = await createPortalTeam(checked.team, session.email);
    if ("team" in result) revalidatePath("/dashboard");
    return result;
  } catch (error) {
    return dbError("Could not create team", error);
  }
}

export async function updateTeamAction(teamId: string, input: unknown): Promise<TeamActionResult> {
  const session = await getSession();
  if (!session) return { errors: { form: text.unauthenticated } };
  const windowError = await editWindowError();
  if (windowError) return { errors: { form: windowError } };

  const checked = validateTeamInput(input, session, problemNumbers, { devBypass: isDevEmailBypassEnabled() });
  if ("errors" in checked) return checked;

  try {
    await connectDB();
    const result = await updatePortalTeam(String(teamId).trim(), session.email, checked.team);
    if ("team" in result) revalidatePath("/dashboard");
    return result;
  } catch (error) {
    return dbError("Could not update team", error);
  }
}

export async function deleteTeamAction(teamId: string): Promise<DeleteActionResult> {
  const session = await getSession();
  if (!session) return { errors: { form: text.unauthenticated } };
  const windowError = await editWindowError();
  if (windowError) return { errors: { form: windowError } };

  try {
    await connectDB();
    const result = await deletePortalTeam(String(teamId).trim(), session.email);
    if ("ok" in result) revalidatePath("/dashboard");
    return result;
  } catch (error) {
    return dbError("Could not delete team", error);
  }
}

export async function verifyMemberAction(teamId: string, input: unknown): Promise<TeamActionResult> {
  const session = await getSession();
  if (!session) return { errors: { form: text.unauthenticated } };
  const windowError = await editWindowError();
  if (windowError) return { errors: { form: windowError } };

  try {
    await connectDB();
    const result = await verifyPortalMember(String(teamId).trim(), session.email, input);
    if ("team" in result) revalidatePath("/dashboard");
    return result;
  } catch (error) {
    return dbError("Could not verify member", error);
  }
}

export async function declineInviteAction(teamId: string): Promise<TeamActionResult> {
  const session = await getSession();
  if (!session) return { errors: { form: text.unauthenticated } };
  const windowError = await editWindowError();
  if (windowError) return { errors: { form: windowError } };

  try {
    await connectDB();
    const result = await declinePortalInvite(String(teamId).trim(), session.email);
    if ("team" in result) revalidatePath("/dashboard");
    return result;
  } catch (error) {
    return dbError("Could not decline invite", error);
  }
}

async function submit(kind: "abstract" | "final", teamId: string, input: unknown): Promise<TeamActionResult> {
  const session = await getSession();
  if (!session) return { errors: { form: text.unauthenticated } };
  const phase = (kind === "abstract" ? abstractPhase : finalPhase)(currentTime(), await getSchedule());
  if (phase !== "open") return { errors: { form: kind === "abstract" ? text.abstractClosed : text.finalClosed } };

  // The widest rule (GitHub or Kaggle) here; the team's own event rule is checked once the team is loaded.
  const checked = kind === "abstract" ? validateAbstract(input) : validateFinal(input, "turing");
  if ("errors" in checked) return checked;

  try {
    await connectDB();
    const sent = "abstract" in checked ? { kind: "abstract" as const, data: checked.abstract } : { kind: "final" as const, data: checked.final };
    const result = await saveTeamSubmission(String(teamId).trim(), session.email, sent);
    if ("team" in result) revalidatePath("/dashboard");
    return result;
  } catch (error) {
    return dbError(`Could not save ${kind}`, error);
  }
}

export async function submitAbstractAction(teamId: string, input: unknown): Promise<TeamActionResult> {
  return submit("abstract", teamId, input);
}

export async function submitFinalAction(teamId: string, input: unknown): Promise<TeamActionResult> {
  return submit("final", teamId, input);
}

export async function logoutAction() {
  await clearStudentSession();
  redirect("/dashboard");
}
