import { dashboardPage } from "../../content/dashboard.ts";
import { events } from "../../content/events.ts";
import type { Course, EventId, EventInfo } from "../../content/types.ts";
import { type EligibleYear, parseCollegeEmail } from "../auth/email.ts";
import { nameKey, readPhone, readPsNumber } from "../registration/rules.ts";

// Shared validation rules for team creation/editing, member verification, and abstract submission.

export type TeamStatus = "pending" | "confirmed";
export type Errors = Record<string, string>;

export type TeamMemberInput = {
  name: string;
  collegeEmail: string;
  personalEmail: string;
  phone: string;
  codeforces?: string;
  github?: string;
};

export type ValidatedMember = {
  name: string;
  collegeEmail: string;
  personalEmail: string;
  phone: string;
  year: EligibleYear;
  codeforces?: string;
  github?: string;
};

export type ValidatedTeam = {
  event: EventId;
  name: string;
  nameKey: string;
  stack?: Stack;
  members: ValidatedMember[];
};

/** What a DevJam team builds with. Mentors list the same tags, so teams can be matched to them. */
export const STACK_TAGS = ["web", "app", "ai", "blockchain", "game", "other"] as const;
export type StackTag = (typeof STACK_TAGS)[number];
export type Stack = { tags: StackTag[]; tools?: string };

export function readStack(input: unknown): { stack: Stack } | { error: string } {
  const raw = record(input);
  const given = Array.isArray(raw.tags) ? raw.tags : [];
  const tags = STACK_TAGS.filter((tag) => given.includes(tag));
  const tools = tidy(str(raw.tools, 200));
  if (tags.length === 0) return { error: text.stackRequired };
  if (tools.length > 120) return { error: text.tooLong };
  return { stack: { tags, ...(tools ? { tools } : {}) } };
}

export type ValidatedMemberSelfUpdate = {
  personalEmail: string;
  phone: string;
  codeforces?: string;
  github?: string;
};

export type ValidatedAbstract = { driveUrl: string };

export type ValidatedFinal = { pptUrl: string; repoUrl: string; liveUrl?: string };

export type LeaderIdentity = {
  name: string;
  email: string;
  year: EligibleYear;
};

const text = dashboardPage.errors;
const LONGEST = { name: 80, email: 254, teamName: 40, url: 500 };

const tidy = (value: string) => value.trim().replace(/\s+/g, " ");
const isEmail = (value: string) => /^[^\s@,;<>"]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(value);
const record = (value: unknown) =>
  typeof value === "object" && value !== null ? (value as Record<string, unknown>) : {};
const str = (value: unknown, max = 500) => (typeof value === "string" ? value.slice(0, max) : "");

export const fill = (sentence: string, values: Record<string, string | number>) =>
  sentence.replace(/\{(\w+)\}/g, (whole, key: string) => String(values[key] ?? whole));

export const isProjectEvent = (event: EventId): boolean => event === "devjam" || event === "turing";

/** Events whose teams send an abstract. Turing's Playground had one until 29 December 2026, so old teams and dates may still have its fields. */
export const hasAbstract = (event: EventId): boolean => event === "devjam";

/** The events that ask every member for their GitHub profile. */
export const asksGithub = isProjectEvent;

/** Where each project event's code may live: DevJam on GitHub, Turing's Playground on GitHub or Kaggle. */
const CODE_HOSTS: Partial<Record<EventId, string[]>> = { devjam: ["github.com"], turing: ["github.com", "kaggle.com"] };

/** The error for a code link this event doesn't accept, or null when it is fine. */
export function codeLinkError(event: EventId, url: string): string | null {
  const hosts = CODE_HOSTS[event] ?? [];
  const host = new URL(url).hostname.replace(/^www\./, "");
  return hosts.includes(host) ? null : event === "turing" ? text.repoUrlTuring : text.repoUrlDevjam;
}

export const isEventId = (value: unknown): value is EventId => events.some((event) => event.id === value);

export const findEvent = (id: EventId | "") => events.find((event) => event.id === id);

/** The course an email belongs to. Test accounts of local development have no registration number and count as BTech. */
function courseOf(email: string): Course {
  const parsed = parseCollegeEmail(email);
  return parsed.ok ? parsed.value.course : "btech";
}

/** What keeps a student out of an event, in the words of the page ("2nd year", "MCA"), or null if they can join. */
export function barredBy(event: EventInfo, student: { email: string; year: EligibleYear }): string | null {
  if (!event.years.includes(student.year)) return dashboardPage.header.year[student.year];
  const course = courseOf(student.email);
  return event.courses.includes(course) ? null : dashboardPage.header.course[course];
}

/** The error for a teammate who can't be in this leader's team, or null. */
function teammateError(event: EventInfo, member: { year: EligibleYear; course: Course }, leader: LeaderIdentity): string | null {
  const names = { event: event.name, who: event.who };
  if (!event.years.includes(member.year)) return fill(text.memberYearNotAllowed, names);
  if (!event.courses.includes(member.course)) return fill(text.memberCourseNotAllowed, names);
  if (event.oneYear && member.year !== leader.year) {
    return fill(text.mixedYears, { ...names, year: dashboardPage.header.year[leader.year] });
  }
  return null;
}

/** Returns true if the URL is a valid http:// or https:// address. */
export function readHttpUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > LONGEST.url) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (!url.hostname || url.hostname.includes(" ")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function computeTeamStatus(members: { verified?: boolean | null }[]): TeamStatus {
  return members.length > 0 && members.every((member) => member.verified === true) ? "confirmed" : "pending";
}

/**
 * Single source of truth for whether a member is verified.
 * Legacy documents created before verification existed have no `status` and no `verified` flag.
 */
export function isMemberVerified(
  member: { verified?: boolean | null; declined?: boolean | null },
  teamStatus?: string | null,
): boolean {
  if (member.declined === true) return false;
  if (typeof member.verified === "boolean") return member.verified;
  return teamStatus !== "pending" && teamStatus !== "confirmed";
}

/**
 * Single source of truth for a team's verification status, handling legacy documents consistently.
 */
export function resolveTeamStatus(team: {
  status?: string | null;
  members: { verified?: boolean | null; declined?: boolean | null }[];
}): TeamStatus {
  if (team.status === "pending" || team.status === "confirmed") return team.status;
  return team.members.length > 0 && team.members.every((member) => isMemberVerified(member, team.status))
    ? "confirmed"
    : "pending";
}

/**
 * True only if the member was previously verified (not declined) AND none of their editable details changed.
 * Changing a verified teammate's name, personal email, phone, Codeforces handle or GitHub username forces re-verification.
 */
export function shouldKeepMemberVerified(
  prev:
    | {
        name: string;
        personalEmail: string;
        phone: string;
        codeforces?: string | null;
        github?: string | null;
        verified?: boolean | null;
        declined?: boolean | null;
      }
    | undefined,
  next: Pick<ValidatedMember, "name" | "personalEmail" | "phone" | "codeforces" | "github">,
  event: EventId,
  teamStatus?: string | null,
): boolean {
  if (!prev || !isMemberVerified(prev, teamStatus)) return false;
  if (prev.name !== next.name) return false;
  if (prev.personalEmail.toLowerCase() !== next.personalEmail.toLowerCase()) return false;
  if (prev.phone !== next.phone) return false;
  if (event === "codestart" && (prev.codeforces ?? "") !== (next.codeforces ?? "")) return false;
  if (asksGithub(event) && (prev.github ?? "").toLowerCase() !== (next.github ?? "").toLowerCase()) return false;
  return true;
}

/** A GitHub username, also taken from a pasted "@name" or profile link. Null if it isn't a valid username. */
export function readGithub(raw: string): string | null {
  const name = raw.trim().replace(/^@/, "").replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "").replace(/\/+$/, "");
  return /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(name) ? name : null;
}

function githubError(raw: string): string | undefined {
  if (!raw.trim()) return text.github;
  if (!readGithub(raw)) return text.githubForm;
}

function repeats(values: string[]): number[] {
  return values.flatMap((value, i) => (value && values.indexOf(value) < i ? [i] : []));
}

/**
 * Validates creating or editing a team.
 * The leader's college email and year are always taken from the verified session (`leader`), never from client input.
 */
export function validateTeamInput(
  input: unknown,
  leader: LeaderIdentity,
  options?: { devBypass?: boolean },
): { team: ValidatedTeam } | { errors: Errors } {
  const devBypass = options?.devBypass === true;
  const raw = record(input);
  const errors: Errors = {};

  const eventId = isEventId(raw.event) ? raw.event : "";
  const event = findEvent(eventId);
  const barred = event && barredBy(event, leader);

  if (!event) {
    errors.event = text.event;
  } else if (barred) {
    errors.event = fill(text.eventNotAllowed, { event: event.name, who: event.who, account: barred });
  }

  const name = tidy(str(raw.name));
  if (!nameKey(name)) errors.name = text.teamName;
  else if (name.length > LONGEST.teamName) errors.name = text.tooLong;

  const rawMembers = Array.isArray(raw.members) ? raw.members.slice(0, 10) : [];
  if (rawMembers.length === 0) {
    rawMembers.push({});
  }

  const members: ValidatedMember[] = rawMembers.map((item, i) => {
    const m = record(item);
    const at = `members.${i}.`;
    const memberName = tidy(str(m.name)) || (i === 0 ? tidy(leader.name) : "");
    const rawCollegeEmail = i === 0 ? leader.email : str(m.collegeEmail).trim().toLowerCase();
    const personalEmail = str(m.personalEmail).trim().toLowerCase();
    const rawPhone = str(m.phone);
    const phone = readPhone(rawPhone) ?? "";
    const codeforces = str(m.codeforces).trim();
    const rawGithub = str(m.github, 200);

    if (!nameKey(memberName)) errors[`${at}name`] = text.name;
    else if (memberName.length > LONGEST.name) errors[`${at}name`] = text.tooLong;

    let year: EligibleYear = i === 0 ? leader.year : 1;
    let collegeEmail = rawCollegeEmail;

    if (!rawCollegeEmail) {
      errors[`${at}collegeEmail`] = text.collegeEmail;
    } else if (rawCollegeEmail.length > LONGEST.email) {
      errors[`${at}collegeEmail`] = text.tooLong;
    } else {
      const parsed = parseCollegeEmail(rawCollegeEmail);
      if (parsed.ok) {
        collegeEmail = parsed.value.email;
        year = parsed.value.year;
        const problem = event && i > 0 && teammateError(event, parsed.value, leader);
        if (problem) errors[`${at}collegeEmail`] = problem;
      } else if (devBypass && isEmail(rawCollegeEmail)) {
        collegeEmail = rawCollegeEmail;
        year = i === 0 ? leader.year : 1;
      } else {
        errors[`${at}collegeEmail`] = text.collegeEmailInvalid;
      }
    }

    if (!personalEmail) errors[`${at}personalEmail`] = text.personalEmail;
    else if (personalEmail.length > LONGEST.email) errors[`${at}personalEmail`] = text.tooLong;
    else if (!isEmail(personalEmail)) errors[`${at}personalEmail`] = text.personalEmailForm;
    else if (personalEmail === collegeEmail) errors[`${at}personalEmail`] = text.personalEmailSame;

    if (!rawPhone.trim()) errors[`${at}phone`] = text.phone;
    else if (!phone) errors[`${at}phone`] = text.phoneForm;

    if (event?.id === "codestart") {
      if (!codeforces) errors[`${at}codeforces`] = text.codeforces;
      else if (!/^[\w.-]{3,24}$/.test(codeforces)) errors[`${at}codeforces`] = text.codeforcesForm;
    }
    if (event && asksGithub(event.id)) {
      const problem = githubError(rawGithub);
      if (problem) errors[`${at}github`] = problem;
    }

    return {
      name: memberName,
      collegeEmail,
      personalEmail,
      phone,
      year,
      ...(event?.id === "codestart" ? { codeforces } : {}),
      ...(event && asksGithub(event.id) ? { github: readGithub(rawGithub) ?? "" } : {}),
    };
  });

  repeats(members.map((m) => m.collegeEmail)).forEach((i) => (errors[`members.${i}.collegeEmail`] ??= text.repeatedEmail));
  repeats(members.map((m) => m.personalEmail)).forEach((i) => (errors[`members.${i}.personalEmail`] ??= text.repeatedEmail));
  repeats(members.map((m) => m.phone)).forEach((i) => (errors[`members.${i}.phone`] ??= text.repeatedPhone));
  if (event?.id === "codestart") {
    repeats(members.map((m) => (m.codeforces ?? "").toLowerCase())).forEach(
      (i) => (errors[`members.${i}.codeforces`] ??= text.repeatedHandle),
    );
  }
  if (event && asksGithub(event.id)) {
    repeats(members.map((m) => (m.github ?? "").toLowerCase())).forEach(
      (i) => (errors[`members.${i}.github`] ??= text.repeatedGithub),
    );
  }

  if (event) {
    if (members.length < event.team.min) {
      errors.members = fill(text.teamSmall, { event: event.name, min: event.team.min });
    } else if (members.length > event.team.max) {
      errors.members = fill(text.teamBig, { event: event.name, max: event.team.max });
    }
  }

  const stack = event?.id === "devjam" ? readStack(raw.stack) : null;
  if (stack && "error" in stack) errors.stack = stack.error;

  if (!event || Object.keys(errors).length > 0) return { errors };
  return {
    team: {
      event: event.id,
      name,
      nameKey: nameKey(name),
      ...(stack && "stack" in stack ? { stack: stack.stack } : {}),
      members,
    },
  };
}

/** Validates when a teammate verifies and optionally edits their own personal email, phone, Codeforces handle or GitHub username. */
export function validateMemberSelfUpdate(
  input: unknown,
  collegeEmail: string,
  event: EventId,
): { update: ValidatedMemberSelfUpdate } | { errors: Errors } {
  const raw = record(input);
  const errors: Errors = {};

  const personalEmail = str(raw.personalEmail).trim().toLowerCase();
  const rawPhone = str(raw.phone);
  const phone = readPhone(rawPhone) ?? "";
  const codeforces = str(raw.codeforces).trim();
  const rawGithub = str(raw.github, 200);

  if (!personalEmail) errors.personalEmail = text.personalEmail;
  else if (personalEmail.length > LONGEST.email) errors.personalEmail = text.tooLong;
  else if (!isEmail(personalEmail)) errors.personalEmail = text.personalEmailForm;
  else if (personalEmail === collegeEmail.toLowerCase()) errors.personalEmail = text.personalEmailSame;

  if (!rawPhone.trim()) errors.phone = text.phone;
  else if (!phone) errors.phone = text.phoneForm;

  if (event === "codestart") {
    if (!codeforces) errors.codeforces = text.codeforces;
    else if (!/^[\w.-]{3,24}$/.test(codeforces)) errors.codeforces = text.codeforcesForm;
  }
  if (asksGithub(event)) {
    const problem = githubError(rawGithub);
    if (problem) errors.github = problem;
  }

  if (Object.keys(errors).length > 0) return { errors };
  return {
    update: {
      personalEmail,
      phone,
      ...(event === "codestart" ? { codeforces } : {}),
      ...(asksGithub(event) ? { github: readGithub(rawGithub) ?? "" } : {}),
    },
  };
}

/** Validates the abstract: one Google Drive (or Google Docs) link. */
export function validateAbstract(input: unknown): { abstract: ValidatedAbstract } | { errors: Errors } {
  const raw = str(record(input).driveUrl, LONGEST.url + 50).trim();
  const url = raw ? readHttpUrl(raw) : null;
  if (!raw) return { errors: { driveUrl: text.driveUrlRequired } };
  if (!url) return { errors: { driveUrl: text.urlInvalid } };
  const host = new URL(url).hostname;
  if (host !== "drive.google.com" && host !== "docs.google.com") return { errors: { driveUrl: text.driveUrlNotDrive } };
  return { abstract: { driveUrl: url } };
}

/**
 * The problem statement a team has solved, sent with its final submission. Only Turing's Playground has any, and `psNumbers` is
 * empty until they are announced. Then a team must choose one of them.
 */
export function readFinalPs(input: unknown, event: EventId, psNumbers: number[]): { psNumber?: number } | { error: string } {
  if (event !== "turing" || !psNumbers.length) return {};
  const sent = str(record(input).psNumber);
  if (!sent.trim()) return { error: text.psNumber };
  const psNumber = readPsNumber(sent);
  return psNumber !== null && psNumbers.includes(psNumber) ? { psNumber } : { error: text.psNumberUnknown };
}

/** Validates the final submission: a PPT link, the code link, a deployed link if the team has one, and the number of Turing's problem statement. */
export function validateFinal(input: unknown, event: EventId, psNumbers: number[] = []): { final: ValidatedFinal; psNumber?: number } | { errors: Errors } {
  const raw = record(input);
  const errors: Errors = {};

  const ps = readFinalPs(input, event, psNumbers);
  if ("error" in ps) errors.psNumber = ps.error;

  const rawPpt = str(raw.pptUrl, LONGEST.url + 50).trim();
  const pptUrl = rawPpt ? readHttpUrl(rawPpt) : null;
  if (!rawPpt) errors.pptUrl = text.pptUrlRequired;
  else if (!pptUrl) errors.pptUrl = text.urlInvalid;

  const rawRepo = str(raw.repoUrl, LONGEST.url + 50).trim();
  const repoUrl = rawRepo ? readHttpUrl(rawRepo) : null;
  if (!rawRepo) errors.repoUrl = text.repoUrlRequired;
  else if (!repoUrl) errors.repoUrl = text.urlInvalid;
  else {
    const wrongHost = codeLinkError(event, repoUrl);
    if (wrongHost) errors.repoUrl = wrongHost;
  }

  const rawLive = str(raw.liveUrl, LONGEST.url + 50).trim();
  const liveUrl = rawLive ? readHttpUrl(rawLive) : undefined;
  if (rawLive && !liveUrl) errors.liveUrl = text.urlInvalid;

  if (Object.keys(errors).length > 0) return { errors };
  return { final: { pptUrl: pptUrl!, repoUrl: repoUrl!, ...(liveUrl ? { liveUrl } : {}) }, ...ps };
}
