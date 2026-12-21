# Intern Tracker web app

This is the Next.js App Router interface for Intern Tracker. It talks to the separate Express API; the browser does not connect to MongoDB.

## Run locally

Start the API and local MongoDB as described in the [repository README](../README.md), then run:

```sh
npm install
npm run dev
```

Open http://localhost:3000. The API is expected at `http://127.0.0.1:4000` in the current local setup.

## Pages

- `/` — this week's activity, goals, tracks, recent sessions, and upcoming events
- `/log` — session entry form
- `/activity` — session history and edit/delete actions
- `/calendar` — events and project milestones
- `/projects` — project records and linked development work
- `/goals` — recurring weekly goals, activity comparisons, and weekly notes with optional AI draft suggestions

## Code layout

- `src/app/` contains route entry points, shared workspace layout, metadata, and global styles.
- `src/features/` contains page and interaction code grouped by feature.
- `src/app/globals.css` holds shared theme and layout styles; the dark theme is the default and the theme choice is saved in the browser.

The AI draft button requires `GROQ_API_KEY` in `api/.env`; its provider request is made by Express, so the key stays out of browser code. The API address and web origin are currently set up for local development. Hosting the web app online will require production API configuration and coordinated CORS/authentication settings; see [Online readiness](../docs/ARCHITECTURE.md#online-readiness).
