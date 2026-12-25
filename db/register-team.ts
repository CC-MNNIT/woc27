import { randomUUID } from "node:crypto";
import { countUp } from "@/db/models/counter";
import { Signup } from "@/db/models/signup";
import { Team } from "@/db/models/team";
import { registerSection } from "@/content/registration";
import { findEvent } from "@/lib/registration/draft";
import { fill, sameEntry, teamId, type Entry, type Errors } from "@/lib/registration/rules";

export type Saved = { teamId: string } | { errors: Errors };

// Cosmos DB has no transactions across collections, so a team is saved in this order:
//   1. Hold a place in the event for each member. The database lets only one submission hold each place.
//   2. Take the next team number.
//   3. Save the team.
// If the server stops half-way, the held places have no team. After a minute the next submission can take
// them. The same happens when an organiser deletes a team, so its members can register again.

const WAIT_MS = 8_000; // how long to wait for another submission that holds the same person
const STALE_MS = 60_000; // after this, a held place without a team is free
const MUST_SAVE_MS = 30_000; // give up well before our own places could be taken over

/** Saves a checked entry. The same entry sent twice gives the same team ID, not a second team. */
export async function registerTeam(entry: Entry): Promise<Saved> {
  // Unique indexes must exist before the first team is saved, or Cosmos DB refuses to make them.
  await Team.init().catch((error) => console.error("Team indexes are missing", error?.code));

  const request = randomUUID();
  const start = Date.now();
  const elapsed = () => Date.now() - start;
  const giveUp = async (result: Saved) => {
    await Signup.deleteMany({ request });
    return result;
  };

  const found = await findExisting(entry);
  if (found) return found;

  // Always in the same order, so two submissions can't each wait for a place the other one holds.
  for (const email of entry.members.map((member) => member.collegeEmail).sort()) {
    while (!(await holdPlace(`${entry.event}:${email}`, request, () => isInTeam(entry, email)))) {
      const existing = await findExisting(entry);
      if (existing) return giveUp(existing);
      if (elapsed() > WAIT_MS) return giveUp(busy);
      await new Promise((resolve) => setTimeout(resolve, 150));
    }
  }

  // One try is enough, unless teams were added some other way and already use the next numbers.
  while (elapsed() < MUST_SAVE_MS) {
    const id = teamId(entry.event, await countUp(`team:${entry.event}`));
    try {
      // Any other error may come after the team was saved. The places stay held then, and sort themselves out.
      await Team.create({ ...entry, teamId: id });
      return { teamId: id };
    } catch (error) {
      if (!isDuplicate(error)) throw error;
      const existing = await findExisting(entry); // someone took the team name a moment ago
      if (existing) return giveUp(existing);
    }
  }
  return giveUp(busy);
}

const busy: Saved = { errors: { form: registerSection.errors.busy } };

const isDuplicate = (error: unknown) => (error as { code?: number } | null)?.code === 11000;

const isInTeam = (entry: Entry, collegeEmail: string) =>
  Team.exists({ event: entry.event, "members.collegeEmail": collegeEmail });

/** True if this submission now holds the place. */
async function holdPlace(id: string, request: string, inTeam: () => PromiseLike<unknown>): Promise<boolean> {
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

/** This same team if it is already saved, or what clashes with the teams that are. */
async function findExisting(entry: Entry): Promise<Saved | null> {
  const emails = entry.members.map((member) => member.collegeEmail);
  const teams = await Team.find({
    event: entry.event,
    $or: [{ nameKey: entry.nameKey }, { "members.collegeEmail": { $in: emails } }],
  }).lean();
  if (!teams.length) return null;

  const same = teams.find((team) => sameEntry(team as Entry, entry));
  if (same) return { teamId: same.teamId };

  const text = registerSection.errors;
  const event = findEvent(entry.event)!.name;
  const errors: Errors = {};
  if (teams.some((team) => team.nameKey === entry.nameKey)) errors.name = fill(text.teamNameTaken, { event });
  const taken = new Set(teams.flatMap((team) => team.members.map((member) => member.collegeEmail)));
  entry.members.forEach((member, i) => {
    if (!taken.has(member.collegeEmail)) return;
    errors[`members.${i}.collegeEmail`] = fill(text.memberTaken, { name: member.name.split(" ")[0], event });
  });
  return { errors };
}
