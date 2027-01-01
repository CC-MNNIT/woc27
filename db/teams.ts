import { randomUUID } from "node:crypto";
import { countUp } from "@/db/models/counter";
import { Mentor } from "@/db/models/mentor";
import { Signup } from "@/db/models/signup";
import { Team } from "@/db/models/team";
import { dashboardPage } from "@/content/dashboard";
import type { EventId } from "@/content/types";
import { teamId } from "@/lib/registration/rules";
import { abstractPhase, currentTime, finalPhase, type Schedule } from "@/lib/teams/dates";
import {
  asksGithub,
  computeTeamStatus,
  fill,
  findEvent,
  isMemberVerified,
  codeLinkError,
  readFinalPs,
  type Stack,
  type StackTag,
  hasAbstract,
  isProjectEvent,
  resolveTeamStatus,
  shouldKeepMemberVerified,
  type Errors,
  type TeamStatus,
  type ValidatedAbstract,
  type ValidatedFinal,
  type ValidatedTeam,
  validateMemberSelfUpdate,
} from "@/lib/teams/rules";

export type MemberDTO = {
  name: string;
  collegeEmail: string;
  personalEmail: string;
  phone: string;
  year: 1 | 2;
  codeforces?: string;
  github?: string;
  verified: boolean;
  verifiedAt?: string;
  declined: boolean;
};

export type AbstractDTO = { driveUrl: string; submittedAt: string; updatedAt: string };

export type FinalDTO = { pptUrl: string; repoUrl: string; liveUrl?: string; submittedAt: string; updatedAt: string };

export type TeamDTO = {
  teamId: string;
  event: EventId;
  name: string;
  psNumber?: number;
  stack?: Stack;
  mentor?: { name: string; phone: string };
  leaderEmail: string;
  status: TeamStatus;
  members: MemberDTO[];
  abstract?: AbstractDTO;
  final?: FinalDTO;
  createdAt: string;
  updatedAt: string;
};

const WAIT_MS = 8_000;
const STALE_MS = 60_000;
const MUST_SAVE_MS = 30_000;
const MAX_CONCURRENCY_RETRIES = 6;
const text = dashboardPage.errors;

type VersionedTeam = Team & { __v?: number };

const isDuplicate = (error: unknown) => (error as { code?: number } | null)?.code === 11000;

function versionFilter(teamIdValue: string, version: number | undefined): Record<string, unknown> {
  if (typeof version === "number" && version > 0) {
    return { teamId: teamIdValue, __v: version };
  }
  return { teamId: teamIdValue, $or: [{ __v: 0 }, { __v: { $exists: false } }] };
}

function leaderOf(team: { leaderEmail?: string | null; members: { collegeEmail: string }[] }): string {
  return (team.leaderEmail || team.members[0]?.collegeEmail || "").toLowerCase();
}

export function toTeamDTO(team: Team): TeamDTO {
  const members: MemberDTO[] = team.members.map((m) => ({
    name: m.name,
    collegeEmail: m.collegeEmail,
    personalEmail: m.personalEmail,
    phone: m.phone,
    year: m.year as 1 | 2,
    ...(m.codeforces ? { codeforces: m.codeforces } : {}),
    ...(m.github ? { github: m.github } : {}),
    verified: isMemberVerified(m, team.status),
    ...(m.verifiedAt ? { verifiedAt: new Date(m.verifiedAt).toISOString() } : {}),
    declined: m.declined ?? false,
  }));

  const status: TeamStatus = resolveTeamStatus(team);

  const times = (sent: { submittedAt: Date; updatedAt: Date }) => ({
    submittedAt: new Date(sent.submittedAt).toISOString(),
    updatedAt: new Date(sent.updatedAt).toISOString(),
  });
  const abstract: AbstractDTO | undefined = team.abstract && hasAbstract(team.event as EventId)
    ? { driveUrl: team.abstract.driveUrl, ...times(team.abstract) }
    : undefined;
  const final: FinalDTO | undefined = team.final
    ? {
        pptUrl: team.final.pptUrl,
        repoUrl: team.final.repoUrl,
        ...(team.final.liveUrl ? { liveUrl: team.final.liveUrl } : {}),
        ...times(team.final),
      }
    : undefined;

  return {
    teamId: team.teamId,
    event: team.event as EventId,
    name: team.name,
    ...(team.psNumber != null ? { psNumber: team.psNumber } : {}),
    ...(team.stack?.tags?.length ? { stack: { tags: team.stack.tags as StackTag[], ...(team.stack.tools ? { tools: team.stack.tools } : {}) } } : {}),
    leaderEmail: leaderOf(team),
    status,
    members,
    ...(abstract ? { abstract } : {}),
    ...(final ? { final } : {}),
    createdAt: new Date(team.createdAt).toISOString(),
    updatedAt: new Date(team.updatedAt ?? team.createdAt).toISOString(),
  };
}

/** Loads all teams that include `email`, newest first. Not those they declined: the details in them are only for the team. */
export async function getTeamsForUser(email: string): Promise<TeamDTO[]> {
  const normalized = email.trim().toLowerCase();
  const docs = await Team.find({ members: { $elemMatch: { collegeEmail: normalized, declined: { $ne: true } } } })
    .sort({ createdAt: -1 })
    .lean<Team[]>();
  const ids = [...new Set(docs.flatMap((team) => (team.mentorId ? [team.mentorId] : [])))];
  const mentors = ids.length ? await Mentor.find({ _id: { $in: ids } }).select("name phone").lean() : [];
  const byId = new Map(mentors.map((m) => [m._id, { name: m.name, phone: m.phone }]));
  return docs.map((team) => {
    const mentor = team.mentorId ? byId.get(team.mentorId) : undefined;
    return { ...toTeamDTO(team), ...(mentor ? { mentor } : {}) };
  });
}

async function isActiveInTeam(event: EventId, collegeEmail: string, excludeTeamId?: string): Promise<boolean> {
  const query: Record<string, unknown> = {
    event,
    members: { $elemMatch: { collegeEmail, declined: { $ne: true } } },
  };
  if (excludeTeamId) query.teamId = { $ne: excludeTeamId };
  return Boolean(await Team.exists(query));
}

async function holdPlace(
  id: string,
  request: string,
  inTeam: () => Promise<boolean>,
): Promise<boolean> {
  try {
    await Signup.create({ _id: id, request, heldAt: new Date() });
    return true;
  } catch (error) {
    if (!isDuplicate(error)) throw error;
  }
  const holder = await Signup.findById(id).lean();
  if (!holder || holder.heldAt.getTime() > Date.now() - STALE_MS || (await inTeam())) return false;
  const taken = await Signup.updateOne({ _id: id, request: holder.request }, { request, heldAt: new Date() });
  return taken.modifiedCount === 1;
}

async function conflictsFor(
  team: ValidatedTeam,
  excludeTeamId?: string,
): Promise<Errors | null> {
  const emails = team.members.map((m) => m.collegeEmail);
  const query: Record<string, unknown> = {
    event: team.event,
    $or: [
      { nameKey: team.nameKey },
      { members: { $elemMatch: { collegeEmail: { $in: emails }, declined: { $ne: true } } } },
    ],
  };
  if (excludeTeamId) query.teamId = { $ne: excludeTeamId };

  const existing = await Team.find(query).lean<Team[]>();
  if (!existing.length) return null;

  const eventName = findEvent(team.event)?.name ?? team.event;
  const errors: Errors = {};
  if (existing.some((doc) => doc.nameKey === team.nameKey)) {
    errors.name = fill(text.teamNameTaken, { event: eventName });
  }
  const taken = new Set(
    existing.flatMap((doc) =>
      doc.members.filter((m) => m.declined !== true).map((m) => m.collegeEmail),
    ),
  );
  team.members.forEach((member, i) => {
    if (!taken.has(member.collegeEmail)) return;
    errors[`members.${i}.collegeEmail`] = fill(text.memberTaken, {
      name: member.name.split(" ")[0],
      event: eventName,
    });
  });
  return Object.keys(errors).length > 0 ? errors : null;
}

/** Creates a team with the leader pre-verified and teammates pending verification. */
export async function createPortalTeam(
  input: ValidatedTeam,
  leaderEmail: string,
): Promise<{ team: TeamDTO } | { errors: Errors }> {
  await Team.init().catch((error) => console.error("Team indexes are missing", error?.code));

  const request = randomUUID();
  const start = Date.now();
  const elapsed = () => Date.now() - start;
  const giveUp = async (errors: Errors) => {
    await Signup.deleteMany({ request });
    return { errors };
  };

  const conflict = await conflictsFor(input);
  if (conflict) return { errors: conflict };

  const emails = input.members.map((m) => m.collegeEmail).sort();
  for (const email of emails) {
    while (!(await holdPlace(`${input.event}:${email}`, request, () => isActiveInTeam(input.event, email)))) {
      const existing = await conflictsFor(input);
      if (existing) return giveUp(existing);
      if (elapsed() > WAIT_MS) return giveUp({ form: text.busy });
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }

  const now = new Date();
  const members = input.members.map((member, i) => ({
    ...member,
    verified: i === 0,
    ...(i === 0 ? { verifiedAt: now } : {}),
    declined: false,
  }));
  const status = computeTeamStatus(members);

  while (elapsed() < MUST_SAVE_MS) {
    const id = teamId(input.event, await countUp(`team:${input.event}`));
    try {
      const created = await Team.create({
        ...input,
        teamId: id,
        leaderEmail: leaderEmail.toLowerCase(),
        status,
        members,
      });
      return { team: toTeamDTO(created.toObject()) };
    } catch (error) {
      if (!isDuplicate(error)) throw error;
      const existing = await conflictsFor(input);
      if (existing) return giveUp(existing);
    }
  }
  return giveUp({ form: text.busy });
}

/**
 * Updates a team owned by `leaderEmail`.
 * - Preserves verification only when a member was already verified (including legacy teams) AND none of their details changed.
 * - Uses optimistic concurrency (`__v`) with retries so simultaneous member verifies/declines are never silently lost.
 */
export async function updatePortalTeam(
  id: string,
  leaderEmail: string,
  input: ValidatedTeam,
): Promise<{ team: TeamDTO } | { errors: Errors }> {
  const request = randomUUID();
  const acquiredEmails = new Set<string>();
  const start = Date.now();
  const releaseAcquired = async () => {
    if (acquiredEmails.size > 0) {
      await Signup.deleteMany({ request });
      acquiredEmails.clear();
    }
  };

  for (let attempt = 0; attempt < MAX_CONCURRENCY_RETRIES; attempt++) {
    const existing = await Team.findOne({ teamId: id }).lean<VersionedTeam>();
    if (!existing) {
      await releaseAcquired();
      return { errors: { form: text.teamNotFound } };
    }
    if (leaderOf(existing) !== leaderEmail.toLowerCase()) {
      await releaseAcquired();
      return { errors: { form: text.notLeader } };
    }
    if (existing.event !== input.event) {
      await releaseAcquired();
      return { errors: { event: text.eventImmutable } };
    }

    const conflict = await conflictsFor(input, id);
    if (conflict) {
      await releaseAcquired();
      return { errors: conflict };
    }

    const prevByEmail = new Map(existing.members.map((m) => [m.collegeEmail.toLowerCase(), m]));
    const nextEmails = new Set(input.members.map((m) => m.collegeEmail));

    const prevHeldEmails = new Set(
      existing.members
        .filter((m) => m.declined !== true)
        .map((m) => m.collegeEmail.toLowerCase()),
    );

    const toAcquire = input.members
      .map((m) => m.collegeEmail)
      .filter((email) => !prevHeldEmails.has(email) && !acquiredEmails.has(email))
      .sort();
    const toRelease = [...prevHeldEmails].filter((email) => !nextEmails.has(email));

    for (const email of toAcquire) {
      while (!(await holdPlace(`${input.event}:${email}`, request, () => isActiveInTeam(input.event, email, id)))) {
        const clash = await conflictsFor(input, id);
        if (clash) {
          await releaseAcquired();
          return { errors: clash };
        }
        if (Date.now() - start > WAIT_MS) {
          await releaseAcquired();
          return { errors: { form: text.busy } };
        }
        await new Promise((resolve) => setTimeout(resolve, 150));
      }
      acquiredEmails.add(email);
    }

    const now = new Date();
    const updatedMembers = input.members.map((member, i) => {
      const prev = prevByEmail.get(member.collegeEmail);
      if (i === 0) {
        return {
          ...member,
          verified: true,
          verifiedAt: prev?.verifiedAt ?? now,
          declined: false,
        };
      }
      const keepVerified = shouldKeepMemberVerified(prev, member, input.event, existing.status);
      return {
        ...member,
        verified: keepVerified,
        ...(keepVerified && prev?.verifiedAt ? { verifiedAt: prev.verifiedAt } : {}),
        declined: false,
      };
    });

    const status = computeTeamStatus(updatedMembers);

    try {
      const updated = await Team.findOneAndUpdate(
        versionFilter(id, existing.__v),
        {
          $set: {
            name: input.name,
            nameKey: input.nameKey,
            status,
            members: updatedMembers,
            ...(input.stack ? { stack: input.stack } : {}),
          },
          $inc: { __v: 1 },
          ...(input.event !== "turing" ? { $unset: { psNumber: 1 } } : {}),
        },
        { returnDocument: "after" },
      ).lean<Team>();

      if (!updated) {
        // Another writer updated this team concurrently; retry from fresh state.
        continue;
      }

      if (toRelease.length > 0) {
        await Signup.deleteMany({
          _id: { $in: toRelease.map((email) => `${input.event}:${email}`) },
        });
      }
      return { team: toTeamDTO(updated) };
    } catch (error) {
      if (isDuplicate(error)) {
        await releaseAcquired();
        const clash = await conflictsFor(input, id);
        return { errors: clash ?? { name: fill(text.teamNameTaken, { event: findEvent(input.event)?.name ?? input.event }) } };
      }
      await releaseAcquired();
      throw error;
    }
  }

  await releaseAcquired();
  return { errors: { form: text.busy } };
}

/** Deletes a team owned by `leaderEmail` and releases all member Signup slots. */
export async function deletePortalTeam(
  id: string,
  leaderEmail: string,
): Promise<{ ok: true } | { errors: Errors }> {
  const existing = await Team.findOne({ teamId: id }).lean<Team>();
  if (!existing) return { errors: { form: text.teamNotFound } };
  if (leaderOf(existing) !== leaderEmail.toLowerCase()) return { errors: { form: text.notLeader } };

  const activeIds = existing.members
    .filter((m) => m.declined !== true)
    .map((m) => `${existing.event}:${m.collegeEmail}`);

  await Team.deleteOne({ teamId: id });
  if (activeIds.length > 0) {
    await Signup.deleteMany({ _id: { $in: activeIds } });
  }
  return { ok: true };
}

/**
 * Validates against the team's stored `team.event` (never trusting a client-supplied event ID),
 * marks the member as verified, and updates status using optimistic concurrency retries.
 */
export async function verifyPortalMember(
  id: string,
  memberEmail: string,
  rawInput: unknown,
): Promise<{ team: TeamDTO } | { errors: Errors }> {
  const normalized = memberEmail.toLowerCase();
  let acquiredSlot = false;
  const request = randomUUID();

  for (let attempt = 0; attempt < MAX_CONCURRENCY_RETRIES; attempt++) {
    const team = await Team.findOne({ teamId: id }).lean<VersionedTeam>();
    if (!team) {
      if (acquiredSlot) await Signup.deleteMany({ request });
      return { errors: { form: text.teamNotFound } };
    }

    const index = team.members.findIndex((m) => m.collegeEmail.toLowerCase() === normalized);
    if (index === -1) {
      if (acquiredSlot) await Signup.deleteMany({ request });
      return { errors: { form: text.notMember } };
    }

    const event = team.event as EventId;
    const checked = validateMemberSelfUpdate(rawInput, normalized, event);
    if ("errors" in checked) {
      if (acquiredSlot) await Signup.deleteMany({ request });
      return checked;
    }
    const { update } = checked;

    const errors: Errors = {};
    team.members.forEach((other, i) => {
      if (i === index) return;
      if (other.personalEmail.toLowerCase() === update.personalEmail) {
        errors.personalEmail = text.repeatedEmail;
      }
      if (other.phone === update.phone) {
        errors.phone = text.repeatedPhone;
      }
      if (
        event === "codestart" &&
        update.codeforces &&
        (other.codeforces ?? "").toLowerCase() === update.codeforces.toLowerCase()
      ) {
        errors.codeforces = text.repeatedHandle;
      }
      if (asksGithub(event) && update.github && (other.github ?? "").toLowerCase() === update.github.toLowerCase()) {
        errors.github = text.repeatedGithub;
      }
    });
    if (Object.keys(errors).length > 0) {
      if (acquiredSlot) await Signup.deleteMany({ request });
      return { errors };
    }

    // If this member had previously declined, re-acquire their Signup slot first.
    const wasDeclined = team.members[index].declined === true;
    if (wasDeclined && !acquiredSlot) {
      const acquired = await holdPlace(`${event}:${normalized}`, request, () =>
        isActiveInTeam(event, normalized, id),
      );
      if (!acquired) {
        const eventName = findEvent(event)?.name ?? event;
        return {
          errors: {
            form: fill(text.memberTaken, { name: team.members[index].name.split(" ")[0], event: eventName }),
          },
        };
      }
      acquiredSlot = true;
    }

    const now = new Date();
    const nextMembers = team.members.map((member, i) =>
      i === index
        ? {
            ...member,
            personalEmail: update.personalEmail,
            phone: update.phone,
            ...(event === "codestart" ? { codeforces: update.codeforces } : {}),
            ...(asksGithub(event) ? { github: update.github } : {}),
            verified: true,
            verifiedAt: now,
            declined: false,
          }
        : {
            ...member,
            verified: isMemberVerified(member, team.status),
            declined: member.declined ?? false,
          },
    );
    const status = computeTeamStatus(nextMembers);

    const updated = await Team.findOneAndUpdate(
      versionFilter(id, team.__v),
      { $set: { members: nextMembers, status }, $inc: { __v: 1 } },
      { returnDocument: "after" },
    ).lean<Team>();

    if (updated) return { team: toTeamDTO(updated) };
  }

  if (acquiredSlot) await Signup.deleteMany({ request });
  return { errors: { form: text.busy } };
}

/**
 * Declines a teammate invitation and releases their Signup slot so they can join another team.
 * Uses optimistic concurrency retries so concurrent edits/verifies are never silently lost.
 */
export async function declinePortalInvite(
  id: string,
  memberEmail: string,
): Promise<{ ok: true } | { errors: Errors }> {
  const normalized = memberEmail.toLowerCase();

  for (let attempt = 0; attempt < MAX_CONCURRENCY_RETRIES; attempt++) {
    const team = await Team.findOne({ teamId: id }).lean<VersionedTeam>();
    if (!team) return { errors: { form: text.teamNotFound } };

    const index = team.members.findIndex((m) => m.collegeEmail.toLowerCase() === normalized);
    if (index === -1) return { errors: { form: text.notMember } };
    if (leaderOf(team) === normalized) return { errors: { form: text.leaderCannotDecline } };

    const nextMembers = team.members.map((member, i) =>
      i === index
        ? { ...member, verified: false, declined: true }
        : {
            ...member,
            verified: isMemberVerified(member, team.status),
            declined: member.declined ?? false,
          },
    );

    const updated = await Team.findOneAndUpdate(
      versionFilter(id, team.__v),
      { $set: { members: nextMembers, status: "pending" }, $inc: { __v: 1 } },
      { returnDocument: "after" },
    ).lean<Team>();

    if (!updated) continue;

    await Signup.deleteOne({ _id: `${team.event}:${normalized}` });
    return { ok: true };
  }

  return { errors: { form: text.busy } };
}

/** Saves or updates the abstract of a confirmed DevJam team, or the final submission of a DevJam or Turing's Playground one (leader only). */
export async function saveTeamSubmission(
  id: string,
  leaderEmail: string,
  sent: { kind: "abstract"; data: ValidatedAbstract } | { kind: "final"; data: ValidatedFinal; input: unknown; psNumbers: number[] },
  schedule: Schedule,
): Promise<{ team: TeamDTO } | { errors: Errors }> {
  const team = await Team.findOne({ teamId: id }).lean<Team>();
  if (!team) return { errors: { form: text.teamNotFound } };
  if (leaderOf(team) !== leaderEmail.toLowerCase()) return { errors: { form: text.notLeader } };
  if (sent.kind === "abstract" && !hasAbstract(team.event as EventId)) return { errors: { form: text.noAbstract } };
  if (!isProjectEvent(team.event as EventId)) return { errors: { form: text.notProjectEvent } };

  if (resolveTeamStatus(team) !== "confirmed") return { errors: { form: text.teamNotConfirmed } };
  // The action could not know the event, so its dates, the code link's host and the problem statement are checked here.
  let psNumber: number | undefined;
  if (sent.kind === "abstract" && abstractPhase(currentTime(), schedule) !== "open") return { errors: { form: text.abstractClosed } };
  if (sent.kind === "final") {
    if (finalPhase(currentTime(), schedule, team.event as EventId) !== "open") return { errors: { form: text.finalClosed } };
    const wrongHost = codeLinkError(team.event as EventId, sent.data.repoUrl);
    if (wrongHost) return { errors: { repoUrl: wrongHost } };
    const ps = readFinalPs(sent.input, team.event as EventId, sent.psNumbers);
    if ("error" in ps) return { errors: { psNumber: ps.error } };
    psNumber = ps.psNumber;
  }

  const now = new Date();
  const updated = await Team.findOneAndUpdate(
    { teamId: id },
    {
      $set: {
        [sent.kind]: { ...sent.data, submittedAt: team[sent.kind]?.submittedAt ?? now, updatedAt: now },
        ...(psNumber ? { psNumber } : {}),
      },
      $inc: { __v: 1 },
    },
    { returnDocument: "after" },
  ).lean<Team>();

  if (!updated) return { errors: { form: text.teamNotFound } };
  return { team: toTeamDTO(updated) };
}
