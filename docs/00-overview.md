# WOC 10.0 website: overview

This folder is the plan for the redesign on the `aryan` branch. Read it before building. If something is not decided here, ask; don't invent it. When a decision changes, change it here first.

| File | What it covers |
|---|---|
| `00-overview.md` | The idea, page flow, dates, events, decisions, open questions |
| `01-design.md` | How everything looks, moves and sounds |
| `02-sections.md` | The home page, section by section |
| `03-features.md` | PS book, registration form, organiser page, leaderboard |
| `04-quality.md` | Frame rate, sharpness, loading speed, and how we check them |
| `05-tasks.md` | Build order, with checkboxes |
| `06-journey.md` | What happens in each part as you scroll |
| `07-sponsors.md` | The sponsors' shop: how to add a sponsor, who stands where, and how it grows |

**This repo is public.** Never put the organiser password, student details or unreleased problem statements in it, on any branch.

## What we are making

The website for Weekend of Code 10.0 (WOC 2027), run by the Computer Coding Club, MNNIT Allahabad. It replaces the design currently on `main`. The database setup, deployment and content rules in the repo stay.

A student should be able to do four things easily:

1. Understand the three events and see which ones they can join.
2. Register a team.
3. Read the problem statements (PS) for Turing's Playground.
4. See the results at the end.

## The idea

**One night at a castle.** A sealed letter opens, ink spills across it, and a watercolour castle paints itself. The page starts at dusk, and the sky slowly changes to sunrise by the bottom, where the registration form is. Every section is a real place in or around the castle.

The feeling is a school of magic, but the castle, names and art are our own. See "Names and rights" in `01-design.md`.

**Tagline:** "Some spells compile."

## Pages

| Address | What it is |
|---|---|
| `/` | Home: letter, castle, rooms, map, speaker, team, sponsors, FAQ, registration form |
| `/ps` | The PS book for Turing's Playground. Asleep until they are announced |
| `/ps/3` | The same book, opened at PS 3, so a team can share the link |
| `/leaderboard` | Results |
| `/dashboard` | Student portal (Google Sign-In): create/edit team, verify membership, send the abstract (DevJam) and the final submission |
| `/organisers` | Registrations, mentors, dates and admins. Opened with the organiser password or by an admin signing in with Google. Not linked from anywhere |

**Menu:** Events, Timeline, Speaker, Team, Sponsors, FAQ, Leaderboard, My Team, and Register. Sound is toggled by a floating gramophone in the bottom corner. The problem statements are opened from the rooms and the form.

## Home page order

1. Letter
2. Castle (event name, dates, Register)
3. Three rooms (the events)
4. Map (timeline)
5. Speaker
6. Team
7. Sponsors
8. FAQ
9. Sunrise: registration form, then footer

## Events

| Event | Who can join | Team size | Extra question in the form | Room |
|---|---|---|---|---|
| **DevJam** | 1st year only (BTech and MCA) | 2 to 4 | GitHub profile for each member | Workshop |
| **CodeStart** | 1st and 2nd year BTech students, one year per team | 1 to 3 | Codeforces handle for each member | Duelling hall |
| **Turing's Playground** | 1st and 2nd year | 2 to 4 | GitHub profile for each member | Library |

- CodeStart is a contest on Codeforces.
- Only Turing's Playground has problem statements.
- A student can join more than one event, but only one team per event.
- Entry is free. MNNIT students only, checked by college email (`name.20260000@mnnit.ac.in`).

## Dates (January 2027)

| Date | What happens |
|---|---|
| Sun 10, 9:00 AM | Registration opens |
| Thu 14, 9:00 AM | Development period starts (Turing's Playground) |
| Thu 14, 11:00 AM | Registration closes for all three events. Inauguration, on campus. DevJam's development period starts |
| Sun 17 | CodeStart contest, time to be decided. Mentors announced |
| Sun 17 and Mon 18 | DevJam mid evaluation, online |
| Mon 18 | Turing's Playground mid evaluation |
| Wed 20, 11:00 AM | DevJam's development period ends, and projects are submitted |
| Wed 20 and Thu 21 | DevJam Level 1 final evaluation |
| Fri 22 to Tue 26 | DevJam Round 2, with a briefing |
| Sun 24 | Turing's Playground development period ends |
| Mon 25 and Tue 26 | Turing's Playground final presentations, on campus |
| Tue 26 and Wed 27 | DevJam presentation round for the top teams |

Aryan gave the registration times, the DevJam plan and the CodeStart date on 27 December. The dates of Turing's Playground are unchanged until its plan is ready. That calendar shows 2026 weekdays; the weekdays above are correct for 2027.

**Everything launches together. Registration opens on 10 January, 9 AM; until then the book stays sealed.** The leaderboard launches in its "waiting" state.

## Decisions

| Decision | Why |
|---|---|
| Redesign on the `aryan` branch, merge later by pull request | `main` deploys to production on every push |
| Watercolour layers for the castle and rooms; real 3D only for the PS book | Lighter on phones, and the book feels more special |
| Rooms are for looking and reading, with no mini-games | People come to learn about the event and register |
| No "which event suits you" quiz | We want people to explore the rooms |
| The PS book is read-only, with no "choose this PS" button | The team leader chooses it in the final submission |
| PS text appears at once; only the title gets an ink effect | Watching long text being written gets annoying |
| The PS are announced on 16 January, after registration has closed. Until `content/problems.ts` has its first one, `/ps` is a sleeping book that says "Coming soon", and teams register without one. The team leader must choose the team's PS in Turing's final submission, from the list in that file. So the list has to be there before that opens | Aryan, 1 January 2027. Nothing of a PS may be in this public repo before that day |
| The rooms say that all dates are tentative. On the map, a stop that DevJam and Turing's Playground share names both, each with its own days | Asked for by Aryan, 1 January 2027 |
| In CodeStart a wrong submission costs 20 minutes | Aryan, 1 January 2027. It was 15 |
| Registrations are stored in the repo's MongoDB | It is already set up |
| Organisers download registrations as Excel or CSV from a password-protected page | Nothing about it shows on the site |
| Organiser login lasts 4 hours, and changing the password logs everyone out | The cookie is signed with a key made from the password, so there is no second secret |
| 10 wrong passwords per address and 100 in all, every 15 minutes | Blocks end on the quarter hour, even under attack. A browser that has logged in before has its own count, so strangers can't lock it out |
| In the CSV, phone numbers have a space (98765 43210) | Without it, Excel turns them into numbers like 9.88E+09. The Excel file has plain digits |
| Leaderboard is a content file | It is only filled in at the end, so it needs no admin panel |
| No confirmation email for now; show a team ID instead | No email service is set up |
| Teams can't edit after submitting; they contact an organiser | Much simpler to build |
| One fixed sharpness and a steady 60 fps, with one safety step | See `04-quality.md` |
| The mouse cursor is a small broomstick, on laptops only | Asked for by Aryan. It is a plain CSS cursor, so it can't lag or cost frames |
| The scroll bar is a small wand with a trail of sparks, on laptops only | Asked for by Aryan, in place of the white bar. It lies over the page, moves by CSS alone and can be dragged |
| The letter also shows the event name and the registration dates | A first visitor sees the facts at once, before breaking the seal |
| With "reduce motion" on, the letter is skipped too | The finished castle shows straight away |
| Nobody can be in two teams for one event: kept by a separate `signups` collection, one record per person per event | Azure Cosmos DB ignores values inside arrays in unique indexes ([Microsoft's page](https://learn.microsoft.com/azure/cosmos-db/mongodb/indexing)) |
| Team IDs start with `DJ`, `CS` or `TP`. Numbers go up but can skip | A number is lost when several teams ask for the same name at the same moment |
| Inside a team, the emails, WhatsApp numbers, Codeforces handles and GitHub usernames must all be different | The rule "no repeats inside a team", field by field |
| Submitting: 10 tries in 10 minutes for one leader, 300 for one internet address | Stops spam, but lets a whole hostel share an address |
| On a laptop, scrolling flies in through the workshop's window, climbs to the hall and the library, and flies out once through the tower window. Scrolling up plays it backwards | It matches the painting: the library is in the highest tower. The arrows, the menu and links such as `/#devjam` land in the open room. Phones, reduced motion and browsers without scroll animations get the rooms one below the other |
| A room's parchment moves as the nearest layer: it leaves first and arrives last | It gives the climb depth |
| The castle shrinks into the map's title picture, a small ink drawing. The last stop stays the big castle in colour | The two castles can't be mixed up |
| The map draws itself while scrolling. The Timeline link, searching the page and printing show it finished, and once finished it stays so until the page is reloaded | The dates are never hidden from someone looking for them |
| The country, the road and the castle on the map are inked in one canvas. A small picture says when each spot is drawn | As about 60 separate pieces they were heavy, and hills and houses showed up cut in half, which looked like lag |
| The sponsors stand on the shelves of one big old shop, seen through its window from the snowy street. Each has a logo, two lines and, if they have a role, a tag. What they give decides the shelf. All of it is in `07-sponsors.md` | Asked for by Aryan, 30 December 2026: up to 15 sponsors at one glance, ranked, without walking past them one by one. It takes the place of the houses with signs and of the board. A newspaper, a wand shop to click through and a Christmas tree were turned down |
| The glass case on the top shelf stays empty until there is a main sponsor. The four so far are equal | Decided by Aryan, 30 December 2026 |
| A letter on the bottom shelf invites the next sponsor | Asked for by Aryan, 30 December 2026 |
| A wooden shutter closes the shop's window and rolls up as you scroll. Logos, words and tags don't move | Asked for by Aryan, 30 December 2026, instead of frost that melted and names that came one by one: everyone can be read at once |
| SSOJet's logo is the black one from their press page | Asked for by Aryan, 29 December 2026. Their rules: black on light, never recoloured or stretched |
| The logo in the menu is off-white (`public/woc-logo-white.png`), as the club supplied it. The gold one stays only for the wax seal's painting in `art/` | Chosen by Aryan, 29 December 2026: gold has been used every year. Yellow stays for what can be clicked |
| The FAQ is the inside of the owl tower at night, not a pile of letters on plain blue. Its roof stands below the sponsors' street, and its sill opens onto the sunrise. The questions are sorted by subject, one subject at a time, and the answer lies open on a writing desk; on phones it opens under its question | Asked for by Aryan, 29 December 2026: the letters all looked the same, and the page broke off into flat blue there |
| The owl tower is alive. An owl brings the first letter of a visit, and it can be read within 0.8 seconds. Every later letter is open after 0.2 seconds, without an owl. On phones the letter opens at once and one feather falls | Asked for by Aryan, 29 December 2026: the place was fully static. An owl with every letter was too much, so it comes only once. The owls that fly while you scroll stay, bigger and more of them |
| In the owl tower one owl moves at a time, at irregular moments: it blinks, turns its head, ruffles its feathers or hops out of its hole. Nothing moves while the section is out of sight | Owls that all move together look like a machine, and it saves battery |
| The owl tower is dark at first, with only eyes in it. Scrolling lights the lantern, and its light spreads over the wall. Links to the FAQ arrive in the lit room | Same idea as the sponsors' street. Nobody has to read in the dark |
| The candle in the owl tower can be put out, and then owls look at you from everywhere. The big owl hoots when it is pressed. Nothing on the page tells you, but both are real buttons with names | A small find for those who try. Screen readers and the keyboard find them too |
| On a laptop, one letter always lies on the desk, and pressing its question again leaves it there. On phones all letters start shut, and several can stay open | A desk without a letter looks unfinished. On a phone, shutting one letter would move the one being read |
| Each subject of the FAQ has 1 to 5 questions, and "Didn't find your answer?" comes after every subject | The painted rack has five shelves and one for that letter, and all of it must fit in one laptop window. A test checks it |
| On narrow windows the gramophone steps aside while questions or answers are in its corner | It would cover the words, which need the whole width there |
| `contacts` in `content/faq.ts` is a list, shown in the FAQ letter "Didn't find your answer?". Empty means "coming soon" | A group and a person can both be added |
| The 3D PS book shows with a mouse, a window wider than 68rem, WebGL and no reduced motion. Everyone else gets the flat book | Phones stay light, and nobody is locked out |
| The words in the 3D book are always the page's own HTML, lying exactly on the 3D paper. Next and Previous turn the HTML page | The text stays sharp and can be copied, and the browser's back button and links work |
| In the PS book, Previous, Next and Close add nothing to the browser's history: from any problem one step back is the contents, and one more is the place people came from. The home page comes back exactly where it was left, whatever `#section` is in the address | Asked for by Aryan, 27 December 2026. Leaving took one press for every page turned, and sometimes ended in another section |
| The book is downloaded as soon as someone is in the library, and the moves in and out are short. The library stays in sight until the 3D book is ready, and one turns into the other, also on the way back. The link in the parchment moves in on the book too. On phones the flat book opens and closes at once | Asked for by Aryan, 27 December 2026. Opening it took 2 seconds, and 6 the first time, and the screen was dark for a moment |
| The loose pages swirl once per browser, on the contents page only. The flame stops while a PS is read | Reading stays calm, and a laptop can rest |
| On phones, with "reduce motion", and in browsers without scroll-driven animations, the rooms simply follow each other down the page | A phone's room is taller than its screen, so it can't be held still. Nothing depends on JavaScript |
| PS numbers are set in Alegreya Sans, and only the exact address works (`/ps/3`, not `/ps/03`) | In Fell the 0 looks like the letter o. A wrong address shows a page that links to the contents |
| Sounds are made in code while the page is open, with no sound files | Nothing to download, and nothing to license |
| The owl calls once per visit, at the first FAQ letter opened. After that a letter only makes the sound of wax or paper | The same call every time gets annoying |
| On the leaderboard, teams that tie share one banner: up to three names, then "and 2 more". Long names are cut on banners and shown in full in the table | The banners stay readable |
| An event whose results aren't published sends no team names to the browser | Nobody can read them early in the page's code |
| On the map, a lantern marks today. Before the inaugural ceremony it waits at the gate, and at the end it is at the castle | Footprints move a little every day, so the map is never empty and never wrong |
| The lamplighter stands beside that lantern, where the footprints end | Agreed with Aryan, 27 December 2026 |
| Each stop on the map takes its picture by order, and the castle is always last. The road has room for 10 stops | Changing the dates in `content/timeline.ts` needs no new art. More than 10 stops the build with a clear message |
| Screens under 1200 px get the tall map | The wide map's text would be too small to read |
| The team hangs on one crowded wall behind a stair. On a laptop the whole team is lit and in the window at once, then the view glides to a door that opens to the street, with the same scrolling for any team size. Phones get two frames in a row | Agreed with Aryan, 27 December 2026. Walking down past one portrait at a time took too long, and longer with every person |
| The lamplighter of the sponsors' street comes down the team's stair with his flame, lights the wall and waits by the door. The scene glides after the page, and takes about 2 screens of scrolling in place of 1.5 | Agreed with Aryan on 27 December 2026: the wall felt laggy, because one notch of a mouse wheel opened the whole door. Both scenes now belong together |
| He pushes the team's door open and goes out. On a laptop we follow him through the night into the sponsors' street, half a screen of scrolling more. On phones he comes in only at the door | Agreed with Aryan, 27 December 2026 |
| In the sponsors' scene the light comes down from the castle: he walks down the hill and its lamps light as he passes, before he lights the street. At the end he walks away | Agreed with Aryan, 27 December 2026. Before, the hill lit last and he stood there at the end |
| When the page is scrolled back, the lamplighter turns around and walks the other way, in every scene | Agreed with Aryan, 27 December 2026. Walking backwards looked wrong |
| On the way back, a lamp between the rooms burns until his stick is at it again | Asked for by Aryan, 27 December 2026. The light went out before he reached it |
| At the end of the page he rests on a bench on the left shore, with the cat and a laptop that shows the WOC sign | Agreed with Aryan, 27 December 2026, in place of a couple on a bench: his night's work is done, and no one else's characters are used |
| Until the names are in, 16 empty frames hang on the wall | Asked for by Aryan on 27 December 2026 |
| A portrait opens up close when clicked, unless that person has neither a photo nor links | There would be nothing more to see |
| The admission book and the footer fit in one window on a laptop. The footer is low, with the shore standing behind the book | The book was cut at the end of the page |
| Speaker, team and sponsors are never hidden. They show placeholders until their file in `content/` has an entry; how to add one is written above each list, and how to add a photo is in `content/team.ts` | Asked for by Aryan: the details come later, and then nobody has to touch the code |
| Registration opens on 10 January, 9 AM and closes on 14 January, 11 AM, India time. Before and after, the book stays sealed and the server rejects entries | Decided on 26 December, after the dates changed. It reverses the same day's decision to open at once. Aryan moved it from 7 to 13 January to 9 to 14 January on 27 December, and the opening to 10 January, 9 AM on 29 December |
| DevJam has a Round 2, and the site says so, but not what it is. Don't write it anywhere in this public repo before the briefing. The site says that a briefing will be conducted, without its date | Asked for by Aryan on 27 December: it is a surprise |
| The admission book opens when its seal is clicked, and stays open in that browser tab | Asked for by Aryan. Someone who comes back from a problem statement finds the form as they left it |
| The sky turns from night to sunrise as the form comes near | The form is where the night ends |
| Every window of the castle at the top is always lit. The number of teams is not shown anywhere | Asked for by Aryan, in place of one window per team. The home page needs no database |
| After registering, a great window of the hall lights in the castle by the form: the biggest for the first event, the next ones for a second and third. Only that browser remembers them | Asked for by Aryan: a small window was hard to notice. No team's details are sent to other visitors |
| Without JavaScript or with "reduce motion", the sunrise is simply finished | The form must work for everyone |
| Every part of the home page has its own move, and none is used twice: `06-journey.md`. The rooms become a climb with one zoom in and one zoom out | Agreed with Aryan: zooming in and out for every room felt repeated |
| The lamps between the rooms are out at first, and are lit as the climb passes them. Scrolling back puts them out | Agreed with Aryan on 27 December 2026. Small and quick, so it is not a copy of the team's lantern or the lamplighter |
| The lamplighter climbs the stairs between the rooms and lights those lamps himself. Laptops only, like the climb | Agreed with Aryan, 27 December 2026. One man now leads through the whole castle: up the stairs, over the map, down the team's stair and into the street |
| A climb from room to room takes 1.9 windows of scrolling, not 1.45 | Asked for by Aryan, 27 December 2026: someone who scrolls fast must still see the lamplighter |
| The rooms have no Register button. A dark red button turns the parchment over, and the details and rules are on its back | Agreed with Aryan on 27 December 2026. Register is always in the menu, and yellow stays for Register only. The front stays short |
| The memory game from the current site is dropped | It doesn't fit the new flow |
| All text lives in `content/`, one file per part of the site, in place of `data/site.ts` | Asked for by Aryan: anyone can change the words without searching the code. `content/README.md` says which file is which |
| Student login uses direct Google OAuth 2.0 (PKCE + signed HTTP-only cookies, zero extra dependencies) and restricts access to verified `@mnnit.ac.in` emails whose registration number starts with `2025` (2nd year) or `2026` (1st year). MCA is for first years only, with a number that is the year, `ca` and exactly three digits, such as `2026ca002` in small or capital letters (confirmed by Aryan, 29 December 2026). He confirmed the numbers, not the email addresses: we assume that MCA emails end in the number after the last dot, as BTech ones do. If a real MCA student is turned away, loosen `MCA_REG_NO` in `lib/auth/email.ts` | Ensures only eligible 1st and 2nd year MNNIT students can register, matching the organiser auth pattern |
| Team management, member verification, and submissions live on `/dashboard` (linked from the menu and `/#register`) | Keeps the home page light and static while giving logged-in teams one focused workspace |
| Leaders create and edit teams between the "Teams open" and "Teams close" dates set on `/organisers`. Teams stay `pending` until every teammate signs in and verifies (or declines); newly added/replaced members reset the team to `pending`. Solo CodeStart teams confirm automatically | Prevents registering someone without their consent and enforces 1st/2nd year eligibility for all members |
| A team disappears from the page of someone who declines it. The leader still sees who declined. If the leader saves the team with them still in it, they are invited again | Asked for by Aryan, 1 January 2027: the phone numbers in it are for the team. Who has not answered yet sees the team, as before |
| Confirmed teams send their work, leader only. DevJam: the **abstract** (one Google Drive link; default window 14 Jan 11 AM to 15 Jan 11:59 PM). DevJam and Turing's Playground: the **final submission** (a PPT link, plus a deployed link if they have one; default windows: DevJam 20 Jan, 12 AM to 11 AM; Turing's Playground 24 Jan to 25 Jan 9 AM). Each can be changed until its window closes | The abstract comes before development starts; the final submission at its end. Links, because no file storage is configured |
| Every date of the site is stored in the database and edited on `/organisers` under "Dates", in a section for all events and one each for CodeStart, DevJam and Turing's Playground. DevJam has an abstract window, and DevJam and Turing's Playground each have their own final submission window. The texts in `content/` name dates only through words such as `{closes}`. Defaults live in `lib/teams/dates.ts` | Asked for by Aryan, 27 December 2026: moving a date must not need a deploy, and the page must never say something else than the portal does. Without the database the site shows the defaults |
| CodeStart is ranked by the number of problems solved, then by the lower penalty. The penalty is, for each solved problem, the time from the start of the contest to its first accepted submission, plus 15 minutes for each wrong submission. Wrong submissions on problems that stay unsolved don't count. The rules are in `content/events.ts` and the questions about them in `content/faq.ts` | Given by Aryan, 29 December 2026 |
| CodeStart takes BTech students only, and everyone in a team must be from the same year. The portal and the server check both when a team is made or changed, with `courses` and `oneYear` in `content/events.ts`. DevJam and Turing's Playground also take 1st year MCA students, and a Turing team may mix years. A CodeStart team from before this rule stays as it is until its leader next saves it; then the rule applies | Decided by Aryan, 29 December 2026 |
| Turing's Playground has no abstract: not on the site, not in the portal, not on `/organisers` or in its downloads, and the server refuses one. DevJam keeps its own. Turing dates and links saved before stay in the database, and nothing reads them | Asked for by Aryan, 29 December 2026 |
| The final submission also needs a code link: GitHub for DevJam, GitHub or Kaggle for Turing's Playground | Judges read the code; Turing's Playground work often lives in Kaggle notebooks |
| DevJam teams tick their stack (Web, App, AI/ML, Blockchain, Game, Other) and may name their tools | Lets organisers filter teams and match mentors |
| Mentors (CC members) are added on `/organisers` with their WhatsApp number, the events they mentor (DevJam, Turing's Playground; never CodeStart) and the stacks they know. "Deal mentors" gives every confirmed team without one a mentor: only mentors of its event, DevJam teams preferring a shared stack, then the mentor with the fewest teams. Organisers can change any team's mentor by hand, and dealing again keeps those. Teams see their mentor's name and WhatsApp on `/dashboard` as soon as one is set | CodeStart is a 5-hour Codeforces contest, so it has no mentors. Hand picks stick so a reshuffle never undoes a decision |
| Admins can open `/organisers` with "Sign in with Google" if their email is on the Admins list (edited in the Admins tab). Any Google account works, not only @mnnit.ac.in. An admin who uses the student sign-in and isn't a 1st or 2nd year is sent to `/organisers` instead of being turned away. The organiser password still works | Organisers include seniors and people using personal Gmail; the password stays as a fallback and to add the first admins |
| Every DevJam and Turing's Playground member gives their GitHub profile when registering; CodeStart members don't. They paste the profile link, or type the username, and the database keeps the username. It must be unique inside the team, is shown on the team card and `/organisers`, and is in the downloads as a full link | Turing's Playground added by Aryan on 27 December 2026. Projects live on GitHub, so organisers and mentors can find each member's work |
