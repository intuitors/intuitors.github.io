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

## What is inside

- Dashboard with a practice-readiness estimate, recent answers, and a mock recommendation
- Official domain, task, and skill browser, plus a lesson for every skill
- Service handbook, comparisons, and patterns
- Practice quizzes, including multiple response, where every correct option is required
- Scenario lab with partial credit only where the rubric allows it
- Flashcards with Know / Almost / Again
- A 75-question, 180-minute mock that scores every item and keeps history
- Search, glossary, notes, bookmarks, and settings

An AI tutor is not connected. The settings page says so. The app does not invent tutor replies.

## Content and sources

Official facts were checked on 28 November 2026. The register is in [docs/SOURCES.md](docs/SOURCES.md). Learner data and scoring rules are in [docs/DATA_MODEL.md](docs/DATA_MODEL.md). What was verified, and what is still thin, is in [docs/IMPLEMENTATION_REPORT.md](docs/IMPLEMENTATION_REPORT.md). The audit scorecard is in [docs/AUDIT_REPORT.md](docs/AUDIT_REPORT.md).

Content version: `2026-11-28.2`.
