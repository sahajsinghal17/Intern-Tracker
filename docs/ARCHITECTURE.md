# Architecture and data model

## Approved stack

- Web app: Next.js App Router with TypeScript
- API: separate Express REST API on Node.js with TypeScript
- Database: local MongoDB, accessed through Mongoose
- Repository: one repository containing separate web and API applications
- Authentication: none for local 0.1

## Current implementation

- web/ contains the generated Next.js App Router scaffold and a static dashboard design with a persistent dark/light theme preference.
- api/ contains an Express server, CORS configuration for the local web origin, and GET /api/health.
- The browser dashboard does not yet call the API.
- Mongoose models and database connection are planned but not implemented.
- No local MongoDB server is currently available in the development environment.

## Request and storage flow

The intended flow is: browser pages and navigation through Next.js; JSON requests to Express; request validation and application rules in Express; Mongoose reads and writes MongoDB. The browser never connects directly to MongoDB.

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
- createdAt and updatedAt: managed timestamps

Track-specific details are added in 0.2. Mixed weekly goals arrive in 0.3. Events arrive in 0.4.

### Weekly review

One review per user per calendar week. It supports user-written reflection fields such as wins, difficulties, and next focus. AI draft content is a later, separate capability and must not overwrite a user's own reflection.

## Initial API surface planned

- POST /api/sessions: validate and save a session
- GET /api/sessions: list sessions, with date and track filters
- PATCH /api/sessions/:id: edit a session
- DELETE /api/sessions/:id: delete a session
- GET /api/summary: calculate recent totals from saved sessions
- GET and PUT /api/weekly-reviews/:weekStart: load or save a weekly review

Invalid input should return a clear client error. Unknown records should return not found. The exact response format and timezone handling will be specified during implementation.

## Local ownership and future accounts

The local server supplies one fixed owner identifier in 0.1. Every user-owned record carries ownerId. Before online access or multiple accounts are added, the API must derive ownership from authenticated identity rather than accepting an owner from the browser.

## Design constraint

Keep one API application with clear feature areas. Do not split it into services unless actual product needs justify that later.
