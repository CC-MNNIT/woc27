# The journey down the home page

Agreed with Aryan on 25 December 2026, after the first version of every section was built. **Each part has its own special move, and no move is used twice.** Where this differs from `02-sections.md`, this page wins.

| Part | Its move |
|---|---|
| Opening | Ink spreads and the castle is painted. Built |
| Into the castle | Zoom in through the workshop's window. Built |
| Rooms | Climb up through the castle |
| Out of the castle | Zoom out once, and the castle becomes a drawing on the map |
| Map | The road and its stops draw themselves |
| Speaker | A cloth comes off the painting |
| Team | Light runs over a crowded wall, and the view glides down the stair to a door |
| Sponsors | A lamplighter's light brings the colour, and he gives his flame away |
| FAQ | We look into the owl tower, and letters open on its desk |
| Registration | Sunrise, and a window lights up for the team |

## Rules for every part

- Scrolling drives the moves. They stop when the visitor stops, and play backwards going up. Nothing takes over scrolling.
- Text is always there to read, click and find. Links, the menu and the Tab key land on the finished state, never in the dark or half drawn.
- Phones get a simpler version. With "reduce motion", without scroll-driven animations or without JavaScript, everything is simply finished.
- Nothing is hidden while details are missing. Placeholders stay.
- All of `04-quality.md` applies.

## 1. Climb through the castle

Laptop only. Zoom in through the workshop's window as now. Then there is no black screen and no zoom until the end:

1. The workshop slides down out of the window. Its ceiling passes, then a thick stone floor with a short staircase and a burning lamp. The duelling hall comes down from above and stops in place.
2. The same from the hall to the library, but through the curved tower wall with a narrow spiral stair, so it doesn't look like a copy.
3. After the library, zoom out once through its tower window until the whole castle is seen.

The lamp on each stair is out when it comes in, and the stone is dark. When it is about a third of the way down the window, the flame catches, and then its light comes over the wall and the steps together. It is fully lit by the middle of the climb. On the first stair, the candle in the wall is lit just after it. It is quick and small, because the team's wall and the sponsors' street have the big light effects. The pictures with the lamp out (`climb-*-dark.webp`) lie over the lit ones and fade; `lib/climb.ts` has the timing.

The lamplighter does it. He is already on the stair when it comes in, climbs up to the lamp, lifts his pole to it, and climbs on: past a sleeping cat on the first stair, and round behind the column on the spiral. When the page is scrolled back he comes down, lifts his pole to the burning lamp and puts it out, and the stone goes dark with it. `lib/climb.ts` says where he is when, and how much of the lamp is lit.

Each room stays still long enough to read its parchment. Clicking a window on the castle still zooms straight into that room.

## 2. The castle becomes the map

1. The zoom out continues: the whole castle gets smaller, as if you were rising into the sky.
2. Its colours fade to ink, old paper appears around it, and it becomes the small castle at the start of the road.
3. As you scroll, the road is inked, the footprints walk along it, and each stop is drawn with its date. A stop is finished before it reaches the middle of the screen.
4. At the end the whole map is drawn, and it stays drawn.

The paper, its border and the compass are there from the start. The menu's Timeline link opens the finished map. The lantern still marks today, and the lamplighter stands beside it.

## 3. Speaker: the covered painting

The wall is almost dark, and a lantern's light finds one great frame. Until the speaker is confirmed, a heavy oxblood cloth covers it, with "To be announced" beside it. Once there is a speaker, scrolling makes the cloth slide off. The portrait appears as an ink sketch, then in watercolour, then as the real photo. A face is never changed.

## 4. Team: the portrait stair

Changed with Aryan on 27 December 2026. Laptop, about 2.5 screens of scrolling whatever the team size:

1. The whole wall is in front of you in the dark: frames of all sizes, and a stair running down across them. At the far right is a shut door with a thin line of light around it.
2. The lamplighter comes in at the top of the stair and walks down, step by step. The wall lights up behind and ahead of his flame until the whole team is lit. He waits by the door, and nothing moves. Links, the menu and the Tab key arrive here.
3. The view follows him to the door, a little closer. Near things move more than far ones. It is not a zoom like the castle's.
4. He pushes the door. It swings open, away from him, to a dark street. He goes out, getting smaller, and lights its lamp. Then the windows light one after another, and the light falls over the floor.
5. Everything grows around the door until the night fills the window, and the sponsors' street comes out of that night. It already lies still under the wall by then.

The scene glides after the page instead of being tied to it, so one notch of a mouse wheel is a movement and not a leap. If you stop he stops. Scrolling back turns him around and he walks back up, here and everywhere else he walks: he never walks backwards. From the street he comes in with his face to us. `lib/team-walk.ts` says what happens when.

Pointing at a portrait makes it lean out with its name, and a click brings it close with that person's links. On phones there are two frames in a row, each lighting up as it comes in, and the door at the end: there he comes down the last steps, opens it and goes out. It must work for 1 to 30 people.

## 5. Sponsors: the lamplighter

On a laptop it follows from the team's door, with nothing between them. The street starts as a dark ink sketch. The castle's windows light, and the lamplighter comes down the road on the hill; each lamp there lights as he passes. Then he comes into the street from the left and walks along it with his long pole. At each lamp, light spreads and the next house fills with watercolour, its windows glow and its sign lights up. Then a plank with the sponsor's address drops out from behind the sign: one chain catches it first, the other end comes down, and it swings until it hangs still. After the last lamp he walks away, and the lit street stays. On phones he comes down the hill too. The main sponsor has the biggest house. Logos keep their own colours. A house links to its sponsor. It must work for 1 to 10 sponsors, and for none yet.

It snows lightly, and there is snow on the roofs. Then the sponsors' board, which says what each of them does:

1. A wooden board comes up in front of the street, still dark, with a parchment for each sponsor. The first one has the widest. An owl leaves the castle and flies away behind it.
2. The lamplighter comes back, larger and nearer, with the cat of the stair behind him. He lifts his pole and puts his flame into the lantern of the board.
3. One flame becomes many: from the lantern a flame flies to the candle beside each sponsor, one after another, and their parchment is lit.
4. He turns around and walks away without his flame, the cat ahead of him. That is why he sits on his bench with his flame out at registration.
5. The lit board stays for a while. The menu's link arrives here.

The words can be read before they are lit. With the mouse on a parchment it swings on its nails, and all of it is the link. While there are fewer than seven sponsors, a last parchment invites the next one. The board fits 1 to 10 sponsors in one window. On small screens it stands below the houses with one parchment in a row, and he doesn't come: the lantern and each candle light as they come in. With "reduce motion" it stands lit below the street. `lib/board.ts` plans it, `styles/board.css` moves it.

## 6. Registration: sunrise and your window

On the left shore, below the table with the book, the lamplighter sits on a bench with his back to us and looks at the lake. His flame is out, the cat of the stair is next to him, and so is a laptop with the WOC sign on its screen. Not on phones: there is no room.

1. The night ends as you scroll here, and the sun rises over the lake.
2. The book is shut with a strap and a seal. A click on the seal breaks it, and the book opens at the form. After 14 January, 11 AM, the seal can't be broken any more and the candle beside it has burnt down.
3. Each step of the form is a page that turns, quickly. The form itself stays plain and fast.
4. After sending, a pen writes the team's name in ink and a wax seal is stamped beside it.
5. Then a great window lights up in the castle above: that is their team.

## 7. FAQ: inside the owl tower

Below the sponsors' street stands the roof of the owl tower. Under it the page is inside: moon and hills through the arches, owls in the wall, a lantern, a candle on the sill. Under the sill the sky turns to sunrise.

1. Owls fly home over the roof while you scroll, and one goes in at the lit window. On a laptop another crosses the room under the beam while its light comes on.
2. The room is dark, with only eyes in it. The lantern catches, and its light spreads over the wall as you scroll; the candle comes last. The words are readable all the way, and the menu and `#faq` links arrive in the lit room.
3. The owls live: one at a time blinks, turns its head, ruffles its feathers or hops out of its hole. Eyes open in a dark hole when the mouse comes near, on touch screens by themselves. The owl on the desk follows the mouse with its eyes. The flames flicker, and clouds pass the moon.
4. The rack on the wall shows one subject at a time. It is as long as its questions, and with a short one you see the owls behind it. Nothing else on the page moves when the subject changes.
5. The first question of a visit: an owl swoops down, takes the letter out of the rack and drops it on the desk. The seal cracks and the letter unfolds, readable within 0.8 seconds. The owl leaves through the window, and one feather comes down.
6. Every later question: the letter is open after 0.2 seconds, and no owl comes. A click during the first flight ends it, and the newest letter opens. The paper is as long as the answer needs.
7. The envelope of a letter that was read stays open in the rack for this visit.
8. On phones the letter slides out from under its shelf at once, right under the question, and pushes the rest of the rack down. A feather falls through the pigeonhole.
9. The last shelf has paper and ink: "Didn't find your answer?" gives the organisers' contact.
10. A press on the candle puts it out: the room goes dark, and many owls look at you. Another press lights it, and so does leaving the section. A press on the big owl makes it puff itself up and hoot, if the sound is on.

The title, all questions of a subject, the owl and the whole letter fit in one laptop window under the menu, down to 1152 wide and 640 high. The painters are in `art/owlery/`, and `lib/post/` moves the letters and the owls. Where everything stands is in `components/owlery/places.ts`.

## Build order

Climb and map, then registration, then speaker and team, then sponsors.
