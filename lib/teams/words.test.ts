import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { events } from "../../content/events.ts";
import { faqs } from "../../content/faq.ts";
import { leaderboardPage } from "../../content/leaderboard-page.ts";
import { timeline } from "../../content/timeline.ts";
import { DEFAULT_SCHEDULE, type Schedule } from "./dates.ts";
import { fillDates, rowsOn, timelineOn } from "./words.ts";

const at = (time: string) => Date.parse(`${time.includes("T") ? time : `${time}T00:00`}+05:30`);
const fill = (text: string, changes: Partial<Schedule> = {}) => fillDates(text, { ...DEFAULT_SCHEDULE, ...changes }).replaceAll("\u00a0", " ");

test("a moment is written the way the site writes it, in India time", () => {
  assert.equal(fill("From {opens} to {closes}."), "From 10 January, 9 AM to 14 January, 11 AM.");
  assert.equal(fill("{devjamAbstract}, {turingCloses}", { finalCloses: at("2027-01-18") }), "15 January, 11:59 PM, 18 January, 12 AM");
  assert.equal(fill("{opensDay} to {closesDay}", { closesAt: at("2027-01-16T17:30") }), "10 January to 16 January");
  assert.equal(fillDates("{closes}", DEFAULT_SCHEDULE), "14 January, 11\u00a0AM");
});

test("days are written as one day, two days or a stretch", () => {
  assert.equal(fill("{turingMid}; {devjamMid}; {devjamRound2Day}"), "18 January; 17 and 18 January; 22 to 25 January");
  assert.equal(fill("{devjamJudging}", { devjamJudgingFrom: at("2027-01-30"), devjamJudgingTo: at("2027-02-02") }), "30 January to 2 February");
  assert.equal(fill("{devjamMid}", { devjamMidFrom: at("2027-01-31"), devjamMidTo: at("2027-02-01") }), "31 January and 1 February");
});

test("a stretch with times names both of them", () => {
  assert.equal(fill("{devjamRound2}"), "22 January, 11 AM to 25 January, 11 PM");
});

test("what both events have covers the first to the last day of either", () => {
  assert.equal(fill("{midEvaluations}; {finals}"), "17 and 18 January; 25 to 27 January");
  assert.equal(fill("{midEvaluations}", { turingMidFrom: at("2027-01-20"), turingMidTo: at("2027-01-20") }), "17 to 20 January");
});

test("a time alone only stands behind a date of the same day", () => {
  assert.equal(fill("{devjamStarts} (Turing's {turingStartsTime})"), "14 January, 11 AM (Turing's 9 AM)");
  assert.equal(fill("{devjamStarts} (Turing's {turingStartsTime})", { turingStarts: at("2027-01-15T09:00") }), "14 January, 11 AM (Turing's 15 January, 9 AM)");
});

test("midnight means that the contest has no time yet", () => {
  const text = "On {contest}.{untilContestTime: The time will be announced.} Bring a handle.";
  assert.equal(fill(text), "On 17 January. The time will be announced. Bring a handle.");
  assert.equal(fill(text, { contest: at("2027-01-17T21:00") }), "On 17 January, 9 PM. Bring a handle.");
});

test("DevJam's length is counted", () => {
  assert.equal(fill("{devjamDays} days"), "6 days");
  assert.equal(fill("{devjamDays} days", { devjamFinalCloses: at("2027-01-22T09:00") }), "8 days");
});

test("other words in braces, and text without any, are left alone", () => {
  assert.equal(fill("The lantern stands at {date}. {opening}"), "The lantern stands at {date}. {opening}");
});

test("the map's stops get their moment and their words", () => {
  const stops = timelineOn(timeline, DEFAULT_SCHEDULE);
  assert.deepEqual(stops.map(({ title }) => title), timeline.map(({ title }) => title));
  assert.equal(stops[0].date, "2027-01-10T09:00");
  assert.equal(stops[4].date, "2027-01-17");
});

test("a stop that moves past another one changes its place on the road", () => {
  const titles = (changes: Partial<Schedule>) => timelineOn(timeline, { ...DEFAULT_SCHEDULE, ...changes }).map(({ title }) => title);
  assert.deepEqual(titles({ closesAt: at("2027-01-16T17:30") }).slice(1, 4), ["The Opening Feast", "Wands out: the build begins", "The admission book closes"]);
  assert.equal(titles({ contest: at("2027-01-19T21:00") })[6], "The CodeStart duel");
});

test("the rows of an event's dates stay in order, and a whole day comes after the hours in it", () => {
  const rows = (changes: Partial<Schedule> = {}) => rowsOn(events[0].details.schedule!, { ...DEFAULT_SCHEDULE, ...changes }).map(({ what }) => what);
  assert.deepEqual(rows(), events[0].details.schedule!.map(({ what }) => what));
  const late = rows({ abstractCloses: at("2027-01-19T12:00") });
  assert.ok(late.findIndex((what) => /abstract/.test(what)) > late.findIndex((what) => /Mid/.test(what)));
});

test("only DevJam's texts speak of an abstract", () => {
  const about = (id: string) => JSON.stringify(events.find((event) => event.id === id));
  assert.match(about("devjam"), /abstract/i);
  for (const id of ["turing", "codestart"]) assert.doesNotMatch(about(id), /abstract/i, id);
  assert.doesNotMatch(JSON.stringify([faqs, timeline]), /abstract/i);
  assert.equal(fill("{turingAbstract}"), "{turingAbstract}");
});

test("no text in content/ names a day itself, and every word in braces about a date is known", () => {
  const folder = new URL("../../content/", import.meta.url);
  for (const file of readdirSync(folder).filter((name) => name.endsWith(".ts"))) {
    const text = readFileSync(new URL(file, folder), "utf8").replace(/^\s*\/\/.*$/gm, "");
    assert.doesNotMatch(text, /\d(?: |\\u00a0)(January|February|Jan|Feb)\b/, file);
  }
  const all = JSON.stringify([events, faqs, timeline, leaderboardPage]);
  assert.doesNotMatch(fill(all), /[^\\]\{\w+\}/);
});

test("with the usual dates the texts read as before", () => {
  const text = fill(JSON.stringify([events, faqs]));
  for (const line of [
    "Development from 14 January, 11 AM, to 20 January, 11 AM. Mid evaluation on 17 and 18 January. Round 2 from 22 January, 11 AM. Final round on 26 and 27 January.",
    "Contest on Codeforces, 17 January. The time will be announced.",
    "Development from 14 January, 9 AM, to 24 January. Mid evaluation on 18 January. Final presentations on 25 and 26 January.",
    "On Codeforces, on 17 January. The time will be announced. Every member needs a Codeforces handle to register.",
    "Then comes Round 2, from 22 January, 11 AM, which is a mystery for now. The top teams present their work on 26 and 27 January.",
  ])
    assert.ok(text.includes(line), line);
});

test("the empty leaderboard names each event's own day", () => {
  const { devjam, codestart, turing } = leaderboardPage.waiting.when;
  assert.equal(fill(devjam), "The final round is on 26 and 27 January.");
  assert.equal(fill(codestart), "The contest is on 17 January.");
  assert.equal(fill(turing), "The final presentations are on 25 and 26 January.");
});

test("CodeStart's details give the time of the contest as soon as the organisers have saved it", () => {
  const { schedule = [] } = events.find(({ id }) => id === "codestart")!.details;
  const rows = (saved = {}) => rowsOn(schedule, { ...DEFAULT_SCHEDULE, ...saved });
  assert.deepEqual(rows(), [{ when: "17 January", what: "The contest, on Codeforces. The time will be announced" }]);
  assert.deepEqual(rows({ contest: at("2027-01-17T21:00") }), [{ when: "17 January, 9\u00a0PM", what: "The contest, on Codeforces" }]);
});

test("the day the problem statements come out is one of the organisers' dates", () => {
  assert.equal(fill("{problems}"), "16 January");
  assert.equal(fill("{problems}", { problems: at("2027-01-19") }), "19 January");
  const turing = events.find(({ id }) => id === "turing")!;
  assert.ok(turing.details.schedule!.some(({ when }) => when === "{problems}"));
  assert.match(faqs.find(({ subject, question }) => subject === "turing" && /problem statements/.test(question))!.answer, /\{problems\}/);
});

test("the map says which event an evaluation belongs to", () => {
  const stops = timelineOn(timeline, DEFAULT_SCHEDULE);
  const when = (title: RegExp) => stops.find((stop) => title.test(stop.title))!.when.replaceAll("\u00a0", " ");
  assert.equal(when(/mid evaluation/), "DevJam 17 and 18 January\nTuring's 18 January");
  assert.equal(when(/final presentations/), "Turing's 25 and 26 January\nDevJam 26 and 27 January");
});
