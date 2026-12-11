# Intuitors · Multi-Track Study Routes (`intuitors.github.io`)

A zero-build, offline-ready, GitHub Pages-ready multi-track learning hub featuring editorial **Figtree** typography, `light-dark()` themes, interactive Metro Route Maps, **In Plain Words** analogies, `<abbr>` inline tooltips, active-recall flashcards, 75-question timed mocks, and an optional browser-local **Gemini AI Coach**.

## Directory Structure
```text
.
├── index.html                        # Intuitors Landing Hub (track catalog + cross-track progress + global Gemini settings)
├── .nojekyll                         # Serves static files directly on GitHub Pages
├── shared/
│   ├── styles.css                    # Shared FE UI/UX Craft design system
│   ├── engine.js                     # Shared track engine (Metro Map, Guide, Flashcards, Exam, Search, Coach)
│   ├── registry.js                   # Track catalog metadata rendered on the Landing Hub
│   └── favicon.svg
├── tracks/
│   └── aws-sap-c03/                  # AWS Certified Solutions Architect – Professional (SAP-C03)
│       ├── index.html
│       ├── track.js                  # Track-specific metadata, weights, day mapping & AI coach prompt
│       ├── data.js                   # 33-day roadmap, domain diagrams, DR simulator & 72-term glossary
│       ├── study_material.js         # 22 deep topic explanations + In Plain Words analogies
│       ├── flashcards.js             # 40 active-recall flashcards
│       ├── questions.js              # 75 weighted SAP-C03 questions
│       ├── STUDY_PLAN.md
│       └── ABBREVIATIONS_GLOSSARY.md
└── .agents/skills/fe-ui-ux-craft/    # Reusable FE UI/UX Craft skill
```

## Local Usage
Open [index.html](file:///Users/sylenthira/Projects/aws-sap/index.html) directly in your browser (`open /Users/sylenthira/Projects/aws-sap/index.html`), or jump straight to the AWS track at [tracks/aws-sap-c03/index.html](file:///Users/sylenthira/Projects/aws-sap/tracks/aws-sap-c03/index.html).

## Deploying to `https://github.com/intuitors/intuitors.github.io`
Copy or push the contents of `/Users/sylenthira/Projects/aws-sap/` to the `main` branch of `intuitors/intuitors.github.io` with GitHub Pages configured to **Deploy from a branch: `main` / `(root)`**. No Node build step is required.

## Adding a New Intuitors Track Later
1. Copy `tracks/aws-sap-c03/` to `tracks/<new-slug>/`.
2. Update `track.js`, `data.js`, `study_material.js`, `flashcards.js`, and `questions.js` for the new topic (`shared/engine.js` and `shared/styles.css` need zero edits).
3. Register the new track entry in [shared/registry.js](file:///Users/sylenthira/Projects/aws-sap/shared/registry.js).
