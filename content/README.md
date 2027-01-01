# The words on the website

Every heading, sentence, button, link, date and name on the site is in this folder. You can change them without touching the rest of the code.

## Which file?

| What you want to change | File |
|---|---|
| Site name, menu, social links, the text in Google and link previews, the "page not found" page | `site.ts` |
| The letter people see on their first visit | `letter.ts` |
| The first screen, with the big castle | `castle.ts` |
| The three events: description, team size, who can join, dates, and the details and rules on the back | `events.ts` |
| The map with the dates | `timeline.ts` |
| The speaker | `speaker.ts` |
| The team, and how to add a photo | `team.ts` |
| The sponsors: read `docs/07-sponsors.md` first | `sponsors.ts` |
| The FAQ with its subjects, and how to contact an organiser | `faq.ts` |
| The registration form, its error messages and the WhatsApp group links | `registration.ts` |
| The student portal (`/dashboard`): Google login, team management, verification, submissions | `dashboard.ts` |
| The problem statements | `problems.ts` |
| The words around the problem statements | `problems-page.ts` |
| The results | `leaderboard.ts` |
| The words on the leaderboard page | `leaderboard-page.ts` |
| The organisers' page and the names of the columns in its downloads | `organisers.ts` |

Leave `types.ts` alone. It only tells the code what each list looks like.

## How to edit

Change only the words between the quotes:

```ts
title: "Owl post",
```

- Keep the quotes, and the comma at the end of the line.
- Keep words in braces, such as `{name}` or `{event}`. The site fills them in.
- To use a `"` inside a text, write `\"`. An apostrophe (') needs nothing.
- `\u00a0` is a space that keeps two words on the same line, as in `5\u00a0PM`. Keep it.
- Text after `//` is a note for you. It doesn't show on the site. `// draft` means the club can still change that line.
- To add a person, a sponsor, a contact or results, follow the steps written above that list.
- Don't change the names on the left (`title:`), or an `id`.

This folder is public on GitHub. Never put a password, a student's details, an unreleased problem statement, what DevJam's Round 2 is, or an unannounced result here.

## Check it

1. Run `npm run dev`, open http://localhost:3000 and look at your change.
2. Run `npm run lint && npm run typecheck && npm run build`, then `npm test`. An error usually means a missing quote or comma, and it names the file and the line.
3. Open a pull request. Never push to `main`.

## If a date changes

**Every date is set on `/organisers` under "Dates"**, no deploy needed, and the whole site follows. In the texts here the dates are words in braces. Never write a day such as "17 January" into a text: a test fails if you do.

| Word | What the page shows |
|---|---|
| `{opens}`, `{closes}` | When registration opens and closes: "14 January, 11 AM" |
| `{inauguration}`, `{mentors}` | The inauguration, and the day teams get their mentors |
| `{devjamStarts}`, `{turingStarts}` | When development starts |
| `{devjamAbstract}` | When DevJam's abstract closes. Turing's Playground has none |
| `{problems}` | The day Turing's problem statements are announced |
| `{devjamMid}`, `{turingMid}` | The days of the mid evaluation: "17 and 18 January" |
| `{devjamCloses}` | When DevJam's development ends and its final submission closes |
| `{turingOpens}`, `{turingCloses}` | When Turing's final submission opens and closes. Its development ends on the first of these days |
| `{devjamJudging}` | The days of DevJam's Level 1 final evaluation |
| `{devjamRound2}`, `{devjamRound2Starts}` | DevJam's Round 2 from start to end, and only its start |
| `{devjamFinals}`, `{turingFinals}` | The final presentations |
| `{contest}` | The CodeStart contest. `{untilContestTime: The time will be announced.}` shows those words until its time is set |
| `{midEvaluations}`, `{finals}` | Both events together, from the first day to the last |
| `{devjamDays}` | How many days DevJam's teams have: "6" |

Add `Day` for the day alone, as in `{closesDay}`, or `Time` for the time alone, as in `{turingStartsTime}`.

They work in `castle.ts`, `letter.ts`, `faq.ts`, `timeline.ts` and `events.ts` (but not in an event's `description` or `marks`), in `waiting.when` in `leaderboard-page.ts`, and in the two descriptions in `site.ts`. The map and an event's dates put themselves in order. Until an organiser saves dates, `DEFAULT_SCHEDULE` in `lib/teams/dates.ts` counts.

One thing doesn't follow: the link preview picture says "Register by 14 January". It is `app/opengraph-image.jpg`, with `app/opengraph-image.alt.txt`, and is made from `art/preview/index.html`.
