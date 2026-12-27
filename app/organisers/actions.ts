"use server";

import { revalidatePath, updateTag } from "next/cache";
import { headers } from "next/headers";
import { organisersPage } from "@/content/organisers";
import { addToCount } from "@/db/queries/organisers";
import { addAdmin, removeAdmin } from "@/db/queries/admins";
import { addMentor, removeMentor, runMentorRoundRobin, setTeamMentor } from "@/db/queries/mentors";
import { SCHEDULE_TAG, saveSchedule } from "@/db/queries/schedule";
import { readPhone } from "@/lib/registration/rules";
import { STACK_TAGS } from "@/lib/teams/rules";
import { endSession, knownBrowser, organiserPassword, organiserSession, startSession } from "@/lib/organisers/access";
import { type Scope, takeGuess, visitorAddress } from "@/lib/organisers/attempts";
import { sameText, sign, signingKey } from "@/lib/organisers/token";
import { readDate, SCHEDULE_GROUPS, SCHEDULE_KEYS, type ScheduleKey, validateSchedule } from "@/lib/teams/dates";

const text = organisersPage.login;

/** Returns what went wrong, or nothing when the login worked. */
export async function logIn(_before: string, form: FormData): Promise<string> {
  // Anyone can call this directly with anything, so even the form may be missing.
  const given = form instanceof FormData ? form.get("password") : null;
  const password = organiserPassword();
  if (!password || typeof given !== "string") return text.wrong;

  const browser = await knownBrowser();
  const address = visitorAddress((await headers()).get("x-forwarded-for"));
  const scopes: Scope[] = browser
    ? [{ name: "browser", id: browser.id }]
    : [
        { name: "address", id: sign(signingKey(password), address) },
        { name: "everyone", id: "" },
      ];

  try {
    const guess = await takeGuess(addToCount, scopes, Date.now());
    if (!guess.allowed) return text.blocked.replace("{minutes}", String(guess.minutes));
    if (!sameText(given, password)) return text.wrong;
    await guess.giveBack();
  } catch (error) {
    // Without the count there is no limit on guesses, so nobody gets in.
    console.error("Organiser login: the attempt count failed:", error instanceof Error ? error.name : "unknown error");
    return text.failed;
  }

  await startSession(password);
  return "";
}

export async function logOut() {
  await endSession();
}

/** "DevJam: Abstract" */
function dateName(key: ScheduleKey) {
  const { groups, rows } = organisersPage.dates;
  for (const [group, list] of Object.entries(SCHEDULE_GROUPS))
    for (const row of list) if ((row as readonly string[]).includes(key)) return `${groups[group as keyof typeof groups]}: ${rows[row[0]]}`;
}

/** Saves the portal dates. Returns what to show under the form. */
export async function saveDates(_before: string, form: FormData): Promise<string> {
  const words = organisersPage.dates;
  if (!(await organiserSession())) return organisersPage.needLogin;
  if (!(form instanceof FormData)) return words.invalid;

  const input = Object.fromEntries(SCHEDULE_KEYS.map((key) => [key, readDate(key, String(form.get(key) ?? ""))]));
  const checked = validateSchedule(input);
  if ("bad" in checked) return words.invalid + " " + [...new Set(checked.bad.map(dateName))].join("; ") + ".";

  try {
    await saveSchedule(checked.schedule);
  } catch (error) {
    console.error("Could not save the schedule:", error instanceof Error ? error.name : "unknown error");
    return words.failed;
  }
  updateTag(SCHEDULE_TAG);
  return words.saved;
}

const mentorWords = organisersPage.mentors;
const MENTOR_EVENTS = ["devjam", "turing"] as const;

/** Adds a mentor from the form. Returns what to show under it. */
export async function saveMentor(_before: string, form: FormData): Promise<string> {
  if (!(await organiserSession())) return organisersPage.needLogin;
  if (!(form instanceof FormData)) return mentorWords.invalid;
  const name = String(form.get("name") ?? "").trim().replace(/\s+/g, " ").slice(0, 80);
  const phone = readPhone(String(form.get("phone") ?? ""));
  const events = MENTOR_EVENTS.filter((event) => form.getAll("events").includes(event));
  const stacks = STACK_TAGS.filter((tag) => form.getAll("stacks").includes(tag));
  if (!name) return mentorWords.needName;
  if (!phone) return mentorWords.needPhone;
  if (events.length === 0) return mentorWords.needEvent;
  try {
    await addMentor({ name, phone, events: [...events], stacks: [...stacks] });
  } catch (error) {
    console.error("Could not add a mentor:", error instanceof Error ? error.name : "unknown error");
    return mentorWords.failed;
  }
  revalidatePath("/organisers");
  return mentorWords.added.replace("{name}", name);
}

/** Returns a problem to show, or nothing when it worked. */
export async function deleteMentor(id: string): Promise<string> {
  if (!(await organiserSession())) return organisersPage.needLogin;
  try {
    await removeMentor(String(id));
  } catch (error) {
    console.error("Could not remove a mentor:", error instanceof Error ? error.name : "unknown error");
    return mentorWords.failed;
  }
  revalidatePath("/organisers");
  return "";
}

/** Returns a problem to show, or nothing when it worked. */
export async function chooseMentor(teamId: string, mentorId: string): Promise<string> {
  if (!(await organiserSession())) return organisersPage.needLogin;
  try {
    await setTeamMentor(String(teamId), String(mentorId));
  } catch (error) {
    // Usually a page left open after someone removed the mentor.
    console.error("Could not set a mentor:", error instanceof Error ? error.message : "unknown error");
    revalidatePath("/organisers");
    return mentorWords.pickFailed;
  }
  revalidatePath("/organisers");
  return "";
}

export async function dealMentors(): Promise<string> {
  if (!(await organiserSession())) return organisersPage.needLogin;
  try {
    const count = await runMentorRoundRobin();
    revalidatePath("/organisers");
    return mentorWords.dealt.replace("{count}", String(count));
  } catch (error) {
    console.error("Mentor round robin failed:", error instanceof Error ? error.name : "unknown error");
    return mentorWords.failed;
  }
}

const adminWords = organisersPage.admins;

/** Adds a Google account to the Admins list. Returns what to show under the form. */
export async function saveAdmin(_before: string, form: FormData): Promise<string> {
  if (!(await organiserSession())) return organisersPage.needLogin;
  const email = (form instanceof FormData ? String(form.get("email") ?? "") : "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@,;<>"]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(email)) return adminWords.invalid;
  try {
    await addAdmin(email);
  } catch (error) {
    console.error("Could not add an admin:", error instanceof Error ? error.name : "unknown error");
    return adminWords.failed;
  }
  revalidatePath("/organisers");
  return adminWords.added.replace("{email}", email);
}

/** Returns a problem to show, or nothing when it worked. */
export async function deleteAdmin(email: string): Promise<string> {
  if (!(await organiserSession())) return organisersPage.needLogin;
  try {
    await removeAdmin(String(email).trim().toLowerCase());
  } catch (error) {
    console.error("Could not remove an admin:", error instanceof Error ? error.name : "unknown error");
    return adminWords.failed;
  }
  revalidatePath("/organisers");
  return "";
}
