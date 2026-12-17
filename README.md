# Intern Tracker

A personal-first web app for organizing internship preparation across competitive programming (CP), data structures and algorithms (DSA), deep learning (DL), and development.

## Current status

The product design, architecture direction, and 0.1 roadmap are approved. The application code has not been scaffolded yet; this repository currently captures the project plan.

## Agreed direction

- Manual activity logging first, with a shared session form.
- Next.js App Router for pages, a separate Express REST API, TypeScript, Mongoose, and local MongoDB.
- Local use without login in 0.1; records include an owner field so accounts can be added later.
- A print-inspired training journal visual style, with warm neutrals, ink-dark text, vermilion and cobalt accents, and restrained animation.
- Historical charts are welcome. Progress bars, streaks, scores, and gamified goal indicators are out.
- Optional AI-written review drafts are planned for 0.8, alongside user-written reflections.

## Documentation

- Product scope and design: docs/PRODUCT.md
- Version roadmap: docs/ROADMAP.md
- Architecture and data model: docs/ARCHITECTURE.md
- Approved decisions and open questions: docs/DECISIONS.md

## Planned local development

The 0.1 app is intended to run locally with a Next.js web app, an Express API, and MongoDB running on the development machine. Setup instructions will be added once the app scaffold exists.
