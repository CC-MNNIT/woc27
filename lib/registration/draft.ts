import { events } from "../../content/events.ts";
import type { EventId } from "../../content/types.ts";

// What the form holds while it is being filled in: plain strings, exactly as typed.
export type MemberDraft = {
  name: string;
  collegeEmail: string;
  personalEmail: string;
  phone: string;
  year: string;
  codeforces: string;
};

/** The first member is the leader. */
export type Draft = { event: EventId | ""; name: string; psNumber: string; members: MemberDraft[] };

export const memberFields = ["name", "collegeEmail", "personalEmail", "phone", "year"] as const;

export const emptyMember = (): MemberDraft => ({
  name: "",
  collegeEmail: "",
  personalEmail: "",
  phone: "",
  year: "",
  codeforces: "",
});

export const emptyDraft = (): Draft => ({ event: "", name: "", psNumber: "", members: [emptyMember()] });

export const isEventId = (value: unknown): value is EventId => events.some((event) => event.id === value);

export const findEvent = (id: EventId | "") => events.find((event) => event.id === id);

/** Rebuilds a draft from anything: saved browser data, or whatever a stranger sends to the server. */
export function readDraft(value: unknown): Draft {
  const from = record(value);
  const members = Array.isArray(from.members) ? from.members.slice(0, 10).map(readMember) : [];
  return {
    event: isEventId(from.event) ? from.event : "",
    name: text(from.name),
    psNumber: text(from.psNumber),
    members: members.length ? members : [emptyMember()],
  };
}

function readMember(value: unknown): MemberDraft {
  const from = record(value);
  const member = emptyMember();
  for (const field of [...memberFields, "codeforces"] as const) member[field] = text(from[field]);
  return member;
}

const record = (value: unknown) => (typeof value === "object" && value !== null ? value : {}) as Record<string, unknown>;

// Longer than any field allows, so the rules still see that it is too long.
const text = (value: unknown) => (typeof value === "string" ? value.slice(0, 500) : "");

/** Picks an event, and shows as many teammates as it needs. Empty extra ones go; typed ones stay. */
export function pickEvent(draft: Draft, id: EventId): Draft {
  const { min } = findEvent(id)!.team;
  const members = draft.members.filter((member, i) => i === 0 || Object.values(member).some((typed) => typed.trim()));
  while (members.length < min) members.push(emptyMember());
  return { ...draft, event: id, members };
}
