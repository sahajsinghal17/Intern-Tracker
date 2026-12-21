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
- The goals feature combines recurring goals, historical charts, plain-language per-track time/session comparisons, recorded output comparisons, and the weekly notes list/editor. The 0.7 comparison uses the latest and preceding four-week periods; the list shows the five latest saved notes.
- api/ contains an Express server, CORS configuration for the local web origin, and GET /api/health.
- Route pages compose focused Client Components for live data and interactions; shared page framing and route entry points remain in the App Router.
- The API connects to MongoDB at startup and implements POST, GET, PATCH, and DELETE for /api/sessions, GET /api/summary, and GET/PUT for /api/weekly-reviews/:weekStart.
- The events feature adds GET/POST /api/events and PUT/DELETE /api/events/:id, with local-owner filtering.
- 0.5 adds project CRUD and project detail APIs. Projects link to DEV sessions and project milestone events; deleting a project unlinks sessions and deletes its milestone events.
- The integrations API currently contains an experimental Codeforces contest importer and public GitHub, Codeforces, and LeetCode activity lookups. These endpoints are retained in code but are outside the planned product scope and are not linked from active pages.
- 0.3 adds weekly goal CRUD/current actuals, weekly activity history, and a per-track output-unit catalogue shared by sessions and goals.
- compose.yaml defines a MongoDB container bound to 127.0.0.1:27017 with a version-specific named volume. Docker Desktop must be running before the database can start.

## Web folder structure

The web app keeps route entry points small under `web/src/app` and places feature UI under `web/src/features`:

```text
web/src/
  app/                 # route pages, shared layout, global styles
  features/
    calendar/
    connections/       # experimental code, not in active navigation
    dashboard/
    goals/
    navigation/
    projects/
    reviews/           # weekly notes used by the goals page
    sessions/
    shared/            # form controls used by multiple features
```

The API remains separated into `config`, `models`, and `routes`; it stays one Express application. Further cleanup should preserve those boundaries and avoid moving files without a route or ownership benefit. External Connections are outside the product plan. Weekly notes are part of the goals experience, with the optional AI draft implemented in 0.8.

## Request and storage flow

The flow is: the server-rendered Next.js page contains a small interactive Client Component; that component sends JSON requests to Express; Express validates the input and supplies the local ownerId; Mongoose reads and writes MongoDB. The browser never connects directly to MongoDB. The weekly summary groups this week's stored sessions by track in MongoDB.

If external providers are reconsidered later, calls should be made by the server side so credentials are not exposed to the browser.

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
- GET /api/weekly-reviews: return the five newest saved reflections for the goals-page notes list.
- POST /api/ai/weekly-review/draft: create an on-demand Groq draft from that week's structured activity totals and goal targets/actuals. It does not read or send free-text session data or the saved weekly note. Requires `GROQ_API_KEY`; optional `GROQ_MODEL` defaults to `openai/gpt-oss-20b`. Chat Completions returns a strict schema-constrained draft without saving it.
- GET/POST /api/weekly-goals: list goals with current actuals or create a recurring target; PUT/DELETE /api/weekly-goals/:id update or remove it.
- GET /api/weekly-goals/history?weeks=4|12|26: weekly time and session totals by track.
- GET/POST /api/output-units: list standard plus owner-created track units, or add a custom unit shared by session and goal forms.
- GET/POST /api/events: list or create contests, coursework deadlines, and project milestones.
- PUT/DELETE /api/events/:id: edit or remove a local event.
- DELETE /api/events: remove all events for the local owner; the calendar confirms the count and any included project milestones first.
- GET/POST /api/projects: list or create projects. GET /api/projects/:id returns project details with linked sessions and milestones; PUT/DELETE /api/projects/:id updates or removes a project.
- GET/POST /api/integrations/codeforces/contests/import: import upcoming public Codeforces contests within the requested `daysAhead` window (1–365 days), skipping previously imported contest IDs.
- GET /api/integrations/activity?provider=github|codeforces|leetcode&username=...: look up recent public account activity. This endpoint does not write to MongoDB.

Invalid session input returns a client error with a short explanation. Edit and delete return not found when the session is missing or does not belong to the local owner.

## Local ownership and future accounts

The local server supplies one fixed owner identifier (`local-owner`). Every user-owned record carries `ownerId`; route handlers apply it when reading and writing records. Before online access, the API must derive ownership from a verified authenticated identity rather than accepting an owner from the browser. Data migration must also assign the existing local owner's records to the chosen account identity.

## AI review flow (0.8)

The goals page sends only the requested Monday week start to Express. The API calculates that week's per-track session counts, minutes, output totals, and weekly goal target/actual pairs from MongoDB. It selects only structured fields from sessions, leaving titles, details, links, results, notes, and saved review text out of the model request. Express calls Groq with the API key from its environment and asks for three short fields in a strict JSON schema. The browser shows those fields separately; applying a field updates only that editor field, and the existing Save action remains the only way to persist review text.

`GROQ_API_KEY` belongs in the ignored `api/.env` file for local use or a host-managed secret store in a future deployment. `GROQ_MODEL` can select an available model. Groq says inference content is not retained by default, but it may temporarily log inputs and outputs for reliability or abuse investigations for up to 30 days. API errors are returned without exposing provider response details to the browser.

## Online readiness

The current project is configured for local development and is not ready to expose to the internet:

- `api/src/server.ts` listens on `127.0.0.1`; `compose.yaml` binds MongoDB to `127.0.0.1:27017`. These local binds must be replaced or adapted for the selected hosting environment without making the database publicly reachable.
- `api/.env.example` currently supplies a local MongoDB URI, API port, and one web origin. Web features accept `NEXT_PUBLIC_API_URL`, defaulting to the local API URL. Production values need to be supplied by the hosting environment, with credentials stored as host-managed secrets rather than committed files.
- CORS currently allows one local web origin. Production web/API origins and any credentialed authentication requests need a deliberate policy.
- There is no sign-in, session verification, or account recovery. The fixed local owner is not a security boundary; authentication and server-side authorization are prerequisites to remote access.
- The local MongoDB named volume is the only current persistence setup. A migration needs an explicit export/import plan, a validation check against expected record counts and ownership, and tested backup restoration before the original data is retired.
- Production readiness also requires HTTPS, environment separation, database access controls and encrypted connections where supported, operational error visibility, and a recovery plan. Provider choice and single-user versus multi-user access remain open decisions.

For the next discussion, decide in this order: who needs access; whether it is one private user or multiple accounts; authentication and account recovery expectations; hosting shape for Next.js and Express; managed MongoDB option; and how local data will be moved, backed up, and restored. These are planning items, not an approved provider choice or implementation plan.

## Design constraint

Keep one API application with clear feature areas. Do not split it into services unless actual product needs justify that later.
