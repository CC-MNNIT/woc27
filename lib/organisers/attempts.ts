import { isIPv4, isIPv6 } from "node:net";

export const WINDOW_MS = 15 * 60 * 1000;
export const LIMITS = {
  /** One address. Not lower, because a whole hostel can share one. */
  address: 10,
  /** Everyone together, so using many addresses doesn't help. */
  everyone: 100,
  /** A browser that has logged in before. Strangers can't use up this one. */
  browser: 10,
};

export type Scope = { name: keyof typeof LIMITS; id: string };
/** Adds to a count and returns the new total, in one step that no other request can come between. */
export type AddToCount = (id: string, by: number, expires: number) => Promise<number>;
export type Guess = { allowed: true; giveBack: () => Promise<void> } | { allowed: false; minutes: number };

/**
 * Call before looking at the password. The guess is counted first, so guesses arriving together can't all
 * slip in under the limit. Time is cut into fixed windows, so a block ends on time even if someone keeps guessing.
 */
export async function takeGuess(add: AddToCount, scopes: Scope[], now: number): Promise<Guess> {
  const window = Math.floor(now / WINDOW_MS);
  const expires = (window + 1) * WINDOW_MS;
  const taken: string[] = [];
  for (const { name, id } of scopes) {
    const key = `${window}:${name}:${id}`;
    // Stops at the first full count, so one blocked address can't also fill the count for everyone.
    if ((await add(key, 1, expires)) > LIMITS[name]) {
      return { allowed: false, minutes: Math.ceil((expires - now) / 60_000) };
    }
    taken.push(key);
  }
  return {
    allowed: true,
    // For right passwords: only wrong ones should count.
    giveBack: async () => void (await Promise.all(taken.map((key) => add(key, -1, expires)))),
  };
}

/**
 * The address to count against. Azure adds the real one at the end of `x-forwarded-for`;
 * anything before it was sent by the visitor and can be made up.
 */
export function visitorAddress(forwardedFor: string | null) {
  const last = forwardedFor?.split(",").at(-1)?.trim() ?? "";
  const address = last.replace(/^::ffff:(?=\d+\.)/i, "").replace(/^(\d+\.\d+\.\d+\.\d+):\d+$/, "$1");
  if (isIPv4(address)) return address;
  if (!isIPv6(address)) return "unknown";
  // One home gets a whole block of IPv6 addresses, so count the block (/56).
  const [head, tail = ""] = address.split("::");
  const groups = head.split(":").filter(Boolean);
  const missing = 8 - groups.length - tail.split(":").filter(Boolean).length;
  const all = [...groups, ...Array(address.includes("::") ? missing : 0).fill("0"), ...tail.split(":").filter(Boolean)];
  const [a, b, c, d] = all.map((group) => parseInt(group, 16));
  return [a, b, c, d & 0xff00].map((group) => group.toString(16)).join(":");
}
