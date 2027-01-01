# Tasks

Tick a task only when it works, has passed the checks in `04-quality.md`, and `npm run lint && npm run typecheck && npm run build` all pass.

Rules for this branch: work on `aryan`, never on `main`. One change per commit. Merge by pull request, and a person merges it.

## 0. Before code

- [x] Aryan reads and approves these docs
- [ ] Tell Ayush and Anmol that the redesign is happening on `aryan`, and ask them to pause design work on `main`
- [ ] Ask the club the open questions in `00-overview.md`

## 1. Clear the old design

- [x] Remove the old sections, effects and theme styles. Keep `db/`, `data/`, the deploy files and the logo
- [x] Rewrite `data/site.ts` for the new sections
- [x] New base: colours, fonts, page frame, menu. The sound button is added with the sound, in section 8
- [x] Scene manager: one renderer, fixed sharpness, even pace, safety step, pause when hidden. Checked with an empty scene in headless Chromium on a MacBook: 60 fps, longest frame 18 ms. Real scenes still need their own checks

## 2. Castle (sets the style for everything else)

- [x] Paint the castle in layers. The painter is in `art/castle/`: serve `art/` with any static server and open `/castle/?scale=2`
- [x] **Aryan approves the look before any other art starts**. The hall and the bridge were redrawn right after, to keep clear of the films
- [ ] Broomstick cursor. Built and working in Chromium; tick after a check in Safari
- [ ] Wand scroll bar. Built and working in Chromium; tick after a check in Safari
- [x] Export the layers as images. Run `node art/serve.mjs`, open `/castle/export.html` or `/letter/`; the files land in `public/art/` (all under 850 KB, and a screen loads only its own half)
- [ ] Shader: wet edges, grain, lake, mist, window light. Built. Measured on an M2 MacBook, production build: 60 fps from the seal to the finished castle and after it, longest frame 17.8 ms, the same with the processor slowed 4x. Opening and leaving ten times keeps the same 7 textures and one renderer. Tick after Safari
- [ ] Letter, seal and ink splash. Built, same measurement; about 11 seconds in all. Tick after Safari
- [x] Skip, repeat visits, reduced motion, no WebGL. Also checked: a click anywhere during the opening, keyboard only, and no JavaScript
- [ ] Phone version. Built and checked in Chromium at 390×844, 360×640, 844×390 and 768×1024. Tick after a real Android phone

## 3. Rooms

- [ ] Fly in and out, arrows, links to each room, and scrolling from room to room. Built. On an M2 MacBook, production build: 60 fps while flying and changing rooms, longest frame 17.7 ms, the same with the processor slowed 4x. Scrolling down through all three and back up: 60 fps, longest frame 17.7 ms at 4x, and one single 34 ms frame on the way up in two of three runs without it. Ten visits keep the same 5 textures. Checked in Chromium at 1440, 1920, 1280, 1024, 768, 390 and 844×390. Tick this and the three rooms after Safari and a real Android phone
- [ ] Workshop. Painted and moving, in the measurement above. The painter is in `art/rooms/devjam/`
- [ ] Duelling hall. Painted and moving, in the measurement above. The painter is in `art/rooms/codestart/`
- [ ] Library. Painted and moving, in the measurement above. The painter is in `art/rooms/turing/`

## 4. The rest of the home page

- [ ] Map with footprints. Built. On an M2 MacBook, production build: 60 fps while scrolling through it, longest frame 21 ms with the processor slowed 4x. Checked in Chromium at 390, 1024, 1440 and 1920 wide, before, during and after the event. The painter is in `art/map/`. Tick after Safari and a real Android phone
- [ ] FAQ. Built as the inside of an owl tower with living owls and a light that comes with the scrolling. Checked in Chromium from 320 to 2560 wide, and in WebKit at 1440 and 390. The painter is in `art/owlery/`: run `node art/serve.mjs` and open `/owlery/?save=owlery`. The owl is in `art/post/`. Tick after a real Safari and a phone
- [x] Sunrise and footer. The painter is in `art/sunrise/`: serve `art/` and open `/sunrise/?save`. Checked in Chromium at 1440, 1920 and 390 wide
- [ ] Speaker, team and sponsors. Built, with placeholders while their lists in `content/` are empty. Replace the placeholders before launch. Tried with invented data in Chromium: 1 to 30 people, 0 to 20 sponsors, 60 fps with the processor slowed 4x. The painters are in `art/people/` and `art/village/`. Tick after the first real photo and logo, Safari and a phone

## 4b. The journey (`06-journey.md`)

- [ ] Climb from room to room, and one zoom out at the end. Built. On an M2 MacBook, production build, scrolling the whole page: 60 fps, longest frame 33 ms, and 59 fps, longest 50 ms, with the processor slowed 4x. The painter is in `art/climb/`. Tick after Safari
- [ ] The castle becomes the map, and the map draws itself. Built. Scrolling from the top through the whole map on an M2 MacBook: no frame over 20 ms while it moves, one of 33 ms after it stops. Repaint with `/map/` on the art server, then `node art/map/pack.mjs`. Tick after Safari and a real Android phone
- [ ] Registration: sunrise, strap, candle, name in ink, a window for the team. Built. On an M2 MacBook, production build: 60 fps, longest frame 18 to 25 ms, but two first runs on a laptop size had one long frame (178 and 231 ms) that 9 later runs did not repeat. Opening the book: longest frame 33 ms with the processor slowed 4x, and one of 150 ms the first time in a fresh browser. On a 360×640 phone the window is off screen after sending, and "See your window" goes to it. Tick after Safari and a real Android phone
- [ ] Speaker under a cloth, and the lantern down the team's stairs. Built. On an M2 MacBook, production build: 60 fps, longest frame 17 ms, with 16 and 30 invented people and the processor slowed 4x too. Add a photo with `node art/people/photo.mjs <photo> <short-name>`, and the word `speaker` at the end for the speaker. Tick after Safari, a real Android phone and real photos
- [ ] The sponsors' shop: the lamplighter lights its lantern, the view goes to the window, the wooden shutter rolls up. Built, see `07-sponsors.md`. Tried with 0, 1, 4, 15 and 20 invented sponsors at eight sizes, in Chromium and WebKit. The pictures are packed with `art/village/pack.mjs`. Tick after Safari and a real Android phone
- [ ] The FAQ letters open on the desk of the owl tower, and one leads to a contact. Built. On an M2 MacBook, production build, processor slowed 4x: 60 fps, longest frame 33 ms, at 1470 and 390 wide. All 18 letters open by mouse and touch in Chromium, and the keyboard works. An owl brings the first letter, readable after 0.75 seconds; later ones are after 0.2. Tick after a real Safari and a real Android phone

## 5. Registration

- [ ] `Team` model and indexes, tested on Azure Cosmos DB. Built and tested on local MongoDB. The `teams` collection must be empty when its unique indexes are first made, so submit a test team on Azure early
- [x] Form steps and server checks. All three events sent on laptop and phone sizes in Chromium, by keyboard too
- [x] Success screen with team ID
- [x] All the castle's windows are lit. This replaced one window per team
- [x] Organiser page with Excel and CSV. Checked on the production build with invented teams: tampered and expired cookies, bursts of guesses, both files, 500 teams. Still to try: a login and a block on Cosmos DB, and the files in real Excel
- [x] Automated tests for the form rules and closing time. Repeats were tested with simultaneous requests against a production build and local MongoDB

## 6. PS book

- [ ] Flat version first, for phones and as the fallback. Built. On an M2 MacBook a page turn runs at about 60 fps, longest frame 38 ms with the processor slowed 4x (83 ms for a 40-paragraph problem, over the 50 ms target). Tick after Safari and a real Android phone
- [ ] 3D book, page lift, Next and Previous. Built. On an M2 MacBook, production build: 59 to 60 fps while pages move, longest frame once open 33 ms, and 50 ms with the processor slowed 4x (83 ms while loading). Contents ready in 0.5 s, 0.75 s slowed. Three.js is 144 KB compressed and loads only here. Ten visits keep the same 11 textures. During a page lift the paper passes behind the menu for about 0.2 s. Tick after Safari and an ordinary laptop
- [x] Links like `/ps/3`
- [ ] Real PS in `content/problems.ts`, on 16 January and not before. It is empty until then, and `/ps` shows a sleeping book
- [ ] Decide how teams choose their PS after registration has closed

## 7. Leaderboard

- [ ] Waiting state. Built and checked in Chromium from 320 to 1920 wide. The hall is in `art/hall/`. Tick after Safari and a phone
- [ ] Published state. Tested with dummy results in Chromium, ties and long names too. Tick after Safari and a phone

## 8. Finish

- [ ] Sound, mute button and `docs/credits.md`. Built: silent before the seal breaks, never above a quarter of full volume, and the choice is remembered. Measured in Chromium. Tick after someone listens to it, in Safari too
- [ ] Link preview picture and text for WhatsApp. Built: the picture is `app/opengraph-image.jpg`, drawn by `art/preview/`. The address in `meta.url` (`content/site.ts`) must be the real one. Tick after sending the live link in WhatsApp
- [ ] Full quality check on a laptop and a real phone
- [ ] `ORGANISER_PASSWORD` set in Azure
- [ ] Remove test registrations
- [ ] Pull request to `main`, reviewed and merged. Registration opens for everyone when it is live

## If time runs short

Cut in this order: sound, the flying-pages intro of the PS book, the 3D book (keep the flat version), room movement, the 12-second opening (keep a short one).

Never cut: event details, the form, the PS text, the phone version.
