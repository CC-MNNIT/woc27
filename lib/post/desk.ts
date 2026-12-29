// Which letters of the owl post lie open. With a writing desk (a wide window) it is one at a time, and the first question of a
// subject lies there until someone presses another. On a phone each answer opens under its question, and stays until it is pressed again.

/** As many questions of one subject as the painted rack has shelves for. The letter to the organisers has a shelf of its own. */
export const SHELVES = 5;

type Room = { desk: boolean; first: string };

/** What lies open. `opened` is what was opened in this subject, in that order, or undefined if nothing has been pressed yet. */
export function lying(opened: string[] | undefined, { desk, first }: Room): string[] {
  if (!desk) return opened ?? [];
  return opened?.length ? opened.slice(-1) : [first];
}

/** What lies open after `letter` was pressed. */
export function press(opened: string[] | undefined, letter: string, room: Room): string[] {
  if (room.desk) return [letter];
  const now = lying(opened, room);
  return now.includes(letter) ? now.filter((other) => other !== letter) : [...now, letter];
}

/** The subject that a key goes to, or null if the key means nothing here. */
export function nextTab(key: string, at: number, count: number): number | null {
  if (key === "ArrowRight") return (at + 1) % count;
  if (key === "ArrowLeft") return (at - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}
