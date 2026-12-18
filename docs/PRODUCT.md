# Product scope and design

## Purpose

Keep preparation activity for internship season in one place, make it easy to record work, and help the user review what they have done across CP, DSA, DL, and development.

## Audience and initial boundary

The first user is the project owner. The initial product is a preparation journal, not a job application tracker. Account connections, contest imports, online access, and AI assistance arrive in later releases.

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

The dashboard emphasizes a small today focus, recent sessions, and a calm weekly recap. The recap is computed from saved activity, such as session counts and time per track. Users can write a weekly reflection; AI can optionally draft one later.

Events for contests, registration dates, coursework, and project milestones appear in the calendar and dashboard from 0.4. Actual company application tracking and interview pipelines are out of scope for now.

## Progress presentation

Mixed weekly goals may combine hours, session counts, and concrete outputs. Historical charts are allowed. The interface will not use progress bars, streaks, scores, or gamified completion indicators.

## Visual direction

A print-inspired training journal with editorial headings, compact statistics, and clear historical charts. The current interface uses warm accents and system fonts. Dark is the default theme, with the original light palette retained as a user-selectable option. Motion should support navigation and feedback without distracting from the work.

## AI direction

AI is a later, optional review aid. The user can write reflections manually and may request an editable AI draft. Charts should be grounded in recorded data; AI may help interpret or propose views of that data.
