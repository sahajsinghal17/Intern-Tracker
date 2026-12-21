# Decision log

## Approved

| ID | Decision | Rationale | Date |
|---|---|---|---|
| D-001 | Personal-first preparation tracker for CP, DSA, DL, and development | Keep 0.1 focused on the user's preparation workflow | 2026-12-17 |
| D-002 | Manual-first activity capture | Make the core journal useful before external integrations | 2026-12-17 |
| D-003 | Shared session fields: track, work item, duration, link, date, result, notes | Supports all four tracks; work item, duration, and link are mandatory | 2026-12-17 |
| D-004 | Track-specific session details begin in 0.2 | Keep the first form consistent and low-friction | 2026-12-17 |
| D-005 | No progress bars, streaks, scores, or gamified completion indicators | Present activity without turning preparation into scorekeeping | 2026-12-17 |
| D-006 | Historical charts are allowed | Use charts to inspect past activity and trends | 2026-12-17 |
| D-007 | Weekly review supports manual reflection and later optional AI drafts | Preserve user ownership while allowing AI assistance | 2026-12-17 |
| D-008 | Events cover contests, registration dates, coursework, and project milestones; application tracking is deferred | Keep current scope focused on preparation | 2026-12-17 |
| D-009 | Next.js App Router plus a separate Express REST API, TypeScript, Mongoose, and MongoDB | Keep navigation and API responsibilities clear while learning MERN | 2026-12-17 |
| D-010 | Local development and local MongoDB first; no login in 0.1 | Simplify the personal first release; add authentication before online access | 2026-12-17 |
| D-011 | Per-record ownerId from 0.1; multi-user accounts later | Prepare data separation without building accounts prematurely | 2026-12-17 |
| D-012 | GitHub destination: sahajsinghal17/Intern-Tracker | User-selected repository for the project documentation and code | 2026-12-17 |
| D-013 | Dark theme is the default; light theme remains selectable and the preference is saved locally | Reduce eye strain while preserving the approved original palette | 2026-12-17 |
| D-014 | All staging, commits, and pushes are performed manually by the project owner | Keep Git history actions under the user's control | 2026-12-17 |
| D-015 | Run local MongoDB through Docker Compose, bound to localhost with a named data volume | Keep setup project-scoped and data persistent across container stops | 2026-12-17 |
| D-016 | Use MongoDB 7.0.50 in Docker Compose for this development host | MongoDB 8.0 exits on the Docker host kernel; official MongoDB notes 7.0 is unaffected | 2026-12-17 |
| D-017 | Redesign the long dashboard as a small multi-page preparation app | Keep the home page focused on weekly activity, goals, tracks, recent sessions, and near-term events, with direct paths to logging, calendar, and projects | 2026-12-19 |
| D-018 | Remove Connections as a product milestone; expand Weekly review within the goals experience in 0.7 and 0.8 | External activity connections add little practical value, while reflection remains useful as part of reviewing weekly preparation | 2026-12-19 |
| D-019 | Start 0.8 with Groq's hosted free plan for optional weekly review drafts | Avoid per-request provider charges for the personal prototype; keep the model configurable | 2026-12-19 |
| D-020 | Send only structured weekly totals and goal target/actual values to Groq | Exclude session titles, details, links, results, notes, and saved weekly reflection text from the prompt | 2026-12-19 |
| D-021 | Keep generated review fields separate and apply them individually | Preserve the user's current editor content and require the existing Save action to persist any generated wording | 2026-12-19 |
| D-022 | Use a hosted model for AI review; do not add local-model support in 0.8 | Keep the integration compatible with a future hosted website without requiring a model server on the user's computer | 2026-12-19 |
| D-023 | Use MongoDB Atlas for the database, Vercel for the web app, and Render for the Express API | Use Atlas as the managed database, Vercel's private deployment access for the web app, and Render's regional outbound ranges for an Atlas allowlist | 2026-12-19 |
| D-024 | Polish the UI and add purposeful animations before starting 0.9 release-readiness work | Improve the current experience before deployment and release decisions | 2026-12-19 |
| D-025 | Keep the first hosted version private to one user, with Vercel Authentication and a server-only shared API secret | Avoid public journal access and keep the private API credential out of browser code | 2026-12-19 |

## Open before the relevant milestone

- Decide whether to remove the unused experimental account activity UI/API code during a later cleanup.
- Revisit the free-plan limits and provider data-handling details if the draft feature becomes part of an online release.
- Decide authentication and account recovery before any public deployment; the fixed local owner is not online authorization.
- Before any online access, decide the intended audience (private single user or multiple accounts), authentication and account recovery, web/API hosting, production configuration, and backup/restore approach. The current loopback API and fixed `local-owner` must not be treated as production access controls. See [Online readiness](ARCHITECTURE.md#online-readiness).
