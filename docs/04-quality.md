# Quality and frame rate

The site must look sharp and stay smooth from start to finish. These rules come from an earlier WebGL project of ours, where they were measured. **The numbers are starting points: measure again here.**

## Targets

| What | Laptop | Mid-range Android phone |
|---|---|---|
| Frame rate | A steady 60 fps | Aim for 60, never below 30 |
| Longest single frame, once a scene is open | 50 ms, including the first click | 100 ms |
| Event name, dates and Register visible | Under 2 s | Under 2.5 s on 4G |
| Castle ready | While the letter is being read | The same |
| PS book ready | Under 4 s | Flat version, almost at once |

Test the laptop target at 1440×900 on a high-density screen, and again with the processor slowed 4x in Chrome DevTools.

## Sharpness is fixed

- Draw 1.5 pixels per screen pixel, or all the screen has if that is less. Use the same sharpness in every scene.
- On phones, start at the same 1.5 and lower it only if measurements say so.
- Use 4 edge samples for the 3D book.
- **Never let quality drift down by itself.** Automatic scaling that keeps getting softer looks like a bug.
- **One safety step only:** after 4 seconds in a row below 40 fps, and only if a measurement shows that fewer pixels would help, go once to 75% of the sharpness. The next scene starts at full sharpness again.
- Text is always HTML, so it stays sharp whatever the scene does.

## Even pace

- Draw at an even rate of about 60 a second. On 120 and 144 Hz screens, draw every second refresh. An even 60 looks smoother than an uneven 90.
- Movement must not depend on the frame rate. Use `1 - exp(-k * dt)` for smoothing, and limit `dt` to 0.05 s so nothing jumps after a pause.

## Paint once, then only move it

- The castle and rooms are finished images. Never repaint a canvas or run a live SVG filter on every frame.
- One exception: the sponsors' street is drawn on one canvas while it moves. As many separate pictures it needed more memory than Chrome gives a page, and parts of the screen stayed empty. See `07-sponsors.md`.
- Never write a `:has()` that looks at a `style` attribute. The browser then styles the whole page anew whenever a script moves anything. `lib/styles.test.ts` checks it.
- When a window lights, redraw only the small window-light picture, not the castle.
- Bake any filtered SVG art into an image before moving it.
- In CSS, animate only `transform` and `opacity`.
- Don't animate masks on text. It was one of the slowest things we measured.

## Drawing rules

- Use **one** WebGL renderer for the whole site. The castle, rooms and book share it.
- Do as much as possible in one full-screen pass. Extra full-screen passes on a smoothed picture made scenes more than twice as slow.
- Join shapes that share a material, and use instancing for many copies. The book should need only a few draw calls.
- Don't add, remove or hide lights during a scene. That rebuilds the shaders and freezes the picture. Dim or move them instead.
- Don't create new objects or arrays inside the frame loop.

## No freeze the first time something appears

- Before a scene is shown, build its shaders and send its textures to the graphics chip, while the ink or the letter still covers the screen.
- Draw everything once, hidden, including things that appear later.
- Decode images off the main thread, and spread heavy work over several frames.

## Rest when nobody is looking

- Stop drawing when the scene is off screen, the tab is hidden, or a form or PS page covers it completely.
- When nothing moves, draw once and stop.
- On leaving a scene, free its textures, shapes, listeners and sounds.

## Loading

- Three.js loads only for the PS book, never on the first screen. The castle's shader is small and doesn't need it.
- Use WebP or AVIF, with smaller files for phones.
- Load rooms, map and portraits just before they are needed.
- Budget for the first screen on a phone: about 1.5 MB in all, art included.

## How we check

For every scene, before its task is ticked:

- [ ] Look at screenshots at 1280×800, 1440×900, 1920×1080 and 390×844. Is anything cut off, overlapping, empty, too dark or too small? Is it beautiful?
- [ ] Record the frame rate for the whole scene, including the first click and the moment it opens.
- [ ] Repeat with the processor slowed 4x.
- [ ] Try it on a real mid-range Android phone.
- [ ] Try it in Chrome and Safari.
- [ ] Open and leave the scene ten times. Memory must not keep growing.
- [ ] Try it with "reduce motion" on, and with WebGL off.
- [ ] No errors in the console.

Measure with nothing else using the graphics chip, not even another browser window. Otherwise the numbers look about twice as bad.

Write the result next to the task in `05-tasks.md`, with the device used. If a target is missed, say so.
