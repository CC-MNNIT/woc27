"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { connectDB } from "@/db";
import { tooManyTries } from "@/db/limit-tries";
import { registerTeam } from "@/db/register-team";
import { problems } from "@/data/problems";
import { registerSection } from "@/data/site";
import { phaseAt, pretendTime } from "@/lib/registration/dates";
import { readDraft } from "@/lib/registration/draft";
import { check, type Errors, type Receipt } from "@/lib/registration/rules";

/** Saves a team. `input` is whatever the browser sent, so nothing in it is trusted. */
export async function register(input: unknown): Promise<{ receipt: Receipt } | { errors: Errors }> {
  const phase = phaseAt(pretendTime(process.env) ?? Date.now());
  if (phase !== "open") return failed(phase === "before" ? registerSection.notOpen : registerSection.closed);

  const checked = check(readDraft(input), problems.map((problem) => problem.number));
  if ("errors" in checked) return checked;
  const { entry } = checked;

  try {
    await connectDB();
    if (await tooManyTries(await visitorAddress(), entry.members[0].collegeEmail)) {
      return failed(registerSection.errors.tooMany);
    }
    const saved = await registerTeam(entry);
    if ("errors" in saved) return saved;
    updateTag("teams"); // the castle lights a window for it
    return { receipt: { teamId: saved.teamId, team: entry.name, event: entry.event } };
  } catch (error) {
    // Database errors can quote what was being saved, so log only what kind of error it was.
    const { name, code } = error as { name?: string; code?: unknown };
    console.error("Could not save a registration:", name, code ?? "");
    return failed(registerSection.errors.busy);
  }
}

const failed = (form: string) => ({ errors: { form } });

/** Azure adds the visitor's address at the end of this header. Anything before it can be made up. */
async function visitorAddress() {
  return (await headers()).get("x-forwarded-for")?.split(",").at(-1)?.trim() || "unknown";
}
