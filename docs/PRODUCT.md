# Product scope and design

## Purpose

Keep preparation activity for internship season in one place, make it easy to record work, and help the user review what they have done across CP, DSA, DL, and development.

## Audience and initial boundary

The first user is the project owner. The initial product is a preparation journal, not a job application tracker. Public account activity and contest imports are introduced in 0.6; online access and AI assistance remain later work.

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

### Planned multi-page experience

The app will move from one long dashboard to a small set of focused pages. The home page will show this week's activity so far, weekly goals, preparation tracks, recent activity, and events today or within the next seven days. Clear actions will lead to logging a session, opening the calendar, managing projects, and opening weekly goals. The session logging page will contain only the session form. The sidebar will navigate between pages and reflect the page currently open.

Connections and weekly review are not part of the planned primary experience. Their current implementations remain in the codebase until the redesign reaches those areas; do not expand them as product features in the meantime.

The redesign will be implemented in small steps, keeping the app usable after each step. Folder reorganization will follow the same incremental approach, grouping web code by feature and keeping the separate API organized by domain.

### Current route phase

The home page summarizes the week, goals, tracks, recent activity, and near-term events, with direct actions for logging, the calendar, projects, and goals. Logging, full activity history, calendar, projects, and goal management have separate routes. Connections and Weekly review are no longer part of the active page flow; their older components remain in the repository until the folder cleanup phase.

Events for contests, registration dates, coursework, and project milestones appear in the calendar and dashboard from 0.4. Actual company application tracking and interview pipelines are out of scope for now.

### Events (0.4)

- Event types: contest (with optional registration deadline), coursework deadline, and project milestone.
- Events are all-day by default. Users may switch to timed events; end date/time is optional.
- Event status is upcoming, completed, or cancelled.
- Show an upcoming list and month/week calendar views. Reminders are deferred.

### Project evidence (0.5)

- Projects track name, description, status, tech stack, repository URL, and demo URL.
- DEV sessions can optionally link to a project; deleting a project unlinks sessions but preserves their journal entries.
- Project milestones are calendar events with planned, in-progress, or completed status and up to 20 evidence links.
- Deleting a project also deletes its milestones; the calendar refreshes immediately.

### Connections (0.6)

- Choose a look-ahead window of 30 days, 3, 6, or 12 months before importing upcoming Codeforces contests into the calendar. Imports are deduplicated by Codeforces contest ID and can still be edited or deleted like manually entered events.
- View recent public activity from GitHub and Codeforces, plus recent accepted submissions from LeetCode, by entering account usernames. This is read-only; it does not create or change journal sessions. Usernames are stored in browser local storage.
- The LeetCode activity query is unofficial and may stop working if its public endpoint changes.
- Keep manual calendar entry available. Additional account connections and contest sources require a separate data and access review.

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

AI is a later, optional review aid. The user can write reflections manually and may request an editable AI draft. Charts should be grounded in recorded data; AI may help interpret or propose views of that data.
