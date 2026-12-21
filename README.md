# Intern Tracker

A personal-first preparation journal for competitive programming (CP), data structures and algorithms (DSA), deep learning (DL), and development.

## Current status

Versions 0.1–0.6 are complete. Version 0.7 is in progress with activity comparisons and saved weekly notes. Version 0.8 is in progress: weekly reviews can request an optional Groq draft based on weekly totals and goals, while keeping the user's writing separate. The integration is implemented; a live generation walkthrough still depends on a Groq key in `api/.env`. The app is still a local, single-owner application. The next planning discussion is about what it would take to make it available online; no hosting or authentication approach has been selected.

## Product direction

- Manual-first preparation journal; job applications and external account connections are outside the current product scope.
- Home summarizes this week's activity, goals, tracks, recent activity, and events today or in the next seven days.
- Separate pages are available for logging, activity history, calendar, projects, and goals.
- Dark is the default theme, with light theme available. The visual direction is print-inspired and editorial.
- Historical comparisons are welcome. Progress bars, streaks, scores, and gamified completion indicators are out.
- Weekly notes remain user-written. Optional AI draft suggestions are available in 0.8; they never save or replace a note automatically.
- The project owner stages, commits, tags, and pushes changes manually.

## Local development

Requirements: Node.js/npm and Docker Desktop.

Start MongoDB from the repository root:

```sh
docker compose up -d
```

Copy `api/.env.example` to `api/.env` if needed. AI drafting is optional; add your Groq API key to `GROQ_API_KEY` in this ignored local file to enable it. The default model is `openai/gpt-oss-20b`; Groq free-plan model limits apply. Never put the key in web code or commit it. Then run the API and web app in separate terminals:

```sh
cd api
npm install
npm run dev
```

```sh
cd web
npm install
npm run dev
```

Open the web app at http://localhost:3000. The API health endpoint is http://127.0.0.1:4000/api/health. MongoDB 7.0.50 is available at `127.0.0.1:27017`; Docker Compose keeps its data in a named local volume. Stop the database with `docker compose down` from the repository root. This preserves the volume; removing the volume deletes the local database contents.

Useful checks:

```sh
# API (from api/)
npm run typecheck
npm test

# Web app (from web/)
npm run lint
npm run build
```

## Before putting the app online

The current setup is intentionally local-only. The API listens on `127.0.0.1`, MongoDB is exposed only on localhost, and API records use a fixed `local-owner` identity. These are not online account controls. Do not expose this API or database to the public internet in its current form.

Before an online release, the project needs decisions and implementation for authentication, deriving each record's owner from the signed-in identity, hosting for the web/API/database, production configuration and secrets, HTTPS and allowed web origins, and a safe migration plus backup/restore plan for the local data. The API and web configuration currently assume local addresses, so deployment will need environment-based production URLs and a deployment-specific connection setup. See [Architecture](docs/ARCHITECTURE.md#online-readiness) for the preparation checklist. These are topics for the next planning discussion, not decisions already made.

## Documentation

- [Product scope and design](docs/PRODUCT.md)
- [Version roadmap](docs/ROADMAP.md)
- [Architecture and data model](docs/ARCHITECTURE.md)
- [Decision log and open questions](docs/DECISIONS.md)
