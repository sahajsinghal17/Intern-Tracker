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

**Status: Implemented; final walkthrough pending.** Manage development projects, link DEV sessions, and record project milestones with evidence links. Deleting a project removes its milestones from the calendar and unlinks its sessions while preserving session history.

**Acceptance:** The user can create, edit, and delete projects; record and manage milestones with evidence links; link DEV sessions to projects; and delete a project without losing sessions. Project deletion removes milestones and unlinks sessions immediately in the calendar and project views.

**Verification:** Automated project lifecycle API test plus a manual UI walkthrough of project CRUD, milestone CRUD, session linking, and deletion behavior.

## 0.6 — Connections

**Status: Complete.** Codeforces upcoming contest import and read-only recent activity views for Codeforces, GitHub, and LeetCode are implemented. Usernames stay in the browser; activity is fetched on demand and does not create journal sessions. LeetCode uses an unofficial public query and may change without notice.

## Next — Multi-page redesign

**Status: In progress.** The shared route layout, focused weekly home, and separate log, calendar, projects, and goals routes are in place. Continue refining each route in small, usable steps.

1. Reshape the home page around this week's activity, weekly goals, preparation tracks, recent activity, and near-term events.
2. Add clear navigation to session logging, activity history, the calendar, and projects.
3. Make the sidebar highlight the page currently open.
4. Defer Connections and Weekly review from the primary experience.
5. Reorganize web and API folders by feature/domain after the relevant pages are separated.

Keep each step runnable and reviewable before continuing. The current implementation is the starting point; do not replace the whole app in one change.

## 0.7 — Insights

Add historical views and explanations of patterns across tracks and outcomes, grounded in saved activity.

## 0.8 — AI review

Compare a hosted ChatGPT API with a local model using quality, cost, response time, setup effort, and privacy. Add an optional, editable review draft alongside manual reflection. Keep charts tied to app data.

## 0.9 — Release readiness

Refine accessibility, responsive behavior, motion settings, reliability, privacy, and backup/export. Decide whether the first release remains local or is deployed. Add authentication before online access.

## 1.0 — Dependable personal release

Deliver the agreed personal preparation workflow with accurate setup and usage documentation. Keep the data model ready for multiple users; actual multi-user accounts are a later release.
