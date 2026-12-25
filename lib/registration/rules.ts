import { registerSection } from "../../content/registration.ts";
import type { EventId } from "../../content/types.ts";
import { findEvent, type Draft, type MemberDraft } from "./draft.ts";

// The registration rules from docs/03-features.md. The browser and the server both use this file.

/** Error text by field, such as "members.1.phone". "form" is about the whole form. */
export type Errors = Record<string, string>;

export type Member = {
  name: string;
  collegeEmail: string;
  personalEmail: string;
  phone: string;
  year: 1 | 2;
  codeforces?: string;
};

/** A registration that passed every rule, written the way it is stored. */
export type Entry = { event: EventId; name: string; nameKey: string; psNumber?: number; members: Member[] };

/** What a team gets back after registering. */
export type Receipt = { teamId: string; team: string; event: EventId };

export type Step = "leader" | "event" | "team" | "question" | "check";

const text = registerSection.errors;

const LONGEST = { name: 80, email: 254, teamName: 40 };

export const fill = (sentence: string, values: Record<string, string | number>) =>
  sentence.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole));

const tidy = (value: string) => value.trim().replace(/\s+/g, " ");

/** Two team names are the same if only capitals, spaces or invisible characters differ. */
export const nameKey = (name: string) => tidy(name.normalize("NFKC").replace(/\p{Cf}/gu, "")).toLowerCase();

/** The 10 digits of an Indian mobile number, or null. */
export function readPhone(value: string): string | null {
  const digits = value.replace(/[\s()-]/g, "");
  return /^(?:(?:\+|00)?91)?0?([6-9]\d{9})$/.exec(digits)?.[1] ?? null;
}

/** Accepts 3, 03 and PS 03. */
export function readPsNumber(value: string): number | null {
  const digits = /^(?:ps)?\s*0*(\d{1,4})$/i.exec(value.trim())?.[1];
  return digits ? Number(digits) : null;
}

const readEmail = (value: string) => value.trim().toLowerCase();
const isEmail = (value: string) => /^[^\s@,;<>"]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(value);

/** DevJam has no extra question, so it skips that step. */
export const stepsFor = (event: EventId | ""): Step[] =>
  event === "devjam" ? ["leader", "event", "team", "check"] : ["leader", "event", "team", "question", "check"];

export function stepOf(field: string): Step {
  if (field.endsWith(".codeforces") || field === "psNumber") return "question";
  if (field.startsWith("members.0.")) return "leader";
  if (field === "event") return "event";
  return field === "form" ? "check" : "team";
}

/** Checks everything. Returns the entry to store, or an error for each field that breaks a rule. */
export function check(draft: Draft, psNumbers: number[]): { entry: Entry } | { errors: Errors } {
  const errors: Errors = {};
  const event = findEvent(draft.event);
  const years: number[] = event?.years ?? [1, 2];

  const members = draft.members.map((member, i) => {
    const at = `members.${i}.`;
    const read = readMember(member);
    const add = (field: keyof MemberDraft, message: string | false) => {
      if (message) errors[at + field] = message;
    };

    add("name", !nameKey(read.name) ? text.name : read.name.length > LONGEST.name && text.tooLong);
    add("collegeEmail", collegeEmailError(read.collegeEmail));
    add("personalEmail", personalEmailError(read.personalEmail, read.collegeEmail));
    add("phone", !member.phone.trim() ? text.phone : !read.phone && text.phoneForm);
    if (read.year !== 1 && read.year !== 2) add("year", text.year);
    // The leader's year is checked where the event is picked, so they can pick again.
    else if (event && !years.includes(read.year)) {
      if (i > 0) add("year", fill(text.yearNotAllowed, { event: event.name, who: event.who }));
      else {
        const year = registerSection.fields.year.options[read.year];
        errors.event = fill(text.eventNotAllowed, { event: event.name, who: event.who, year });
      }
    }
    if (event?.id === "codestart") {
      add("codeforces", !read.codeforces ? text.codeforces : !/^[\w.-]{3,24}$/.test(read.codeforces) && text.codeforcesForm);
    }
    return read;
  });

  repeats(members.map((member) => member.collegeEmail)).forEach((i) => (errors[`members.${i}.collegeEmail`] ??= text.repeatedEmail));
  repeats(members.map((member) => member.personalEmail)).forEach((i) => (errors[`members.${i}.personalEmail`] ??= text.repeatedEmail));
  repeats(members.map((member) => member.phone)).forEach((i) => (errors[`members.${i}.phone`] ??= text.repeatedPhone));
  if (event?.id === "codestart") {
    const handles = members.map((member) => member.codeforces.toLowerCase());
    repeats(handles).forEach((i) => (errors[`members.${i}.codeforces`] ??= text.repeatedHandle));
  }

  if (!event) errors.event = text.event;
  else if (members.length < event.team.min) errors.members = fill(text.teamSmall, { event: event.name, min: event.team.min });
  else if (members.length > event.team.max) errors.members = fill(text.teamBig, { event: event.name, max: event.team.max });

  const name = tidy(draft.name);
  if (!nameKey(name)) errors.name = text.teamName;
  else if (name.length > LONGEST.teamName) errors.name = text.tooLong;

  const psNumber = readPsNumber(draft.psNumber);
  if (event?.id === "turing") {
    if (!draft.psNumber.trim()) errors.psNumber = text.psNumber;
    else if (psNumber === null || !psNumbers.includes(psNumber)) errors.psNumber = text.psNumberUnknown;
  }

  if (!event || Object.keys(errors).length) return { errors };
  return {
    entry: {
      event: event.id,
      name,
      nameKey: nameKey(name),
      ...(event.id === "turing" && { psNumber: psNumber! }),
      members: members.map(({ codeforces, ...member }) => ({
        ...member,
        year: member.year as 1 | 2,
        ...(event.id === "codestart" && { codeforces }),
      })),
    },
  };
}

const readMember = (member: MemberDraft) => ({
  name: tidy(member.name),
  collegeEmail: readEmail(member.collegeEmail),
  personalEmail: readEmail(member.personalEmail),
  phone: readPhone(member.phone) ?? "",
  year: Number(member.year),
  codeforces: member.codeforces.trim(),
});

function collegeEmailError(email: string) {
  if (!email) return text.collegeEmail;
  if (email.length > LONGEST.email) return text.tooLong;
  return !(isEmail(email) && email.endsWith("@mnnit.ac.in")) && text.collegeEmailEnding;
}

function personalEmailError(email: string, collegeEmail: string) {
  if (!email) return text.personalEmail;
  if (email.length > LONGEST.email) return text.tooLong;
  if (!isEmail(email)) return text.personalEmailForm;
  return email === collegeEmail && text.personalEmailSame;
}

/** The positions of values that already appeared earlier in the list. Empty ones don't count. */
const repeats = (values: string[]) => values.flatMap((value, i) => (value && values.indexOf(value) < i ? [i] : []));

/** The team ID, such as CS-014. */
export const teamId = (event: EventId, number: number) =>
  `${{ devjam: "DJ", codestart: "CS", turing: "TP" }[event]}-${String(number).padStart(3, "0")}`;

/** True if both are the same registration, which means someone pressed Submit twice. */
export function sameEntry(a: Entry, b: Entry): boolean {
  const list = (entry: Entry) =>
    JSON.stringify([
      entry.event,
      entry.name,
      entry.psNumber ?? null,
      entry.members.map((m) => [m.name, m.collegeEmail, m.personalEmail, m.phone, m.year, m.codeforces ?? null]),
    ]);
  return list(a) === list(b);
}
