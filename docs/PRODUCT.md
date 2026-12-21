# Product scope and design

## Purpose

Keep preparation activity for internship season in one place, make it easy to record work, and help the user review what they have done across CP, DSA, DL, and development.

## Audience and initial boundary

The first user is the project owner. The product is a preparation journal, not a job application tracker. External account activity connections are not part of the planned product. The app currently runs locally; the next planning discussion will decide whether online access belongs in the product and what would need to change first. AI is optional and currently limited to the weekly review draft in 0.8; no other AI behavior is committed to the roadmap.

## Core session record

Every session belongs to one of four tracks: CP, DSA, DL, or development.

| Field | Requirement | Notes |
|---|---|---|
| Track | Required | One of the four preparation tracks |
| What you worked on | Required | Short title or description |
| Time spent | Required | Duration |
| Link | Required | Primary reference, problem, lesson, repository, or other relevant resource |
| Date | Required, defaults to today | Editable for backdated sessions |
| Result | Optional | Free-form in 0.1; richer details arrive in 0.2 |
| Notes | Optional | Reflection or context |

### Track-specific session details (0.2)

These fields are optional and appear based on the selected track:

- **CP:** platform (Codeforces, AtCoder, CodeChef, CSES, or other); activity type (problem, contest, or upsolve).
- **DSA:** problem pattern and difficulty (easy, medium, or hard).
- **Deep learning:** material type (course, paper, experiment, or project); topic or model.
- **Development:** project name and work type (feature, bug fix, learning, or release).

## Main experience

### Multi-page experience (0.6)

The app uses a set of focused pages. The home page shows this week's activity so far, weekly goals, preparation tracks, recent activity, and events today or within the next seven days. Clear actions lead to logging a session, opening the calendar, managing projects, and opening weekly goals. The session logging page contains only the session form; full session history and edit/delete controls live on the activity page. The sidebar navigates between pages and highlights the current page.

External account Connections are not part of the planned product. Weekly notes are integrated into the goals page: show the five latest saved notes and offer an explicit action to create or edit a note. The manual note list and activity comparisons are part of 0.7; optional AI-assisted review is implemented in 0.8.

In 0.7, insights compare recent and prior four-week periods by track for recorded time and session count. Output quantities are compared only for the same track and matching unit; unlike units stay separate.

The redesign was implemented in small steps, keeping the app usable after each step. Web UI is grouped by feature, and the separate API remains organized into configuration, models, and routes.

### Current route phase

The home page summarizes the week, goals, tracks, recent activity, and near-term events, with direct actions for logging, the calendar, projects, and goals. Logging, full activity history, calendar, projects, and goal management have separate routes. The goals page includes weekly reflection and saved-activity insights. External Connections are out of scope.

Events for contests, registration dates, coursework, and project milestones appear in the calendar and dashboard from 0.4. Actual company application tracking and interview pipelines are out of scope for now.

### Events (0.4)

- Event types: contest (with optional registration deadline), coursework deadline, and project milestone.
- Events are all-day by default. Users may switch to timed events; end date/time is optional.
- Event status is upcoming, completed, or cancelled.
- Show an upcoming list and month/week calendar views. Reminders are deferred.
- Allow deleting all calendar events after a confirmation that identifies any included project milestones.

### Project evidence (0.5)

- Projects track name, description, status, tech stack, repository URL, and demo URL.
- DEV sessions can optionally link to a project; deleting a project unlinks sessions but preserves their journal entries.
- Project milestones are calendar events with planned, in-progress, or completed status and up to 20 evidence links.
- Deleting a project also deletes its milestones; the calendar refreshes immediately.

### Integrations outside planned scope

The repository contains experimental Codeforces contest import and public account activity lookup code. These are not part of the product roadmap; calendar events remain manageable manually. Revisit integrations only if a specific preparation workflow makes them useful.

## Progress presentation

Mixed weekly goals may combine hours, session counts, and concrete outputs. Historical charts are allowed. The interface will not use progress bars, streaks, scores, or gamified completion indicators.

### Weekly goals and history (0.3)

- A user may keep multiple weekly targets across tracks. Each target measures time, number of sessions, or a concrete output.
- Time and session totals come from saved sessions. A session may optionally record one positive whole-number output quantity and a unit label, such as `2 problems solved` or `1 experiment completed`.
- Output units come from a shared per-track list. Users can create custom unit labels that become available in both session and goal forms.
- An output goal counts only quantities with the same track and case-insensitively matching unit label. Units are not added across unlike work.
- Weekly target values repeat each week until the user changes them. Historical charts describe recorded activity; they do not score past weeks against the current target.
- Show actual and target in plain language. Do not add progress bars, streaks, or combined scores.
- Historical views chart weekly time and session count by track. Offer 4, 12, and 26 week ranges.

## Visual direction

A print-inspired training journal with editorial headings, compact statistics, and clear historical charts. The current interface uses warm accents and system fonts. Dark is the default theme, with the original light palette retained as a user-selectable option. Motion should support navigation and feedback without distracting from the work.

## AI direction

AI is an optional review aid. The 0.8 slice requests a draft from Groq using only structured totals for that week and goal targets/actuals. Session titles, session details, links, and the user's written weekly note are excluded from the request. The draft appears separately; the user can apply individual suggestions to the editor and must still save the note themselves. Other possible AI uses, such as helping interpret activity views, are ideas only and are not in the approved scope.

## Online access discussion

Online access is not implemented yet. Local development is connected to MongoDB Atlas and starts with fresh data; Docker remains available as a local fallback. Before public access, define who can use the app, sign-in and account recovery, production network access, and backup/restore. Vercel is the first app-hosting option to evaluate. The current fixed local owner and localhost-only API are development choices, not an online privacy boundary. See the [architecture preparation notes](ARCHITECTURE.md#online-readiness).
