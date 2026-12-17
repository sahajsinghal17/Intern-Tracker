# Intern Tracker

A personal-first web app for organizing internship preparation across competitive programming (CP), data structures and algorithms (DSA), deep learning (DL), and development.

## Current status

Version 0.1 is in progress. The Next.js dashboard shell and Express API health endpoint are scaffolded. Session capture, database persistence, and the weekly review flow are not connected yet.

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

MongoDB is not connected yet. Local database setup will be documented when that step is implemented.

## Documentation

- Product scope and design: docs/PRODUCT.md
- Version roadmap: docs/ROADMAP.md
- Architecture and data model: docs/ARCHITECTURE.md
- Approved decisions and open questions: docs/DECISIONS.md
