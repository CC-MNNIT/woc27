// The letters someone has read stay open in the rack for this visit, also after a reload.

const READ = "woc-letters-read";
const listeners = new Set<() => void>();
let now: string | null = null; // private windows may refuse to store it

/** The questions as JSON, which stays the same string until something changes. */
export function readLetters(): string {
  try {
    now ??= sessionStorage.getItem(READ);
  } catch {}
  return now ?? "[]";
}

export function onRead(change: () => void) {
  listeners.add(change);
  return () => void listeners.delete(change);
}

export function remember(...questions: string[]) {
  now = JSON.stringify([...new Set([...JSON.parse(readLetters()), ...questions])]);
  try {
    sessionStorage.setItem(READ, now);
  } catch {}
  for (const change of listeners) change();
}
