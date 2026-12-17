# Intern Tracker web app

This package contains the Next.js App Router interface for the Intern Tracker.

## Run locally

From this directory, run `npm run dev` and open http://localhost:3000.

## Current screen

- The home route is in `src/app/page.tsx`.
- Shared document setup and metadata are in `src/app/layout.tsx`.
- The dashboard uses `src/app/page.module.css` and the global theme tokens in `src/app/globals.css`.
- Dark is the default theme. The header toggle switches to the original light palette and saves the choice in the browser.
- The dashboard is currently a visual shell; session data is not connected to the API yet.

See the repository root README and `../docs/` for product scope, architecture, and the version roadmap.
