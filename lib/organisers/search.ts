import type { Member } from "@/db/queries/organisers";

type Searchable = { teamId: string; name: string; members: Member[] };

const plain = (text: string) => text.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();

/** Phone numbers are stored as 10 digits. People also type +91, a leading 0, spaces and dashes. */
function phoneDigits(query: string) {
  if (!/^[\d\s()+-]+$/.test(query)) return "";
  const digits = query.replace(/\D/g, "");
  return digits.length > 10 ? digits.replace(/^(0|91)+(?=\d{10}$)/, "") : digits;
}

/** Matches the team name, team ID, and any member's name, emails or phone. */
export function matches(team: Searchable, query: string) {
  const text = plain(query);
  if (!text) return true;
  const fields = [team.teamId, team.name, ...team.members.flatMap((m) => [m.name, m.collegeEmail, m.personalEmail])];
  if (fields.some((field) => plain(field).includes(text))) return true;
  const digits = phoneDigits(text);
  return digits !== "" && team.members.some((member) => member.phone.includes(digits));
}
