import type { EventId } from "../../content/types.ts";
import type { StackTag } from "../teams/rules.ts";

export type MentorForAssign = { id: string; events: EventId[]; stacks: StackTag[] };
export type TeamForAssign = { teamId: string; event: EventId; tags: StackTag[]; mentorId?: string };

/**
 * Gives a mentor to every team that has none, and leaves the rest alone (hand-picked ones included).
 * A team only goes to mentors who chose its event; a DevJam team prefers mentors who share a stack tag,
 * and falls back to any mentor of the event. Among those, the one with the fewest teams gets it, earlier
 * mentors first on a tie, so teams are dealt round robin.
 * Returns teamId → mentorId for the new assignments only.
 */
export function assignMentors(teams: TeamForAssign[], mentors: MentorForAssign[]): Map<string, string> {
  const load = new Map(mentors.map((m) => [m.id, 0]));
  for (const team of teams) if (team.mentorId && load.has(team.mentorId)) load.set(team.mentorId, load.get(team.mentorId)! + 1);

  const given = new Map<string, string>();
  for (const team of teams) {
    if (team.mentorId && load.has(team.mentorId)) continue;
    const forEvent = mentors.filter((m) => m.events.includes(team.event));
    const sharing = forEvent.filter((m) => m.stacks.some((tag) => team.tags.includes(tag)));
    const pool = sharing.length > 0 ? sharing : forEvent;
    if (pool.length === 0) continue;
    const pick = pool.reduce((best, m) => (load.get(m.id)! < load.get(best.id)! ? m : best));
    load.set(pick.id, load.get(pick.id)! + 1);
    given.set(team.teamId, pick.id);
  }
  return given;
}
