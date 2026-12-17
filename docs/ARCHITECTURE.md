# Architecture and data model

## Approved stack

- Web app: Next.js App Router with TypeScript
- API: separate Express REST API on Node.js with TypeScript
- Database: local MongoDB, accessed through Mongoose
- Repository: one repository containing separate web and API applications
- Authentication: none for local 0.1

## Request and storage flow

The browser uses Next.js for pages and navigation. Session forms and dashboard views send JSON requests to the Express API. Express validates requests, applies application rules, and uses Mongoose to read or write MongoDB. The browser never connects directly to MongoDB.

Future account connections and AI provider calls should be made by the server side so secret credentials are not exposed to the browser.

## Initial records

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

## Initial API surface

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
