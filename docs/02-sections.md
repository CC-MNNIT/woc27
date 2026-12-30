# Home page sections

Lines marked *draft* are suggestions the club can change. All final text goes in `content/`, one file per part.

## 1. Letter

A sheet of parchment fills the screen, with the club's wax seal on it.

> *Draft:* Dear coder,
> The candles are lit and the castle gate is open.
> Come with an idea, or come to find one.

Prompt under the seal: *Break the seal.* **Skip** is in the corner.

What happens on click:

1. The seal cracks in two and falls away. Sound begins.
2. A drop of ink lands and spreads across the whole screen.
3. The ink thins out into the evening sky.
4. The castle appears as ink lines, from the rock upwards.
5. Colour bleeds into the lines.
6. The windows light one by one, and the event name appears.

## 2. Castle

Seen from across a dark lake at dusk: a tall, crooked castle on a cliff, a long bridge that is half old stone and half timber, mountains behind, and its reflection in the water. A small boat with a lantern sits on the lake.

- **Text:** Weekend of Code 10.0. "Some spells compile." Registration starts from 10 January, 9 AM. MNNIT Allahabad.
- **Button:** Register, which goes to the form.
- **Windows:** every window is lit, for everyone. A team lights its own window in the castle at the end of the page.
- **Optional:** hide a real MNNIT building among the towers. This needs a reference photo.

Three places are always lit, and can be clicked:

| Place | Where in the castle | How you notice it |
|---|---|---|
| Workshop (DevJam) | At the foot of the cliff | Coloured smoke from its chimney |
| Duelling hall (CodeStart) | In the middle, with a stepped gable | Three tall windows, no two alike, that flicker softly now and then |
| Library (Turing's Playground) | In the highest tower | One steady gold light |

The flicker must be slow and gentle: never more than three flashes in a second.

## 3. Three rooms

Click a lit window and you fly inside, or scroll down from the castle. On a laptop, scrolling flies in through the workshop's window, climbs up to the duelling hall and the library, and flies out through the tower window. Then the castle shrinks into the map. On phones the rooms follow each other down the page. Moving the mouse shifts the view slightly, so the room has depth. Nothing has to be found or solved.

Each room has **one parchment** with the short facts: what the event is, who can join, team size and dates. Its dark red button, **Details and rules**, turns the parchment over like a page. The other side is wider and lies partly over the painting. It has what the event is about, the dates, how it is judged and the rules; a part that isn't known yet is left out, and missing rules say "announced soon". **Turn back**, Escape or a click outside turns it back. On phones the other side fills the screen. Only the text on it scrolls. There is no Register button in the rooms: that is in the menu. All the words are in `content/events.ts`. Arrows lead to the previous and next room, and a link leads back to the castle. Each room has its own link: `/#devjam`, `/#codestart`, `/#turing`.

| Room | What you see | What moves by itself |
|---|---|---|
| **Workshop** | Blueprints, tools, a half-built flying machine | Its wings flap slowly, and coloured smoke rises |
| **Duelling hall** | A long stage, tall windows, candles in the air | The candles drift, and light flickers outside |
| **Library** | Tall shelves, a brass machine, the PS book on a desk | The gears turn, and the book glows |

Event descriptions, from last year's site:

- **DevJam:** A development-focused event exclusively for first-year BTech and MCA students. Channel your creativity to build impactful projects and learn new technologies.
- **CodeStart:** A competitive coding competition open to both first and second-year BTech students. Test your algorithmic skills and problem-solving abilities.
- **Turing's Playground:** An AI/ML-focused event for first and second-year students. Explore artificial intelligence and machine learning through innovative projects.

In the library, clicking the book opens `/ps`.

## 4. Map (timeline)

An old map of the castle grounds. Ink footprints walk from one stop to the next as you scroll. Each stop is a place on the map with a date and a title.

1. Registration opens, 10 Jan, 9 AM
2. Inauguration, 14 Jan, 11 AM, on campus
3. Development starts, 14 Jan, 11 AM (Turing's Playground at 9 AM)
4. CodeStart contest, 17 Jan
5. Mentors announced, 17 Jan
6. Mid evaluation, 17 and 18 Jan for DevJam, 18 Jan for Turing's Playground
7. DevJam Level 1 final evaluation, 20 and 21 Jan
8. DevJam Round 2, 22 to 25 Jan
9. Final presentations, 25 and 26 Jan for Turing's Playground, 26 and 27 Jan for DevJam

"Registration closes, 14 Jan, 11 AM" is written along the path between stops 2 and 3. That fills all ten spots of the map. Past stops are fully inked, and the footprints end at today's position. "Today" is always India time.

## 5. Speaker

One large painted portrait frame under a cloth, with the speaker's name, role, a few lines and their links. Not a card. The cloth falls as you scroll, and the portrait turns from ink to watercolour to the photo. Until a speaker is confirmed, a painted candle hangs behind the cloth, with "To be announced".

## 6. Team

A tall stone wall crowded with portraits in mismatched frames, a stair with a balustrade running down across it, and a door at the bottom that opens to the sponsors' street. What scrolling does is in `06-journey.md`. Each frame has a photo with the same ink-wash colouring and the name on a brass plate. The links are in the close-up that a click opens, and on small screens also under the name. If someone has no photo, their frame holds a painted candle. Until the list is filled in, there are 16 such frames with "Team member" and the club's own LinkedIn and Instagram.

It must work for 1 to 30 people. The frames get smaller as the team grows, and small ink drawings of the places on the map fill the gaps. `lib/team-wall.ts` works out where everything hangs. Short moving pictures of the members may come later: the opening of a frame holds one element, so a video can take the photo's place.

Use a photo only if that person agrees. Leave out a link they haven't given.

## 7. Sponsors

A village street below the castle at night. Each sponsor's logo hangs as a shop sign and links to their site, with their tier written underneath if they have one. The address of the site is on a small plank under the sign. It drops out from behind the sign when the windows of the house are lit. In front of the street stands a board with a parchment for each sponsor: logo, one line about what they do, and the link. The sponsors so far, in order: Adaption Labs (technology partner, with a flag on its house), CodeCrafters, SSOJet and Interview Cake. It must look right with one sponsor or with ten. With fewer than three sponsors there are still three houses: the first sponsor has the big one in the middle, and those without a sponsor have "Coming soon" on their signs. Don't carry over last year's sponsors.

## 8. FAQ

Owl post: the inside of a round stone owl tower at night. The questions stand in a letter rack on the wall, sorted by subject: General, DevJam, CodeStart, Turing's Playground, Registration. Clicking one takes its letter out of the rack and opens it on the writing desk; on phones the answer opens right under its question. An owl brings the first letter of a visit. Later ones open at once. The questions are real buttons, and the browser's search finds text in closed answers, of other subjects too. Without JavaScript all answers lie open under headings. The candle and the big owl can be pressed: the room goes dark and full of eyes, and the owl hoots.

Start from the FAQ in `content/faq.ts`, with these changes:

- Entry is for MNNIT students only.
- Add the team size for each event.
- CodeStart is held on Codeforces. How its teams are ranked, how the penalty is counted, and who can be in a team.
- Where to find the PS, and that Turing teams need a PS number to register.
- How to fix a mistake after registering: the leader edits the team on `/dashboard` until registration closes.
- DevJam's rounds, marks and hosting. The last letter of every subject has the organisers' email address.

## 9. Sunrise, form and footer

The sky turns to sunrise over the castle, and the registration form sits here as an open admission book. See `03-features.md`.

After it, a quiet footer: club name, LinkedIn, Instagram, GitHub and Discord.
