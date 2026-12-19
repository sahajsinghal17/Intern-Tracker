# Architecture and data model

## Approved stack

- Web app: Next.js App Router with TypeScript
- API: separate Express REST API on Node.js with TypeScript
- Database: local MongoDB 7.0.50 through Docker Compose, accessed through Mongoose
- Repository: one repository containing separate web and API applications
- Authentication: none for local 0.1

## Current implementation

- web/ contains the Next.js App Router dashboard with a persistent dark/light theme preference.
- The shared workspace layout lives in `web/src/app/(workspace)/`; `/` is the weekly home, with separate `/log`, `/activity`, `/calendar`, `/projects`, and `/goals` routes. The home fetches the existing summary, session, weekly-goal, and event APIs. `/log` renders only the session form; `/activity` retains session edit and delete controls.
- api/ contains an Express server, CORS configuration for the local web origin, and GET /api/health.
- The dashboard uses a focused Client Component for the session form and live data; the surrounding page remains a Server Component.
- The API connects to MongoDB at startup and implements POST, GET, PATCH, and DELETE for /api/sessions, GET /api/summary, and GET/PUT for /api/weekly-reviews/:weekStart.
- The events feature adds GET/POST /api/events and PUT/DELETE /api/events/:id, with local-owner filtering.
- 0.5 adds project CRUD and project detail APIs. Projects link to DEV sessions and project milestone events; deleting a project unlinks sessions and deletes its milestone events.
- 0.6 adds a user-triggered Codeforces contest import. The API reads the public `contest.list` endpoint, stores upcoming events with their source and contest ID, and skips IDs already imported for the local owner. No Codeforces credentials are stored.
- 0.6 adds on-demand, read-only recent activity lookups for public GitHub, Codeforces, and LeetCode usernames. The API makes upstream requests so browser CORS and provider credentials are not involved; usernames are kept in browser local storage. LeetCode's query is unofficial.
- 0.3 adds weekly goal CRUD/current actuals, weekly activity history, and a per-track output-unit catalogue shared by sessions and goals.
- compose.yaml defines a MongoDB container bound to 127.0.0.1:27017 with a version-specific named volume. Docker Desktop must be running before the database can start.

## Web folder structure

The web app keeps route entry points small under `web/src/app` and places feature UI under `web/src/features`:

```text
web/src/
  app/                 # route pages, shared layout, global styles
  features/
    calendar/
    connections/       # retained but not in the active navigation
    dashboard/
    goals/
    navigation/
    projects/
    reviews/           # retained but not in the active navigation
    sessions/
    shared/            # form controls used by multiple features
```

The API remains separated into `config`, `models`, and `routes`; it stays one Express application. Further cleanup should preserve those feature boundaries and avoid moving files without a route or ownership benefit. Connections and weekly review are deferred from the active page flow.

## Request and storage flow

The flow is: the server-rendered Next.js page contains a small interactive Client Component; that component sends JSON requests to Express; Express validates the input and supplies the local ownerId; Mongoose reads and writes MongoDB. The browser never connects directly to MongoDB. The weekly summary groups this week's stored sessions by track in MongoDB.

Future account connections and AI provider calls should be made by the server side so secret credentials are not exposed to the browser.

## Initial records planned for 0.1

### Session

- ownerId: fixed local owner in 0.1
- track: CP, DSA, DL, or development
- title: required
- durationMinutes: required
- link: required
- occurredAt: required, defaulting to the user's local current date
- result: optional
- notes: optional
- details: optional per-track metadata (platform/activity, problem pattern/difficulty, material/topic, or project/work type)
- createdAt and updatedAt: managed timestamps

Track-specific details arrive in 0.2. Mixed weekly goals arrive in 0.3. Events arrive in 0.4.

### Weekly review

One review per user per calendar week. It supports user-written reflection fields such as wins, difficulties, and next focus. AI draft content is a later, separate capability and must not overwrite a user's own reflection.

## API surface

Implemented:

- POST /api/sessions: validate and save a session. The owner is assigned by the API, never accepted from the browser.
- GET /api/sessions: list the newest 50 sessions; optional track filter.
- PATCH /api/sessions/:id: validate and update a session belonging to the local owner.
- DELETE /api/sessions/:id: delete a session belonging to the local owner.
- GET /api/summary: return current-week totals and totals per track. The local API process timezone defines the start of the week.
- GET and PUT /api/weekly-reviews/:weekStart: load or save the owner's reflection for a Monday start date.
- GET/POST /api/weekly-goals: list goals with current actuals or create a recurring target; PUT/DELETE /api/weekly-goals/:id update or remove it.
- GET /api/weekly-goals/history?weeks=4|12|26: weekly time and session totals by track.
- GET/POST /api/output-units: list standard plus owner-created track units, or add a custom unit shared by session and goal forms.
- GET/POST /api/events: list or create contests, coursework deadlines, and project milestones.
- PUT/DELETE /api/events/:id: edit or remove a local event.
- POST /api/integrations/codeforces/contests/import: import upcoming public Codeforces contests within the requested `daysAhead` window (1–365 days), skipping previously imported contest IDs.
- GET /api/integrations/activity?provider=github|codeforces|leetcode&username=...: look up recent public account activity. This endpoint does not write to MongoDB.

Still planned for 0.1:


Invalid session input returns a client error with a short explanation. Edit and delete return not found when the session is missing or does not belong to the local owner.

## Local ownership and future accounts

The local server supplies one fixed owner identifier in 0.1. Every user-owned record carries ownerId. Before online access or multiple accounts are added, the API must derive ownership from authenticated identity rather than accepting an owner from the browser.

## Design constraint

Keep one API application with clear feature areas. Do not split it into services unless actual product needs justify that later.
