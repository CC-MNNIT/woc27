# The sponsors' shop

How the Sponsors section works, how to add or change a sponsor, and how the design grows. Read this before you touch `content/sponsors.ts` or anything in `components/sponsors/`. Agreed with Aryan, 30 December 2026.

## Add or change a sponsor

Only two things change: one line in `content/sponsors.ts`, and one logo in `public/sponsors/`. **Never change components, styles or art to add a sponsor.** The shop finds the shelf, the size and the box by itself.

```ts
{ name: "Company Name", place: "middle", tag: "Community Partner", about: "What they do, in a few words.", logo: "company-name.svg", href: "https://..." },
```

| Field | Rule |
|---|---|
| `name` | The company's name as they write it. It is read aloud for the logo |
| `place` | Which shelf: see below. The club decides it by what they give, never by whose logo looks better |
| `tag` | Only for those with a role, such as "Technology Partner", "Community Partner" or "Media Partner". Up to 20 letters. Leave it out for everyone else |
| `about` | What they do, in plain words, so that it fits in two lines. Up to **65 letters** in the glass case (`top`), **55** on `big`, **45** on `middle` and `small`. No slogans and no numbers we can't check. Take it from their own site and ask them if it is right |
| `logo` | The file they sent, in `public/sponsors/`. SVG is best, otherwise PNG or WebP about 600 pixels wide. Under 40 KB. The version for light backgrounds, with no empty border around it. Never redraw, recolour or stretch it |
| `href` | Their site, starting with `https://`, without tracking such as `?utm_source=` |

Then run `npm test`. It fails, and says why, if a rule above is broken. Look at the section on a laptop and at a phone's size, and open a pull request.

To remove a sponsor, delete the line and the logo. Add only sponsors the club has confirmed, and only this year's.

## Who stands where

What a sponsor gives decides the shelf. Within a shelf, the order in the file counts: from left to right, in the order they joined.

| `place` | For | What it is | In one row |
|---|---|---|---|
| `top` | The main sponsor. **Only one** | The glass case | 1 |
| `big` | Prize money and goodies | Large trunks | up to 4 |
| `middle` | Credits, licences, free access | Boxes | up to 5 |
| `small` | Community and media partners | Jars | up to 6 |

- **The glass case is kept for the main sponsor.** Until there is one, nobody stands there: a wand floats in it, waiting for its wizard. Don't move someone up only to fill it.
- The eight sponsors so far are equal: all `big`, in two rows of four. What each of them gives has not been written down yet. Move one only when the club decides it.
- Everyone's logo gets the same room as the others on their shelf.

## How the shop grows

`lib/shop.ts` plans the shelves from the list.

| Sponsors | What happens |
|---|---|
| None | The empty glass case, and shelves of old wand boxes, potions and books |
| 1 to about 9 | Up to three shelves with sponsors, and below them one with the shopkeeper's own things. The letter to the next sponsor stands there |
| Up to 15 | Four shelves, all in one window of a laptop. The best size |
| More | One more shelf for every full row. The shop gets taller than the window, and the view slides down to the last shelf. Nothing gets smaller |

A row that is too long is split into even rows, so 7 on the `middle` shelf stand 4 and 3. On phones the shelves have one large or two small boxes in a row, and the page simply gets longer.

If more than about 25 sponsors come, talk about the design again instead of squeezing them in. Never make the text smaller than 14 pixels, never hide what a sponsor does behind a click, and never let visitors walk past sponsors one by one.

## The letter to the next sponsor

An open letter with a wax seal stands in the middle of the bottom shelf: "Want your name on our shelves?" It opens an email to the club with the subject filled in. When the shelves are full, a wooden plank under the window says it instead. There is only one such invitation; the glass case has no link. Its words are in `sponsorsSection.letter`.

## What happens as you scroll

On a laptop:

1. **The street.** Hogsmeade at night, in falling snow, as an ink sketch. In the middle stands one big, crooked old shop with a leaning tower. Its window is closed with a wooden shutter. Smaller houses stand around it.
2. **He comes.** The castle's windows light, and the lamplighter walks down the hill with his flame. He comes out from behind the shop and walks past its closed window, the cat behind him.
3. **He lights the lamp.** He puts his flame in the lantern beside the window. The light spreads, colour runs into the shop, and its upper windows light one floor after another.
4. **We go to the window**, until it fills the screen. He walks away without his flame. That is why it is out when he sits on his bench at registration.
5. **The shutter rolls up**, like a wooden curtain, and all the sponsors are there behind it. They don't arrive one by one: logos, words, tags and the letter stand still and finished from the start, so everyone can read at once.
6. **It stays**, lit and readable. The menu's link arrives here.

We stop outside the glass, because the castle's opening already goes through a window. With the mouse on a box it comes forward and shows the address of its site. The whole box is the link, and a small arrow says so on phones.

Phones show the street with the shop first, where he lights the lantern, and below it the shelves. A second shutter hangs over the top of the shelves and rolls up as they come in. With "reduce motion" and without JavaScript, the finished shelves stand open below the street.

## Rules for the design

- It must feel like Harry Potter and still be our own: no shop, sign or name copied from the films.
- Red is only for tags and the wax seal, yellow only for what is lit or can be clicked.
- Nothing covers a logo or a line of text once the shutter is up: no snow, no owl. Logos and words are never animated.
- The street and the way to the window are drawn on **one canvas**. Don't turn them back into many moving pictures: enlarged, they need more memory than Chrome gives a page, and it then leaves out parts of the picture, even of the menu. On the page itself only `transform` and `opacity` move. It must meet `04-quality.md`: 60 frames a second with the processor slowed 4x.
- Try every change with 0, 1, 4, 15 and 20 sponsors, at 1280×720, 1470×800, 1920×1080 and 390×844.

## Where things are

| What | Where |
|---|---|
| Names, words and links | `content/sponsors.ts` |
| Logos | `public/sponsors/` |
| Which shelf, and when things happen | `lib/shop.ts`, `lib/street.ts` |
| The rules above, as tests | `lib/shop.test.ts` |
| The street, the walk and the zoom, drawn on a canvas; the shutter | `components/sponsors/StreetStage.tsx` |
| The other parts of the page | `components/sponsors/` |
| How it looks and moves | `styles/village.css` (street), `styles/shop.css` (shelves) |
| The paintings | `art/village/shop.js` and the files next to it |
