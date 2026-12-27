import type { TimelineStop } from "../../content/types.ts";
import { momentOf } from "../map/road.ts";
import { type Schedule, toIndiaInput } from "./dates.ts";

// The portal's dates inside the words of content/. A text there says {closes}, and this writes "14 January, 11 AM".

const NAMES = { opens: "opensAt", closes: "closesAt", abstractCloses: "abstractCloses", devjamCloses: "devjamFinalCloses" } as const;
const WORD = /\{(opens|closes|abstractCloses|devjamCloses)(Day)?\}/g;

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });

function write(moment: number, onlyDay: boolean) {
  const date = day.format(moment);
  if (onlyDay) return date;
  const [hours, minutes] = toIndiaInput(moment).slice(11).split(":");
  return `${date}, ${Number(hours) % 12 || 12}${minutes === "00" ? "" : `:${minutes}`}\u00a0${Number(hours) < 12 ? "AM" : "PM"}`;
}

/** Puts the dates in: {closes} becomes "14 January, 11 AM", and {closesDay} "14 January". */
export const fillDates = (text: string, schedule: Schedule) => text.replace(WORD, (_, name: keyof typeof NAMES, onlyDay) => write(schedule[NAMES[name]], Boolean(onlyDay)));

/** The stops of the map with these dates, in order. In content/timeline.ts the `date` of a stop can be a word like {closes} too. */
export function timelineOn(stops: TimelineStop[], schedule: Schedule): TimelineStop[] {
  return stops
    .map((stop) => ({
      ...stop,
      date: stop.date.replace(WORD, (_, name: keyof typeof NAMES) => toIndiaInput(schedule[NAMES[name]])),
      when: fillDates(stop.when, schedule),
    }))
    .sort((a, b) => momentOf(a.date) - momentOf(b.date));
}
