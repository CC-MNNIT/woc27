import "server-only";
import type { EventId } from "@/content/types";
import { connectDB } from "@/db";
import { LoginAttempt } from "@/db/models/loginAttempt";
import { Mentor } from "@/db/models/mentor";
import { Team } from "@/db/models/team";
import { organiserSession } from "@/lib/organisers/access";
import type { AddToCount } from "@/lib/organisers/attempts";
import { indiaTime } from "@/lib/organisers/rows";
import { hasAbstract, isMemberVerified, resolveTeamStatus } from "@/lib/teams/rules";

// Student details. Never add "use cache" here.

export type Member = {
  name: string;
  collegeEmail: string;
  personalEmail: string;
  phone: string;
  year: number;
  codeforces?: string | null;
  github?: string | null;
  verified?: boolean;
  declined?: boolean;
};
export type ListedAbstract = { driveUrl: string; updatedAt: string };
export type ListedFinal = { pptUrl: string; repoUrl: string; liveUrl?: string; updatedAt: string };
export type ListedTeam = {
  teamId: string;
  name: string;
  status: "pending" | "confirmed";
  psNumber?: number | null;
  stack?: { tags: string[]; tools?: string };
  mentorId?: string;
  mentorByHand?: boolean;
  abstract?: ListedAbstract;
  final?: ListedFinal;
  registered: string;
  members: Member[];
};

/** Mentor id → name, for the download files. */
export async function mentorNames() {
  if (!(await organiserSession())) throw new Error("Not logged in as an organiser");
  await connectDB();
  const mentors = await Mentor.find().select("name").lean();
  return new Map(mentors.map((m) => [m._id, m.name]));
}

/** Reads the teams of one event, oldest first. Checks the login itself, so no caller can forget to. */
export async function readTeams(event: EventId) {
  if (!(await organiserSession())) throw new Error("Not logged in as an organiser");
  await connectDB();
  return Team.find({ event }).select("-_id -nameKey").sort({ createdAt: 1 }).lean<Team[]>();
}

/** Only what the list shows, as plain values that can be sent to the browser. */
export async function listTeams(event: EventId): Promise<ListedTeam[]> {
  return (await readTeams(event)).map((team) => ({
    teamId: team.teamId,
    name: team.name,
    status: resolveTeamStatus(team),
    psNumber: team.psNumber,
    ...(team.stack?.tags?.length ? { stack: { tags: team.stack.tags, ...(team.stack.tools ? { tools: team.stack.tools } : {}) } } : {}),
    ...(team.mentorId ? { mentorId: team.mentorId, mentorByHand: Boolean(team.mentorByHand) } : {}),
    ...(team.abstract && hasAbstract(event)
      ? { abstract: { driveUrl: team.abstract.driveUrl, updatedAt: indiaTime(new Date(team.abstract.updatedAt)).slice(0, 16) } }
      : {}),
    ...(team.final
      ? {
          final: {
            pptUrl: team.final.pptUrl,
            repoUrl: team.final.repoUrl,
            ...(team.final.liveUrl ? { liveUrl: team.final.liveUrl } : {}),
            updatedAt: indiaTime(new Date(team.final.updatedAt)).slice(0, 16),
          },
        }
      : {}),
    registered: indiaTime(team.createdAt).slice(0, 16),
    members: team.members.map(({ name, collegeEmail, personalEmail, phone, year, codeforces, github, verified, declined }) => ({
      name,
      collegeEmail,
      personalEmail,
      phone,
      year,
      codeforces,
      github,
      verified: isMemberVerified({ verified, declined }, team.status),
      declined: declined ?? false,
    })),
  }));
}

export const addToCount: AddToCount = async (_id, by, expires) => {
  await connectDB();
  const add = () =>
    LoginAttempt.findOneAndUpdate(
      { _id },
      { $inc: { count: by }, $setOnInsert: { expires: new Date(expires) } },
      { upsert: true, returnDocument: "after" },
    ).lean();
  // When the first two guesses arrive together, both try to create the record and one is told it exists. It then adds.
  const { count } = await add().catch((error) => {
    if (error?.code === 11000) return add();
    throw error;
  });
  if (count === 1 && by === 1) await LoginAttempt.deleteMany({ expires: { $lt: new Date() } });
  return count;
};
