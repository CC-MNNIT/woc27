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
| The sponsors | `sponsors.ts` |
| The FAQ, and how to contact an organiser | `faq.ts` |
| The registration form, its error messages and the WhatsApp group links | `registration.ts` |
| The student portal (`/dashboard`): Google login, team management, verification, abstract submission | `dashboard.ts` |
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

**These dates are set on `/organisers` under "Dates"**, no deploy needed. The page, the sealed book and the dashboard follow by themselves. In the texts they are words in braces. Keep them, and use them in a new text too:

| Word | What the page shows |
|---|---|
| `{opens}`, `{closes}` | When registration opens and closes: "14 January, 11 AM" |
| `{abstractCloses}` | When the abstract closes |
| `{devjamCloses}` | When DevJam's final submission closes |
| `{opensDay}`, `{closesDay}`, `{devjamClosesDay}` | Only the day: "14 January" |

They work in `castle.ts`, `letter.ts`, `faq.ts`, `timeline.ts`, in the dates and rules of `events.ts`, and in the two descriptions in `site.ts`. Until an organiser saves dates, `DEFAULT_SCHEDULE` in `lib/teams/dates.ts` counts.

Two things don't follow, so change them too:

- The link preview picture says "Register by 14 January": `app/opengraph-image.jpg` and `app/opengraph-image.alt.txt`. It is made from `art/preview/index.html`.
- `events.ts` says that a DevJam team has six days.

All other dates, such as the inauguration, the evaluations and the finals, are plain words in `events.ts`, `timeline.ts` and `faq.ts`. If one of them moves past another, change their order too.

The CodeStart contest is on 17 January. It is in `events.ts`, `timeline.ts` and `faq.ts`.
