import { createHash } from "node:crypto";
import { Counter, countUp } from "@/db/models/counter";

const WINDOW_MS = 10 * 60_000;

// A whole hostel can share one address, so an address gets plenty of tries.
// One leader at one address needs only a few.
const PER_ADDRESS = 300;
const PER_LEADER = 10;

/** Counts this try, and says whether it is one too many. Only hashes are stored, and they are deleted later. */
export async function tooManyTries(address: string, leaderEmail: string): Promise<boolean> {
  const slot = Math.floor(Date.now() / WINDOW_MS);
  const expiresAt = new Date((slot + 1) * WINDOW_MS);
  const count = (who: string) =>
    countUp(`tries:${slot}:${createHash("sha256").update(`${slot} ${who}`).digest("hex")}`, expiresAt);

  const [byLeader, byAddress] = await Promise.all([count(`${address} ${leaderEmail}`), count(address)]);
  if (byAddress === 1) await Counter.deleteMany({ expiresAt: { $lt: new Date() } });
  return byLeader > PER_LEADER || byAddress > PER_ADDRESS;
}
