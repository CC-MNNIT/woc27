# Weekend of Code

Website for Weekend of Code (WoC) '27. Next.js 16 (App Router, TypeScript, Tailwind) with MongoDB via Mongoose (Azure Cosmos DB for MongoDB in production). Deployed to Azure Container Apps.

## Getting started

You need Node 24, Docker, and Git.

```bash
git clone git@github.com:CC-MNNIT/woc27.git
cd woc27
npm install
docker compose up -d        # local MongoDB on localhost:27017
cp .env.example .env        # points the app at local MongoDB
npm run dev                 # http://localhost:3000
```

## How we work

- **Never push to `main`.** Every push to `main` deploys to production.
- **Branch for everything.** `git switch -c feat/team-registration` (or `fix/...`, `chore/...`), push it, open a pull request, get a review, merge.
- **One change per commit.** Each commit does one thing and has a short message that says what, e.g. `Add team registration form`. Don't mix a feature, a refactor and a formatting pass in one commit.
- **Small PRs.** Easier to review, easier to revert.
- **Before you push:** `npm run lint && npm run typecheck && npm run build`. CI runs lint and typecheck on every push to `main`.

## Project layout

| Path | What it is |
|---|---|
| `app/` | Routes and global styles (Next.js App Router) |
| `sections/` | One file per page section |
| `components/` | Shared UI |
| `lib/scene/` | The one WebGL renderer all scenes share (`stage.ts`), and its pacing rules |
| `lib/organisers/` | Rules behind the organiser page: login, guess limit, downloads, search |
| `lib/registration/` | The registration rules, dates and saved draft, shared by the form and the server |
| `app/actions/` | Server Actions |
| `data/site.ts` | **All text and content on the website** (see below) |
| `data/problems.ts` | The problem statements for Turing's Playground. The PS book (`/ps`) builds itself from this list |
| `data/types.ts` | Shared types for the content |
| `styles/` | Theme CSS |
| `db/index.ts` | The database connection: `connectDB()` |
| `db/models/` | One Mongoose model per file (template in `db/models/README.md`) |
| `db/queries/` | Reusable (and optionally cached) read functions |
| `public/` | Static files |

To see the registration form after it closes on 13 January, or the closed book before that, set `REGISTRATION_NOW` in `.env` (see `.env.example`). It works only with `npm run dev`.

## Website content

**Every piece of text on the website lives in one file: `data/site.ts`.** Headings, paragraphs, buttons, links, dates, FAQ, the team list, social links and page metadata are all there. Components in `sections/` and `components/` only display it.

- To change wording, a date, a link or a team member, edit `data/site.ts`. You never need to open a component for that.
- Adding a new section? Put its text in `data/site.ts` first and import it. Don't type text directly into a `.tsx` file.
- Headings are split into `title` and `emphasis` (the italic second line).

## Database

`db/index.ts` exports `connectDB()`. Call it before using a model. Use the database only in server code (Server Components, Route Handlers, Server Actions), never in a `"use client"` file.

```ts
import { connectDB } from "@/db";
import { Team } from "@/db/models/team";

await connectDB();
const teams = await Team.find().lean();
await Team.create({ name: "Team Rocket", members: [{ name: "Jessie", email: "j@x.com" }] });
```

Adding a model: copy the template in `db/models/README.md` into `db/models/<name>.ts`. No migrations; MongoDB creates collections on first write.

Production runs on Azure Cosmos DB for MongoDB, which supports most but not all MongoDB features:

- Embed data that belongs to one parent (a team's members inside the team document): one read instead of several, and it can't go out of sync. Reference shared or unbounded data by ID (an event many teams register for) and load it with Mongoose `populate()`. There are no foreign keys, so the app has to keep references valid.
- Sorting on a field needs an index on it (`schema.index({ createdAt: -1 })`).
- Unique indexes (e.g. on email) only work if created before the collection has data. Add them with the model, not later.

To reset your local database: `docker compose down -v && docker compose up -d`.

## Caching

Next.js caches with `"use cache"` (Cache Components are on). Cache public, read-heavy data, like event info, team counts or a leaderboard, to keep pages fast and save database throughput. Never cache anything per-user (a user's own registration, anything behind login).

```ts
// db/queries/teams.ts
import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/db";
import { Team } from "@/db/models/team";

export async function getTeamCount() {
  "use cache";
  cacheTag("teams");
  cacheLife("minutes");
  await connectDB();
  return Team.countDocuments();
}
```

Render cached DB reads inside `<Suspense>` and call `await io()` first. Otherwise `next build` runs the query and fails, because the build has no database:

```tsx
import { Suspense } from "react";
import { io } from "next/cache";
import { getTeamCount } from "@/db/queries/teams";

export default function Page() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <TeamCount />
    </Suspense>
  );
}

async function TeamCount() {
  await io();
  return <p>{await getTeamCount()} teams registered</p>;
}
```

After a write, clear the tag: `updateTag("teams")` in a Server Action, or `revalidateTag("teams", { expire: 0 })` in a Route Handler.

The cache is in memory, per server instance, and resets on every deploy. With more than one instance running, other instances keep their copy until `cacheLife` expires, so keep it short (`"minutes"`).

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run lint` | Oxlint |
| `npm run typecheck` | Generate Next.js types, then `tsc` |
| `npm test` | Unit tests (`lib/**/*.test.ts`) |

## Deployment

Merging to `main` builds a Docker image and deploys it to Azure Container Apps (`.github/workflows/deploy.yml`). It takes about 2 minutes. Production secrets (like `DATABASE_URL`) live in Azure, not in the repo; never commit a `.env` file.
