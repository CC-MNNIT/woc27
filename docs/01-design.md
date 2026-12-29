# Design

## The look: line and wash

Everything is drawn as **line and wash**: scratchy dark ink lines with wet watercolour over them, on old paper. Dark and moody, not cute. Think of a painted plate in an old book, seen by candlelight.

What makes it read as real paint:

- Colour pools darker at the edge of each wash.
- Pigment is uneven inside a wash, and paper grain shows through.
- Lines wobble, break and sometimes overshoot the corner.
- The moon and highlights are bare paper, not white paint.
- The painting has a ragged edge, with parchment around it.

## Colour

| Name | Hex | Use |
|---|---|---|
| Ink | `#16131D` | Lines, text on parchment |
| Night | `#1D2746` | Top of the sky, dark backgrounds |
| Slate | `#3A5273` | Mid sky, distance, water |
| Parchment | `#E9DCC0` | Paper, text on dark |
| Oxblood | `#6B3433` | Wax seal, some roofs. Close to the dark red in the WOC logo |
| Dusk | `#D8A777` | Light on the horizon |
| Candle | `#FFCE6B` | Lit windows, and things you can click |

Candle yellow is the signal colour. If something isn't lit or clickable, it isn't yellow.

The sky moves from dusk to deep night to sunrise down the page. Text must stay readable at every point: contrast of at least 4.5:1 for normal text.

## Type

| Use | Font |
|---|---|
| Headings, story lines, PS titles | IM Fell English (already loaded in `app/layout.tsx`) |
| Details, form, tables, PS text, buttons | Alegreya Sans |

- Story text can be italic Fell. Anything a student must get right (dates, rules, the PS, the form) is in Alegreya Sans.
- No gradient text. No letter-spaced capitals above every heading.
- Body text is at least 17px on a laptop and 16px on a phone.

## Rules that keep it from looking generic

- **Every section is a place or an object, not a grid of cards.** If a section could be moved to any other event site without changes, redo it.
- **Two big moments only:** the ink splash at the start, and a page leaving the PS book. Everything else is quiet. The owl that brings the first FAQ letter is a small third one: once per visit, and nobody waits longer than 0.8 seconds for the words.
- No fade-up on every element as you scroll.
- No floating particles as decoration. Things that move have a reason: smoke from a chimney, a candle flame, mist on the lake, one feather after an owl has flown.
- No glowing borders, corner brackets or glass panels.
- All art matches the castle. If a new piece looks like it came from somewhere else, it doesn't go in.
- Write plainly. One short story line, then the facts.

## Motion

| Moment | Length |
|---|---|
| Full opening, letter to finished castle | About 12 seconds, with Skip from the first second |
| Flying into a room | About 1.2 seconds |
| PS page lifting out | About 1.5 seconds |
| An owl brings the first FAQ letter | Readable within 0.8 seconds; the owl is gone after 1.7 |
| Every later FAQ letter | Readable after about 0.2 seconds |
| Buttons and small changes | Under 0.2 seconds |

- A click during any animation jumps to its end.
- The full opening plays on the first visit only. Later visits go straight to the castle.
- With "reduce motion" on, skip the opening, the flying and the drifting. Show the finished pictures.

## Cursor

- On laptops the mouse cursor is a broomstick flying handle first. The tip of the handle is the click point.
- Over anything that can be clicked, the tip lights up candle yellow.
- In text fields it is the normal text cursor. Phones have no cursor.
- It is a CSS cursor image, 32 pixels, never an element that follows the mouse. Drawn in `art/cursor/`.

## Scroll bar

- On laptops the scroll bar is a wand, tip up, that moves down the right edge with the page and leaves gold sparks above it. Our own design, not one from a film or a book.
- It can be dragged, and a click above or below it jumps there. It is hidden while the letter is open and on pages that don't scroll.
- CSS moves it (`styles/wand.css`), so it can't lag behind the page. Phones, and browsers without scroll-driven animations, keep their own bar. Drawn in `art/wand/`.

## Sound

- **Background:** soft wind and candle crackle, slightly different in each room.
- **Actions:** seal crack, ink splash, page turn, an owl.
- A sound on/off button is always visible, and the choice is remembered.
- Sound starts only after the visitor breaks the seal. Browsers block it before that.
- If they skip the opening, sound stays off until they turn it on.
- Use original or freely licensed sounds only. Record the source and licence of each in `docs/credits.md`.

## Phone

Most students will probably open the link from WhatsApp, so the phone version matters as much as the laptop one.

| Laptop | Phone |
|---|---|
| Wide castle, layers shift with the mouse | Tall castle, layers shift slightly on scroll |
| Full opening | Shorter opening |
| Fly into rooms | Rooms are flat paintings you swipe between |
| 3D PS book | One PS page at a time, swipe to turn, no 3D |
| Form as an open admission book | One step per screen |

## How the art is made

- The castle and rooms are painted by code in layers: sky, mountains, castle, lake and near shore.
- The finished layers are exported as images, so visitors' devices never have to paint them.
- A small shader adds the wet edges, paper grain, reflection, mist, window light and ink splash.
- If WebGL isn't available, show the finished castle as a normal picture. All text and the form must still work.

## Accessibility

- All information is real HTML text, never painted into an image.
- Everything works by keyboard, with a visible focus outline.
- Castle windows are real buttons with names, such as "DevJam, the workshop".
- Every room can also be opened from the Events menu.

## Names and rights

The site is public, so:

- No Harry Potter names, characters, houses, crests, fonts, film images or music. The castle must not copy Hogwarts: no long hall with a row of matching tall windows, and no stone viaduct.
- The current site uses "The Room of Requirement", "The Restricted Section" and "The Sorting Hall". They go. Ours are the **workshop**, the **duelling hall** and the **library**.
- Sponsor logos are shown as supplied, never redrawn or recoloured.
