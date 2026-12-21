# Version roadmap

This roadmap reflects the approved product direction. Detailed fields for distant versions remain open until their milestone is close.

## 0.1 — Training journal

**Status: Complete.** Local database connection, session create/list/edit/delete, weekly totals, saved weekly reflections, and the 0.1 walkthrough are complete.

**Goal:** Record and review preparation activity locally.

1. Create the TypeScript Next.js and Express applications in one repository.
2. Connect Mongoose to local MongoDB and document local setup.
3. Implement session create, list, edit, and delete with required field validation.
4. Add a recent activity view, today focus, weekly recap, and user-written weekly review.
5. Apply the agreed visual direction.

**Acceptance:** The user can run the app locally, record a session for any track with the required fields, see the session and weekly totals, edit or delete it, and save a weekly reflection. Invalid required fields receive a clear error. No login or gamified progress UI.

**Verification:** Manual walkthrough of session create/list/edit/delete, required-field errors, weekly summary, and review save/load. Automated tests are not included unless requested.

## 0.2 — Track details

**Status: Complete.** Optional CP platform/activity type, DSA problem pattern/difficulty, DL material type/topic or model, and development project/work type fields are available in create and edit forms and appear in recent activity.

## 0.3 — Goals and history

**Status: Complete.** Weekly goals, output quantity/unit tracking, shared per-track output units, immediate refresh after session changes, and 4/12/26-week activity charts are implemented and checked.

**Proposed milestone plan:**

1. Add optional positive whole-number output quantity and unit to sessions, including create/edit validation and display.
2. Add weekly goal records for track, metric (minutes, sessions, or outputs), target, and output unit when relevant. Goals repeat weekly until changed.
3. Add API routes to create, list, edit, and delete the local owner's weekly goals and to retrieve goal actuals for the current week.
4. Add a dashboard section that presents actuals against targets in plain language, with no progress bars or scores.
5. Add historical weekly time and session charts by track with 4, 12, and 26 week ranges.
6. Update setup/product/architecture docs and verify goal calculations, unit matching, chart ranges, and validation.

**Acceptance:** The user can define multiple track-specific targets for time, session count, or a named output unit; targets recur weekly until changed; actuals update from saved sessions; unlike output units never combine; history shows weekly time/session trends by track for each range; no progress bars, streaks, or aggregate score.

**Verification:** API and UI walkthrough for each target type, CRUD, unit matching, weekly rollover, and 4/12/26 week charts. Automated tests are not included unless requested.

## 0.4 — Events

**Status: Complete.** Event model and create/list/edit/delete API, all-day default with optional times, contest registration deadlines, event statuses, upcoming list, and month/week calendar UI are implemented and confirmed. Reminders are deferred; company application tracking remains out of scope.

**Acceptance:** The user can manage events, see upcoming active events, navigate month/week views, mark an event completed/cancelled, and edit/delete events. All-day is the default; timed and multi-day events are supported.

## 0.5 — Project evidence

**Status: Complete.** Manage development projects, link DEV sessions, and record project milestones with evidence links. Deleting a project removes its milestones from the calendar and unlinks its sessions while preserving session history.

**Acceptance:** The user can create, edit, and delete projects; record and manage milestones with evidence links; link DEV sessions to projects; and delete a project without losing sessions. Project deletion removes milestones and unlinks sessions immediately in the calendar and project views.

**Verification:** The project lifecycle API test passed. A manual click-through was not completed when this milestone was marked ready for release.

## 0.6 — Focused multi-page workspace

**Status: Complete.** The focused weekly home, shared route layout, separate log/activity/calendar/projects/goals pages, feature-oriented web structure, and current-page sidebar navigation are implemented. Connections are not a product milestone.

1. Reshape the home page around this week's activity, weekly goals, preparation tracks, recent activity, and near-term events.
2. Add clear navigation to session logging, activity history, the calendar, and projects.
3. Make the sidebar highlight the page currently open.
4. Keep the session logging page focused on the form while preserving session edit/delete in activity history.
5. Keep Connections out of the primary experience; retain Weekly review for later integration with goals.
6. Organize web UI by feature and keep the API's config, model, and route boundaries clear.

The redesign was implemented in small, usable steps while preserving existing session, calendar, project, and goal workflows.

## 0.7 — Insights

**Status: In progress.** The goals page compares time and session counts by track across the latest two four-week periods, compares recorded output quantities, and shows the five latest weekly notes with create/edit actions. Continue refining plain-language explanations grounded in saved activity.

## 0.8 — AI-assisted review

**Status: Complete.** Weekly review can request an optional draft from Groq using weekly session totals, output totals, and goal targets/actuals only. Session titles and the user's written weekly note are not sent. The model returns separate wins, difficulties, and next-focus suggestions; the user can apply fields individually and save them through the existing manual flow. API typecheck, web lint, production build, live generation, and an evaluation with fictional weekly summaries are complete. The initial evaluation had one JSON validation error; a retry returned all three drafts in about 0.8–1.2 seconds. The owner reviewed the behavior and considers Groq suitable for this milestone.

The optional hosted model integration is compatible with a future hosted website. Local-model support is not part of this milestone. Free-plan limits and provider data handling should be reviewed as part of online release readiness. Generated text remains a draft and never replaces saved writing automatically.

## Before 0.9 — Interface polish

Polish the existing pages and add restrained, purposeful animations before release-readiness work. Keep motion optional through reduced-motion preferences and preserve the editorial visual direction. This work has not started yet.

## 0.9 — Release readiness

Refine accessibility, responsive behavior, reliability, privacy, and backup/export. If online access is chosen, define authentication and ownership, hosting, production configuration, and backup/restore before exposing the app.

## Upcoming planning discussion — Online access

Atlas is verified for local development. Hosting preparation targets a private single-user deployment with the web app on Vercel and the Express API on Render. The API has a same-origin web proxy and a server-only shared secret; deployment, Vercel access protection, Render environment values, Atlas network allowlisting, and live verification remain to be completed. The fixed `local-owner` is only appropriate while this deployment remains private to one person. See [online-readiness notes](ARCHITECTURE.md#online-readiness).

## 1.0 — Dependable personal release

Deliver the agreed personal preparation workflow with accurate setup and usage documentation. Keep the data model ready for multiple users; actual multi-user accounts are a later release.
