# Features

## 1. PS book (`/ps`)

**Until the PS are announced** (the date is set on `/organisers`), `content/problems.ts` is empty and a sleeping book lies on the desk instead. Addresses such as `/ps/3` lead to it. It breathes and snores. Pressed, it opens its eye, grumbles and falls asleep again. The first entry in `content/problems.ts` brings back everything below, and Turing's final submission then asks which PS the team has solved: a required choice from that list. It shows on `/organisers` and in the Excel file. The page is `components/ComingSoon.tsx`, painted by `art/book/asleep.js`.

A real 3D book on a desk in the library. It is only for reading.

### Opening it

1. From the library, the camera moves in until the book fills the screen, and the room goes dark and soft behind it. From the menu or a shared link, it opens directly.
2. **First time only:** the pages fly out, swirl once around the book and settle back in.
3. The contents page lists every PS by number and title.
   **Back**, or Escape, leaves the book: to the exact place people came from, or to the library if they opened the book directly.

### Reading a PS

| Time | What happens |
|---|---|
| 0 to 0.8 s | The page lifts out of the book and comes to the front |
| 0.8 to 1.2 s | The title inks in, and a small painting blooms beside it |
| 1.2 to 1.5 s | The full text appears at once |

- A click at any point skips to the text.
- **Next** and **Previous** swap the front page directly, without going back into the book.
- **Close**, Escape or a click outside slides the page back in.
- The PS number stays large in the corner, like **PS 03**, because teams need it for the final submission.
- The address changes to `/ps/3`, so the page can be shared and the back button works.

### What a page contains

1. Number and title
2. One or two story lines
3. The problem, in plain and exact words
4. Expected output, data, constraints and judging, where they apply

The story never mixes into the problem. The front page is HTML text over the 3D scene, so it is sharp and can be copied.

*Draft story, one thread across all PS:* the library's machine has stopped, and each PS repairs one part. Write it after the real PS arrive.

### Without 3D

On phones, without WebGL or with "reduce motion" on, show the same pages as flat paper with swipe and buttons. The PS text is in the page's HTML either way.

### Content

PS live in `content/problems.ts`: number, title, story lines, body, optional picture. The book builds itself from that list. Keep real PS out of the repo until the club agrees they can be public.

## 2. Registration form

At the bottom of the home page (`/#register`), as the castle's admission book.

### Steps

1. **Leader:** full name, college email, personal email, WhatsApp number, year
2. **Event:** only events open to that year can be picked. The others show why not
3. **Team name and teammates:** the same five details for each teammate, with "Add teammate" and "Remove". The form shows the allowed team size
4. **Event question:** CodeStart asks for each member's Codeforces handle. DevJam skips this step
5. **Check and sign:** everything on one page, with Edit links, then Submit

After submitting: a large **team ID**, such as `CS-014`, a note to take a screenshot, and the WhatsApp group link when we have one.

A link such as `/?event=devjam#register` opens the form with that event already selected. If the chosen year can't join it, say so and let them pick again.

### Rules, checked in the browser and again on the server

| Field | Rule |
|---|---|
| All fields | Required |
| College email | Must end with exactly `@mnnit.ac.in`. The usual form is `name.registrationnumber@mnnit.ac.in`, such as `name.20260000@mnnit.ac.in`, but only the ending is enforced. Stored in lower case |
| Personal email | A valid email, different from the college one |
| WhatsApp number | 10-digit Indian mobile number. Accept `+91`, spaces and a leading 0, and store one format |
| Year | 1st or 2nd. For DevJam, **every** member must be 1st year. For CodeStart, everyone in a team must be from the same year |
| Course | BTech, or MCA in the 1st year. CodeStart is for BTech only |
| Team size | DevJam 2 to 4, CodeStart 1 to 3, Turing's Playground 2 to 4, counting the leader |
| Team name | Unique within the event, ignoring capitals and extra spaces |
| Members | No repeats inside a team. Nobody can be in two teams for the same event |
| PS number, in Turing's final submission | Must exist in `content/problems.ts`. Not asked while that is empty |
| Codeforces handle | Letters, numbers, `_`, `-` and `.`, 3 to 24 characters |
| Dates | The server rejects entries before opening and after 14 January 2027, 11:00 AM, India time |

**Possible extra check, not decided:** the registration number seems to start with the joining year, so in January 2027 most 1st years would have `2026` and most 2nd years `2025`. If the club wants it, show organisers a warning when it doesn't match the chosen year. Don't block the student, because there can be exceptions.

### Behaviour

- Errors appear next to the field in plain words, such as "Riya is already in a CodeStart team."
- Keep what they typed in the browser tab, so opening the PS book and coming back loses nothing. Clear it after submitting.
- Pressing Submit twice must not create two teams.
- Registration is open until 14 January, 11 AM. After that, show that it has closed.
- Say above the Submit button what the details are used for: running WOC, and contacting the team.

### Storage

One `Team` document per entry in MongoDB, with the members inside it, following `db/models/README.md`:

`event`, `teamId`, `name`, `nameKey`, `psNumber?`, `members[]` (`name`, `collegeEmail`, `personalEmail`, `phone`, `year`, `codeforces?`; the first member is the leader), `createdAt`.

- The database itself must block repeats, because two people can submit at the same moment. Unique indexes on event + `nameKey` and on `teamId`, and one `signups` record per person per event, with the event and college email as its `_id`.
- A unique index on event + member college email does not work: Azure Cosmos DB ignores values inside arrays. **Test the form against Azure before launch**, because all of this has only run on local MongoDB.
- If an organiser deletes a team from the database, its members can register again a minute after they first submitted.
- After a new entry, refresh the cached team count that lights the castle windows.
- Limit repeated submissions from one visitor, but not too tightly: a whole hostel can share one address.

## 3. Organiser page (`/organisers`)

Lets 2 or 3 organisers see and download registrations. It is not in the menu, the footer or the sitemap.

- It shows only a password box until the right password is entered.
- Then: a tab for each event, the number of teams, a search box and the list.
- **Download Excel:** one sheet per event. **Download CSV:** one file per event. Both have one row per member, with the team ID, team name, event and whether they are the leader.
- A log out button. Otherwise it logs out by itself after a few hours.

Safety:

- The password is in the `ORGANISER_PASSWORD` setting in Azure and in `.env` locally. Add only the empty name to `.env.example`.
- The server checks the password. Nothing about students reaches the browser before that, and both downloads check it again.
- Block repeated wrong passwords for a while. Keep the count in the database, because there can be more than one server.
- Use a signed, HTTP-only cookie. Never cache this page. Tell search engines not to index it, using a page header rather than `robots.txt`, which would reveal the address.
- In the CSV, protect cells that start with `=`, `+`, `-` or `@`, so that a spreadsheet can't run them as formulas.
- Never print student details in server logs.

## 4. Leaderboard (`/leaderboard`)

The castle's great hall, with one tab per event.

| State | What it shows |
|---|---|
| **Waiting** (at launch) | The empty hall, "The hall is waiting", and the final evaluation date |
| **Published** | Banners drop for the top three. Below them, a plain table of rank, team and score, with a search box |

- Each event is published separately.
- Results live in `content/leaderboard.ts`: for each event, a state and a list of teams with rank and score. Equal ranks are allowed.
- Only team names and scores appear. No emails, phone numbers or years.
- The repo is public, so push the results only when they can be announced.
- The banners drop once. After that the page is still.

## Content files

All text lives in `content/`, one file per part of the site; `content/README.md` lists them. The two long lists, `content/problems.ts` and `content/leaderboard.ts`, are apart from the words on their pages, so the browser never gets a whole list or an unpublished result. This replaces the single `data/site.ts`: tell the team about it in the pull request.
