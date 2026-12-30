# Agent instructions

Read `README.md` first: setup, layout, and the database workflow are there.

## The plan (redesign)

- Before building anything, read `docs/00-overview.md`, then the doc for the part you are working on. `docs/` is the source of truth for the redesign.
- Before adding, moving or removing a sponsor, or changing the Sponsors section, read `docs/07-sponsors.md` and follow it. A new sponsor is one line in `content/sponsors.ts` and one logo, never a change to components, styles or art.
- If the docs don't answer a question, ask; don't invent. Record new decisions in `docs/00-overview.md`.
- Every scene must meet `docs/04-quality.md` (steady 60 fps, fixed sharpness). Tick tasks in `docs/05-tasks.md` only after checking.
- This repo is public. Never commit passwords, student details or unreleased problem statements.

## Git rules (strict)

- Never commit or push to `main`. Every push to `main` deploys to production. Before any commit, check `git branch --show-current`; if it says `main`, create a branch first: `git switch -c <type>/<short-name>` (`feat/`, `fix/`, `chore/`).
- One logical change per commit. Don't bundle unrelated edits, refactors or formatting into a commit. Commit message: short imperative summary, e.g. `Add team registration form`.
- Never force-push, rewrite history, or merge pull requests. Open a PR and leave merging to a human.
- Do not add `Co-Authored-By` trailers or "Generated with ..." lines to commits or PRs.
- Never commit `.env` or any secret. Only `.env.example` is committed.

## Website content

- All user-visible text and content (headings, copy, buttons, links, dates, FAQ, team, socials, metadata, aria labels) lives in `content/`, one file per part of the site (`content/README.md` lists them). Never hard-code text in components; add it to the right file in `content/` and import it from that exact file, such as `@/content/team`.
- Content changes should only touch `content/`.
- Keep `problems.ts` and `leaderboard.ts` out of `"use client"` files: pass what the page needs as props. Their page words are in `problems-page.ts` and `leaderboard-page.ts`.

## Database

- MongoDB via Mongoose. Production is Azure Cosmos DB for MongoDB.
- The connection is `db/index.ts`: `await connectDB()` before using any model. Don't call `mongoose.connect` anywhere else.
- Models live in `db/models/`, one per file, following `db/models/README.md` (keep the `models.X ||` guard).
- Use the database only in server code (Server Components, Route Handlers, Server Actions), never in `"use client"` files.
- Data modeling: embed data owned by one parent (team members in the team); reference shared or unbounded data by ID and use `populate()`. No foreign keys, so keep references valid in code.
- Cosmos DB limits: sorts need an index; unique indexes must be defined with the model before data exists; multi-document transactions only within one collection.

## Caching

- Use `"use cache"` + `cacheTag` + `cacheLife("minutes")` only for public, read-heavy data. Never cache per-user data.
- Put cached reads in `db/queries/`. Render them inside `<Suspense>` from a component that calls `await io()` (from `next/cache`) first, or `next build` will try to query the database and fail. Pattern in README "Caching".
- After writes, invalidate: `updateTag(tag)` in Server Actions, `revalidateTag(tag, { expire: 0 })` in Route Handlers.
- Don't add Redis or another cache layer.

## Before finishing

Run `npm run lint && npm run typecheck && npm run build`. All three must pass.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
