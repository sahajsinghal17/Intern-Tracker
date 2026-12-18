# Intern Tracker

A personal-first web app for organizing internship preparation across competitive programming (CP), data structures and algorithms (DSA), deep learning (DL), and development.

## Current status

Version 0.1 is complete. The dashboard can create, edit, and delete preparation sessions, show weekly totals by track, and save a weekly reflection. Version 0.2 adds optional fields for details specific to CP, DSA, deep learning, and development.

## Agreed direction

- Manual activity logging first, with a shared session form.
- Next.js App Router for pages, a separate Express REST API, TypeScript, Mongoose, and local MongoDB.
- Local use without login in 0.1; records will include an owner field so accounts can be added later.
- Print-inspired training journal. Dark is the default theme; the light palette remains available from the header.
- Historical charts are welcome. Progress bars, streaks, scores, and gamified goal indicators are out.
- Optional AI-written review drafts are planned for 0.8, alongside user-written reflections.
- The project owner handles all staging, commits, and pushes.

## Local development

The web app is in web/ and the API is in api/. Run each app in a separate terminal:

- Web: change into web/ and run npm run dev. The site is served at http://localhost:3000.
- API: change into api/ and run npm run dev. Its health endpoint is http://127.0.0.1:4000/api/health.

MongoDB 7.0.50 runs locally through Docker Compose. Start Docker Desktop, then from the repository root run `docker compose up -d`. The database is available at `127.0.0.1:27017`; its data is kept in a named Docker volume. To stop the container, run `docker compose down` from the repository root.

## Local API

- `GET /api/health` reports API and MongoDB availability.
- `POST /api/sessions` validates and saves a session.
- `GET /api/sessions` lists the latest 50 sessions; an optional `?track=CP` filter is available.
- Session details are optional and vary by track: platform/activity for CP, pattern/difficulty for DSA, material/topic for DL, and project/work type for development.
- `GET /api/summary` returns this week's session and time totals, grouped by track.
- `GET /api/weekly-reviews/:weekStart` and `PUT /api/weekly-reviews/:weekStart` load and save one reflection per week. Use a Monday date in `YYYY-MM-DD` format.

The API assigns a fixed local owner identifier. The browser cannot choose the owner. This is suitable for the local single-user stage; authenticated ownership is required before online multi-user use.

## Documentation

- Product scope and design: docs/PRODUCT.md
- Version roadmap: docs/ROADMAP.md
- Architecture and data model: docs/ARCHITECTURE.md
- Approved decisions and open questions: docs/DECISIONS.md
