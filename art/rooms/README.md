# Painting a room

Each room lives in `art/rooms/<id>/` (`devjam`, `codestart`, `turing`) and is painted with the castle's tools in
`art/castle/`. It is exported to `public/art/` once, and the site only moves the finished pictures.

## The page

- 1920 x 1080 units, y down, like the castle.
- **Laptop:** the whole page shows. The parchment with the event's text covers x 90 to 760, y 120 to 960, so keep
  that part quiet: wall, shadow, nothing that must be seen.
- **Phone:** only the square x 820 to 1900, y 0 to 1080 shows, above the parchment. Everything that tells you which
  room this is, and everything that moves, belongs inside that square.
- The menu lies over the top 80 units, so keep that strip dark and quiet.
- No text in the painting. A few unreadable pen strokes on a blueprint or a book are fine.

## Files

| File | What | Limit |
|---|---|---|
| `room-<id>-back.webp` | The far wall, opaque, `view: [-40, -30, 2000, 1140]` | 130 KB |
| `room-<id>-mid.webp` | What stands in the room, see-through around it, same view | 130 KB |
| `room-<id>-front.webp` | Close, dark shapes at the bottom and sides, same view | 60 KB |
| `room-<id>-parts.webp` | All moving parts side by side, see-through | 60 KB |
| `room-<id>.webp` | The finished picture with everything in place, 1920 x 1080, for browsers without WebGL | 130 KB |

Export at scale 1.1 or more, with `grain: 0`: the site adds the paper grain. The layers shift against each other by up
to 20 units, so paint under and past every edge.

## Moving parts

`lib/scene/rooms/<id>.ts` exports a `Room` (see `types.ts` there): where each part sits, and `move(t, poses)`.
Movement is slow and has a reason. Light may dim gently, but never flashes. `move` creates no objects.
