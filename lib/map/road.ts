// When each stop of the timeline happens, and how far along the road "today" is. All times are India time.

/** "2027-01-07" is the moment that day starts in India. "2027-01-12T19:00" is 7 PM there. */
export function momentOf(date: string) {
  const written = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2})?$/.exec(date);
  const moment = Date.parse(`${date}${written?.[1] ? "" : "T00:00"}:00+05:30`);
  if (!written || Number.isNaN(moment)) throw new Error(`"${date}" in the timeline is not a date like 2027-01-07 or 2027-01-12T19:00.`);
  return moment;
}

/** How many stops have been reached. A stop without a time counts from the start of its day. */
export const reachedAt = (now: number, moments: number[]) => moments.filter((moment) => moment <= now).length;

/**
 * How many footprints there are at a moment. `steps` says how many it takes to reach each stop.
 * They wait at the first stop until it opens, walk evenly between stops, and stay at the last one.
 */
export function stepsAt(now: number, moments: number[], steps: number[]) {
  const reached = reachedAt(now, moments);
  if (reached === 0) return steps[0];
  if (reached === moments.length) return steps[reached - 1];
  const [from, to] = [moments[reached - 1], moments[reached]];
  return Math.round(steps[reached - 1] + (steps[reached] - steps[reached - 1]) * ((now - from) / (to - from)));
}

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });

/** The date in India, written like the rest of the site: "13 January". */
export const dayInIndia = (now: number) => day.format(now);

/** The road has ten spots. These are the best ones for 6 to 10 stops, always from the gate to the castle. */
const CHOICES: Record<number, number[]> = {
  6: [0, 1, 3, 5, 7, 9],
  7: [0, 2, 3, 4, 6, 8, 9],
  8: [0, 1, 2, 3, 4, 6, 8, 9],
  9: [0, 1, 2, 3, 4, 5, 6, 8, 9],
  10: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
};

export function spotsFor(stops: number): number[] {
  if (stops > 10) throw new Error(`The map has room for 10 stops, but the timeline has ${stops}.`);
  return CHOICES[stops] ?? Array.from({ length: stops }, (_, i) => Math.round((i * 9) / Math.max(1, stops - 1)));
}
