# Version roadmap

This roadmap reflects the approved product direction. Detailed fields for distant versions remain open until their milestone is close.

## 0.1 — Training journal

**Current progress:** Local database connection, the common session model, session create/list endpoints, weekly totals, and the first connected dashboard flow are implemented. Session edit/delete, saved weekly reflections, and final verification remain.

**Goal:** Record and review preparation activity locally.

1. Create the TypeScript Next.js and Express applications in one repository.
2. Connect Mongoose to local MongoDB and document local setup.
3. Implement session create, list, edit, and delete with required field validation.
4. Add a recent activity view, today focus, weekly recap, and user-written weekly review.
5. Apply the agreed visual direction.

**Acceptance:** The user can run the app locally, record a session for any track with the required fields, see the session and weekly totals, edit or delete it, and save a weekly reflection. Invalid required fields receive a clear error. No login or gamified progress UI.

**Verification:** Manual walkthrough of session create/list/edit/delete, required-field errors, weekly summary, and review save/load. Automated tests are not included unless requested.

## 0.2 — Track details

Add CP, DSA, DL, and development specific session details while keeping the common form. Final field choices will be confirmed before implementation.

## 0.3 — Goals and history

Add mixed weekly goals based on time, sessions, and outputs, plus historical charts. Compare actuals with goals in plain language; do not add progress bars or scores.

## 0.4 — Events

Add manual contest rounds, registration dates, coursework, and project milestones. Show upcoming items on the dashboard and in a calendar. Reminder behavior is still open. Keep company application tracking out of scope.

## 0.5 — Project evidence

Organize development projects, milestones, and links to work. Confirm the exact project workflow before implementation.

## 0.6 — Connections

Investigate external account connections and contest schedule imports. Implement sources only after checking their available data and access methods. Keep manual entry available.

## 0.7 — Insights

Add historical views and explanations of patterns across tracks and outcomes, grounded in saved activity.

## 0.8 — AI review

Compare a hosted ChatGPT API with a local model using quality, cost, response time, setup effort, and privacy. Add an optional, editable review draft alongside manual reflection. Keep charts tied to app data.

## 0.9 — Release readiness

Refine accessibility, responsive behavior, motion settings, reliability, privacy, and backup/export. Decide whether the first release remains local or is deployed. Add authentication before online access.

## 1.0 — Dependable personal release

Deliver the agreed personal preparation workflow with accurate setup and usage documentation. Keep the data model ready for multiple users; actual multi-user accounts are a later release.
