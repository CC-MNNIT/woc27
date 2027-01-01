import type { TimelineStop } from "../../content/types.ts";
import { momentOf } from "../map/road.ts";
import { isDay, type Schedule, type ScheduleKey, toIndiaInput } from "./dates.ts";

// The dates inside the words of content/. A text there says {closes}, and this writes "14 January, 11 AM".
// content/README.md lists the words. Add Day for the day alone, or Time for the time alone.

const DAY_MS = 24 * 60 * 60_000;

/** One date, or what lies between several: the first of them to the last. */
const WORDS: Record<string, ScheduleKey[]> = {
  opens: ["opensAt"],
  closes: ["closesAt"],
  inauguration: ["inauguration"],
  mentors: ["mentors"],
  devjamStarts: ["devjamStarts"],
  devjamAbstract: ["abstractCloses"],
  devjamMid: ["devjamMidFrom", "devjamMidTo"],
  devjamCloses: ["devjamFinalCloses"],
  devjamJudging: ["devjamJudgingFrom", "devjamJudgingTo"],
  devjamRound2: ["devjamRound2Starts", "devjamRound2Ends"],
  devjamRound2Starts: ["devjamRound2Starts"],
  devjamFinals: ["devjamFinalsFrom", "devjamFinalsTo"],
  turingStarts: ["turingStarts"],
  problems: ["problems"],
  turingMid: ["turingMidFrom", "turingMidTo"],
  turingOpens: ["finalOpens"],
  turingCloses: ["finalCloses"],
  turingFinals: ["turingFinalsFrom", "turingFinalsTo"],
  contest: ["contest"],
  midEvaluations: ["devjamMidFrom", "devjamMidTo", "turingMidFrom", "turingMidTo"],
  finals: ["devjamFinalsFrom", "devjamFinalsTo", "turingFinalsFrom", "turingFinalsTo"],
};
const WORD = /\{(\w+?)(Day|Time)?\}/g;
const UNTIL_TIME = /\{untilContestTime:([^}]*)\}/g;

const format = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", timeZone: "Asia/Kolkata" });
const input = toIndiaInput;
const dayOf = (moment: number) => input(moment).slice(0, 10);
const noTimeYet = ({ contest }: Schedule) => input(contest).endsWith("T00:00");

/** What a word stands for. `whole` means days without a time. Nothing if it isn't one of WORDS. */
function read(name: string, suffix: string | undefined, schedule: Schedule) {
  const keys = Object.hasOwn(WORDS, name) ? WORDS[name] : null;
  if (!keys) return null;
  const moments = keys.map((key) => schedule[key]);
  return { from: Math.min(...moments), to: Math.max(...moments), whole: suffix === "Day" || isDay(keys[0]) || (name === "contest" && noTimeYet(schedule)) };
}

/** "18 January", "17 and 18 January", "22 to 26 January", "30 January to 2 February" */
function days(from: number, to: number) {
  if (dayOf(from) === dayOf(to)) return format.format(from);
  const sameMonth = dayOf(from).slice(0, 7) === dayOf(to).slice(0, 7);
  const next = dayOf(from + DAY_MS) === dayOf(to);
  return `${sameMonth ? Number(dayOf(from).slice(8)) : format.format(from)} ${next ? "and" : "to"} ${format.format(to)}`;
}

function time(moment: number) {
  const [hours, minutes] = input(moment).slice(11).split(":");
  return `${Number(hours) % 12 || 12}${minutes === "00" ? "" : `:${minutes}`}\u00a0${Number(hours) < 12 ? "AM" : "PM"}`;
}

/** Puts the dates in. A {...Time} still says its day if that is another one than the date before it. */
export function fillDates(text: string, schedule: Schedule) {
  let before = "";
  return text
    .replace(UNTIL_TIME, (_, words) => (noTimeYet(schedule) ? words : ""))
    .replace(WORD, (word, name, suffix) => {
      if (name === "devjamDays") return String(Math.round((schedule.devjamFinalCloses - schedule.devjamStarts) / DAY_MS));
      const date = read(name, suffix, schedule);
      if (!date) return word;
      const sameDay = before === dayOf(date.from);
      before = dayOf(date.from);
      if (date.whole) return days(date.from, date.to);
      if (date.from !== date.to) return `${format.format(date.from)}, ${time(date.from)} to\u00a0${format.format(date.to).replace(" ", "\u00a0")}, ${time(date.to)}`;
      return suffix === "Time" && sameDay ? time(date.from) : `${format.format(date.from)}, ${time(date.from)}`;
    });
}

/** The first date in a text */
function firstDate(text: string, schedule: Schedule) {
  for (const [, name, suffix] of text.matchAll(WORD)) {
    const date = read(name, suffix, schedule);
    if (date) return date;
  }
  return null;
}

/** The stops of the map with their dates, in order. `date` is for the map: the day, and the time if it has one. */
export function timelineOn(stops: TimelineStop[], schedule: Schedule) {
  return stops
    .map((stop) => {
      const first = firstDate(stop.when, schedule);
      const date = first ? input(first.from).slice(0, first.whole ? 10 : undefined) : (stop.date ?? stop.when);
      return { ...stop, date, when: fillDates(stop.when, schedule) };
    })
    .sort((a, b) => momentOf(a.date) - momentOf(b.date));
}

/** The rows of an event's dates, in order. A whole day comes after the hours in it: the judging of 20 January follows the deadline of that morning. */
export function rowsOn(rows: { when: string; what: string }[], schedule: Schedule) {
  const dated = rows.map(({ when, what }) => ({ when: fillDates(when, schedule), what: fillDates(what, schedule), first: firstDate(when, schedule) }));
  const order = ({ first }: (typeof dated)[number]) => (first ? first.from + (first.whole ? DAY_MS - 1 : 0) : 0);
  if (dated.every(({ first }) => first)) dated.sort((a, b) => order(a) - order(b));
  return dated.map(({ when, what }) => ({ when, what }));
}
