import type { Team } from "@/db/models/team";
import type { EventId, EventInfo } from "@/content/types";
import { organisersPage } from "../../content/organisers.ts";
import { hasAbstract, isMemberVerified, resolveTeamStatus } from "../teams/rules.ts";

export type Row = (string | number)[];

const { columns, yes, no, declined } = organisersPage.sheet;
export type Column = keyof typeof columns;
/** The columns of an event's file, in order. Only one has an abstract. */
export const columnsOf = (event: EventId) => (Object.keys(columns) as Column[]).filter((column) => column !== "abstractUrl" || hasAbstract(event));
export const headingsOf = (event: EventId) => columnsOf(event).map((column) => columns[column]);
export const PHONE_COLUMN = Object.keys(columns).indexOf("phone");

// India has had one fixed offset, with no summer time, for as long as WOC has existed.
export function indiaTime(date: Date) {
  return new Date(date.getTime() + 5.5 * 60 * 60 * 1000).toISOString().slice(0, 19).replace("T", " ");
}

/** Takes out characters that Excel refuses, which would stop the whole file from opening, and cuts at its cell limit. */
function clean(text: string) {
  // oxlint-disable-next-line no-control-regex
  return text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, "").toWellFormed().slice(0, 32_000);
}

/** One row per member, in the same order as `headingsOf`. The first member is the leader. */
/** `mentors` maps a mentor id to their name. */
export function teamRows(teams: Team[], event: Pick<EventInfo, "id" | "name">, mentors = new Map<string, string>()): Row[] {
  const shown = columnsOf(event.id);
  return teams.flatMap((team) =>
    team.members.map((member, i) => {
      const teamStatus = resolveTeamStatus(team);
      const memberVerified = member.declined ? declined : isMemberVerified(member, team.status) ? yes : no;
      const row: Record<Column, string | number> = {
        teamId: team.teamId,
        team: team.name,
        event: event.name,
        status: teamStatus,
        leader: i === 0 ? yes : no,
        name: member.name,
        collegeEmail: member.collegeEmail,
        personalEmail: member.personalEmail,
        phone: member.phone,
        year: member.year,
        verified: memberVerified,
        codeforces: member.codeforces ?? "",
        github: member.github ? `https://github.com/${member.github}` : "",
        psNumber: team.psNumber ?? "",
        stack: [...(team.stack?.tags ?? []), team.stack?.tools].filter(Boolean).join(", "),
        mentor: (team.mentorId && mentors.get(team.mentorId)) || "",
        abstractUrl: team.abstract?.driveUrl ?? "",
        finalPptUrl: team.final?.pptUrl ?? "",
        finalRepoUrl: team.final?.repoUrl ?? "",
        finalLiveUrl: team.final?.liveUrl ?? "",
        registered: indiaTime(team.createdAt),
      };
      return shown.map((key) => {
        const value = row[key];
        return typeof value === "string" ? clean(value) : value;
      });
    }),
  );
}
