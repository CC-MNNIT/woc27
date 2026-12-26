import "server-only";
import { randomUUID } from "node:crypto";
import type { EventId } from "@/content/types";
import { connectDB } from "@/db";
import { Mentor } from "@/db/models/mentor";
import { Team } from "@/db/models/team";
import { assignMentors } from "@/lib/mentors/assign";
import { organiserSession } from "@/lib/organisers/access";
import { resolveTeamStatus, type StackTag } from "@/lib/teams/rules";

// Organisers only: every function checks the login itself.

export type ListedMentor = { id: string; name: string; phone: string; events: EventId[]; stacks: StackTag[] };

async function organisersOnly() {
  if (!(await organiserSession())) throw new Error("Not logged in as an organiser");
  await connectDB();
}

export async function listMentors(): Promise<ListedMentor[]> {
  await organisersOnly();
  const mentors = await Mentor.find().sort({ createdAt: 1 }).lean();
  return mentors.map((m) => ({
    id: m._id,
    name: m.name,
    phone: m.phone,
    events: m.events as EventId[],
    stacks: m.stacks as StackTag[],
  }));
}

export async function addMentor(mentor: Omit<ListedMentor, "id">) {
  await organisersOnly();
  await Mentor.create({ _id: randomUUID(), ...mentor });
}

/** Removes a mentor, and frees their teams for the next round robin. */
export async function removeMentor(id: string) {
  await organisersOnly();
  await Mentor.deleteOne({ _id: id });
  await Team.updateMany({ mentorId: id }, { $unset: { mentorId: 1, mentorByHand: 1 } });
}

/** An organiser's own pick; an empty id takes the mentor away and lets the round robin choose again. */
export async function setTeamMentor(teamId: string, mentorId: string) {
  await organisersOnly();
  if (!mentorId) {
    await Team.updateOne({ teamId }, { $unset: { mentorId: 1, mentorByHand: 1 } });
    return;
  }
  const [team, mentor] = await Promise.all([
    Team.findOne({ teamId }).select("event").lean(),
    Mentor.findById(mentorId).select("events").lean(),
  ]);
  if (!team || !mentor) throw new Error("No such team or mentor");
  if (!mentor.events.includes(team.event)) throw new Error("This mentor does not mentor this event");
  await Team.updateOne({ teamId }, { $set: { mentorId, mentorByHand: true } });
}

/** Runs the round robin over confirmed DevJam and Turing's Playground teams that have no mentor. Returns how many got one. */
export async function runMentorRoundRobin(): Promise<number> {
  await organisersOnly();
  const [mentors, teams] = await Promise.all([
    Mentor.find().sort({ createdAt: 1 }).lean(),
    Team.find({ event: { $in: ["devjam", "turing"] } })
      .select("teamId event status members.verified members.declined stack mentorId")
      .sort({ createdAt: 1 })
      .lean(),
  ]);
  // Teams that already have a mentor count towards that mentor's load whatever their status; only confirmed teams get a new one.
  const mentorIds = new Set(mentors.map((m) => m._id));
  const ready = teams.filter((t) => (t.mentorId && mentorIds.has(t.mentorId)) || resolveTeamStatus(t) === "confirmed");
  const given = assignMentors(
    ready.map((t) => ({
      teamId: t.teamId,
      event: t.event as EventId,
      tags: (t.stack?.tags ?? []) as StackTag[],
      ...(t.mentorId ? { mentorId: t.mentorId } : {}),
    })),
    mentors.map((m) => ({ id: m._id, events: m.events as EventId[], stacks: m.stacks as StackTag[] })),
  );
  if (given.size > 0) {
    await Team.bulkWrite(
      [...given].map(([teamId, mentorId]) => ({
        updateOne: { filter: { teamId, mentorByHand: { $ne: true } }, update: { $set: { mentorId } } },
      })),
    );
  }
  return given.size;
}
