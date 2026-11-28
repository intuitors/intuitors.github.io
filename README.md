# SAP-C03 Command Centre

A local study workspace for the AWS Certified Solutions Architect – Professional exam (SAP-C03). It teaches from the official blueprint, then gives you original practice: lessons, questions, architecture scenarios, flashcards, and a timed mock.

This is not an AWS site, not an official practice exam, and not a prediction of the scaled score. Practice questions are original. They are not exam questions and they are not dumps.

## Run it

Requires Node.js 20 or newer.

```bash
npm install
npm run dev
```

Vite prints a local URL, usually `http://localhost:5173`.

```bash
npm test
npm run build
npm run preview
```

`npm test` runs Vitest. `npm run build` typechecks, then writes `dist/`. `npm run preview` serves that build.

Progress stays in this browser under the localStorage key `sap-c03-learner-v1`. Settings can export JSON, export an attempts CSV, import a version 1 file, or erase progress after you type `RESET`. There is no account and no sync.

## Distribute the production build

The app is a static site. `npm run build` writes `dist/`. There is no server to deploy, no account system, and no cloud sync. Progress stays in the browser that saved it. `dist/` is gitignored. Publish the build output. Do not commit it.

The Vite `base` in this repository is the default `/`. Leave it there. The router has no basename, so a subpath would break both local preview and client routes.

### Local preview

```bash
npm run build
npm run preview
```

Vite prints a local URL, usually `http://localhost:4173`. That server is the production build, not the dev server.

### GitHub Pages at the site root

This fits a user or organization site at `https://<user>.github.io/`, or a custom domain whose files are the contents of `dist/`. `.github/workflows/pages.yml` builds this repository on `main`, copies `dist/index.html` to `dist/404.html`, and publishes the organization site at `https://intuitors.github.io/`.

Routes such as `/studio/landing-zone` exist in the browser. A refresh or a pasted link has no file at that path. Before you upload, copy `dist/index.html` to `dist/404.html`. GitHub Pages returns that file for a missing path, and the app reads the URL. The HTTP status is still 404. That is the Pages fallback.

A project site under `https://<user>.github.io/<repo>/` is not supported. Assets and routes are rooted at `/`.

### Amazon S3 and CloudFront

Upload the same `dist/` files. Do not put credentials in the bucket. The app does not call AWS.

Use a private bucket and CloudFront with origin access control. Add custom error responses for origin HTTP 403 and HTTP 404. Both should return `/index.html` with response code 200. A private bucket answers 403 when the key is missing, so a 404-only rule leaves a refreshed route broken.

Cache the hashed files under `/assets/` for a long time. Cache `index.html` briefly, or not at all, so a new build replaces the old shell.

Do not add accounts, an API, or sync in order to host the site. Those are not part of this app.

## What is inside

- Dashboard with a practice-readiness estimate, recent answers, and a mock recommendation
- Official domain, task, and skill browser, plus a lesson for every skill
- Service handbook, comparisons, and patterns
- Practice quizzes, including multiple response, where every correct option is required
- Scenario lab with partial credit only where the rubric allows it
- Flashcards with Know / Almost / Again
- A 75-question, 180-minute mock that scores every item and keeps history
- Search, glossary, notes, bookmarks, and settings
- Visual studio with five interactive architecture prototypes

An AI tutor is not connected. The settings page says so. The app does not invent tutor replies.

## Content and sources

Official facts were checked on 28 November 2026. The register is in [docs/SOURCES.md](docs/SOURCES.md). Learner data and scoring rules are in [docs/DATA_MODEL.md](docs/DATA_MODEL.md). What was verified, and what is still thin, is in [docs/IMPLEMENTATION_REPORT.md](docs/IMPLEMENTATION_REPORT.md). The audit scorecard is in [docs/AUDIT_REPORT.md](docs/AUDIT_REPORT.md). The single review copy, including the Chromium pass and the open gaps, is [docs/FULL_REPORT.md](docs/FULL_REPORT.md). The visual studio snapshot is in [docs/PHASE_3_REPORT.md](docs/PHASE_3_REPORT.md). The Phase 3.1 re-check is in [PHASE_3_1_VERIFICATION_REPORT.md](PHASE_3_1_VERIFICATION_REPORT.md).

Content version: `2026-11-28.6`.
