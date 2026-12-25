# WOC '27

Website for WOC '27. Next.js 16 (App Router, TypeScript, Tailwind) with MongoDB via Mongoose (Azure Cosmos DB for MongoDB in production). Deployed to Azure Container Apps.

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
| `app/` | Pages, layouts, Route Handlers (Next.js App Router) |
| `db/index.ts` | The database connection: `connectDB()` |
| `db/models/` | One Mongoose model per file (template in `db/models/README.md`) |
| `public/` | Static files |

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

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run lint` | Oxlint |
| `npm run typecheck` | Generate Next.js types, then `tsc` |

## Deployment

Merging to `main` builds a Docker image and deploys it to Azure Container Apps (`.github/workflows/deploy.yml`). It takes about 2 minutes. Production secrets (like `DATABASE_URL`) live in Azure, not in the repo; never commit a `.env` file.
