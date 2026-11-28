# Implementation report

Checked on 28 November 2026. The body below describes content version `2026-11-28.5`. Phase 3.1 moved the app to `2026-11-28.6`. That evidence is in [../PHASE_3_1_VERIFICATION_REPORT.md](../PHASE_3_1_VERIFICATION_REPORT.md). The scorecard for the app before the visual studio is in [AUDIT_REPORT.md](AUDIT_REPORT.md). The studio snapshot is in [PHASE_3_REPORT.md](PHASE_3_REPORT.md). Section 9 of the audit report separates an earlier headless Chromium pass from Vitest and happy-dom.

## What was built

A local SAP-C03 study app in this repository root. It is a Vite, React, and TypeScript single-page app. Official task and skill statements are copied into the blueprint. Lessons, questions, flashcards, and scenarios are original practice material mapped to those skills.

There is no backend, no account, and no model API. Learner state is stored in `localStorage` under `sap-c03-learner-v1`.

## Routes

| Path | What works |
| --- | --- |
| `/` | Readiness, counts, streak, domain bars, resume links, recent answers, mock recommendation |
| `/path` | Week plan from mastery and the diagnostic |
| `/domains`, `/domains/:domainId` | All five domains, tasks, and 115 skills |
| `/learn/:skillId` | Lesson, scenario check, notes, bookmark, completion, gated skip |
| `/practice`, `/practice/session` | Quick, blueprint mix, adaptive, custom, incorrect, flagged, revision, and diagnostic quizzes |
| `/lab`, `/lab/:scenarioId` | 25 scenarios, diagram, decisions, scoring, notes, bookmark |
| `/cards` | Due and custom decks, Know / Almost / Again, personal cards |
| `/exam`, `/exam/session`, `/exam/results/:attemptId` | 75 questions, 180 minutes, flags, optional confidence, submit, domain, task, and skill breakdown, time per question |
| `/handbook`, `/handbook/services/:serviceId` | 114 services, scope labels, learned / revise marks, notes |
| `/handbook/compare`, `/handbook/compare/:comparisonId` | 21 comparisons |
| `/handbook/patterns/:patternId` | 14 patterns |
| `/glossary`, `/glossary/:termId` | 82 terms |
| `/studio`, `/studio/:visualId` | Five interactive prototypes: landing zone, Transit Gateway, disaster recovery, event patterns, database decision tree |
| `/search` | Lessons, services, questions, cards, scenarios, glossary, comparisons, and visual prototypes |
| `/progress` | Mastery list, first vs repeat accuracy, daily trend, confidence, repeated distractors, revision queue |
| `/notes`, `/bookmarks` | Create, open, and delete local notes and bookmarks |
| `/sources` | Exam logistics and the source register |
| `/settings` | Theme, type size, motion, plan length, exam options, export, import, reset |

Multiple-response questions score only when every correct option is selected and no incorrect option is selected. Unanswered mock items are incorrect. The result page says the percentage is not an official scaled score.

## Stack

- React 19, React Router 7, TypeScript, Vite 6.4.6
- Vitest 4.1.12, Testing Library, happy-dom 21.0.4
- No Tailwind and no server
- Routes are `React.lazy`. The dashboard does not import question, scenario, or flashcard bodies.
- Content JSON is imported at build time from `src/content/{lessons,questions,flashcards,scenarios}`
- Scoring, mastery, readiness, exam assembly, spaced repetition, and import live in `src/lib`
- Pages dispatch one reducer in `src/lib/learner.ts`. Storage key `sap-c03-learner-v1`, schema version 1.

The questions chunk is still large because lesson-check questions are built from the lesson files. Vite warns that `questions-BXM4yCaG.js` is over 500 kB. The build succeeds. The dashboard’s first script list, recorded in Chromium, does not include that file.

## Commands and results

```bash
npm install
npm test
npm run build
npm run dev
npm run preview
```

On 28 November 2026, after the follow-up pass:

- `npm test` — Vitest 4.1.12, 3 files, 26 tests, all passed
- `npx tsc --noEmit` — passed
- There is no lint script in `package.json`. Lint was not run.
- `npx vite build` — succeeded. Entry `dist/assets/index-DnZsVCKS.js` is 23.95 kB (gzip 7.54 kB). `framework-DnyLTAJB.js` is 263.04 kB (gzip 83.54 kB). `questions-BXM4yCaG.js` is 1,720.05 kB (gzip 448.39 kB). CSS is 8.09 kB. Vite warns on the questions chunk.
- `npm audit` — 0 findings. The upgrade is commit `220290c` on `chore/dev-dependency-upgrades`. `npm audit fix --force` was not run.
- Headless Chromium against `vite preview` — 49 checks passed, 0 failed. Details and the happy-dom list are in [AUDIT_REPORT.md](AUDIT_REPORT.md). Gzip figures are from the Vite log. The browser recorded script URLs, not transferred bytes.

## Tests that actually ran

Unit tests cover multiple-response scoring, mastery thresholds, readiness with fewer than eight attempts, spaced repetition, a 75-question paper and a 20-question mix, scenario partial credit, the study plan, the DMS search alias, version-1 import rejection, CSV export, streaks, deferred-reveal quiz recording, no double-counting when a checked quiz is submitted, exam time on the open question, and confidence versus repeated distractors. The content validator also rejects a question mapped to a skill or task id that is not in the blueprint, and it requires every scenario exercise type.

`src/content/content.test.ts` fails if the catalogue has any error or warning from `validateContent()`. It passed. That check includes a lesson and at least three assessment items per official skill, bank quotas, case studies, cross-domain items, 100 flashcards, and 25 scenarios.

UI tests render the app in happy-dom. They are not a desktop browser and not a phone:

- Open the dashboard, a service, mark it learned, switch to dark, and read the saved state back
- Answer the 2.1.1 lesson check and see the attempt after a remount
- Select a practice option, grade a flashcard Know, and search for RTO
- Score a scenario with nothing selected and keep the attempt
- Start a 75-question mock, answer one item, submit with the unanswered acknowledgement, see the “not an official scaled score” result, and find that result again after a remount
- Start a two-question quiz with explanations deferred, answer one item, submit, and find two stored attempts, including an incorrect blank. Open Progress and see the first-attempt line. Filter the domain explorer to lessons over 30 minutes and see 0 skills.

Headless Chromium, not happy-dom, exercised Alt+Arrow, Alt+F, Alt+S, the exam warning class, the polite announcement, import, reset, and the 1280 and 390 layouts. The warning tone was not played. Sound stayed off. Contrast was not measured. See the audit report.

## Catalogue

| Item | Count |
| --- | --- |
| Lessons | 115, one per official skill |
| Bank questions | 230 (domain 1: 68, 2: 48, 3: 38, 4: 34, 5: 42) |
| Lesson scenario checks | 115, merged into the question list as `q-apply-<skill>` |
| Multiple-response bank items | 76 |
| Scenario-heavy bank items | 188 |
| Cross-domain bank items | 36 |
| Case studies | 5 per domain, two questions each |
| Flashcards | 155 |
| Architecture scenarios | 25, three decisions each |
| Services | 114 |
| Comparisons | 21 |
| Patterns | 14 |
| Glossary entries | 82 |
| Visual prototypes | 5 |

Mock domain counts are 19 / 19 / 11 / 11 / 15. The test that builds a paper found no shortages.

## Where facts live

- Official statements and weights: `src/content/blueprint.ts`
- Source register and the conflict between passing score 750 and secondary claims of 720: `src/content/sources.ts` and [SOURCES.md](SOURCES.md)
- Objective links on each lesson, question, card, and scenario (`skillIds`, `domainIds`)
- Learner rules: [DATA_MODEL.md](DATA_MODEL.md)

## Acceptance

| Criterion | Status |
| --- | --- |
| App runs locally with documented commands | Pass. `npm test` and `npm run build` were run |
| Major areas connected | Pass, in the UI tests above |
| Every domain, task, and skill is browsable | Pass. 115 skills, validator clean |
| Lesson, question review, flashcards, timed mock | Pass in happy-dom |
| Progress survives a reload | Pass for the lesson attempt and the mock result, via remount |
| Search and navigation | Pass for RTO search and the routes in the UI tests |
| Responsive layout | Partial. Chromium at 1280×800 and 390×844. Contrast not measured |
| Sources dated | Pass. Verification date 2026-11-28 |
| AI tutor | Not built. Settings says it is unavailable |
| Cross-device sync | Not built. Export and import are local files |
| Offline hard refresh | Not supported. No service worker |

## Limitations

- Fast-moving topics are marked `needs-review`: durable Lambda, Bedrock AgentCore and related features, KMS ML-DSA / ML-KEM, resource control policy coverage, Database Savings Plans eligibility, AWS Transform versus the rehost path, CodeCommit for new customers, Application Recovery Controller details, and Data Transfer Terminal eligibility and pricing. The app does not invent quotas, prices, or API parameters.
- Pattern and comparison prose is teaching material. It is not a quotation of an official objective.
- A practice percentage is not an AWS scaled score and is not a pass prediction.
- Personal revision cards are created from misses on this device. They are labelled and are not verified bank cards.
- The questions chunk is 1,720.05 kB. The dashboard does not download it.

## Second-stage fixes

- End-of-quiz and diagnostic submissions now store every question, including blanks, and do not store a checked answer twice.
- Time on a mock question is the time that question was open, not the time from the first click until the whole exam was submitted.
- Results show skill, task, time, and confidence calibration. Progress shows first versus repeat accuracy, a daily trend, confidence, repeated wrong choices, and the revision queue.
- The dashboard lists recent answers and recommends a mock only as a timing rehearsal.
- The domain explorer filters by service, difficulty, and time. The handbook groups by category or exam domain.
- Eight domain 3 questions that pointed at a task id (`1.1`, `2.1`, `1.4`, `2.4`, `5.1`, `4.2`, `5.3`) now point at the matching skill.
- Explanations list why each option is weaker, link a similar question, and link a related flashcard. Comparison tables state that prices and quotas are not quoted.

## Follow-up already done

- Comparison rows for scaling, durability, security, and networking were added where they change the choice. A test locks the column counts.
- Needs-review topics were rechecked against AWS pages on 28 November 2026. The flag stays. Outposts failure modes and a single EKS Anywhere provider list were not closed.
- Routes are code-split. Chromium’s first load of `/` did not request the questions chunk.
- Vitest 4.1.12 and happy-dom 21.0.4 are installed on `chore/dev-dependency-upgrades`. `npm audit` is clean. Tests were rerun.

## Phase 3

The visual studio is in the same app. Routes, interactions, sources, tests, the Chromium pass, and the bundle split are in [PHASE_3_REPORT.md](PHASE_3_REPORT.md).

On 28 November 2026, after that work:

- `npm test` — Vitest 4.1.12, 5 files, 48 tests, all passed
- `npm run build` — `tsc --noEmit` and Vite 6.4.6 succeeded. Entry `index-CASD2JLK.js` is 24.56 kB (gzip 7.68 kB). `questions-3k81VCia.js` is still 1,720.05 kB (gzip 448.39 kB). Studio and prototype chunks are separate. Chromium’s first load of `/` did not request them or the questions chunk.
- There is still no lint script.
- Headless Chromium, not happy-dom, opened all five prototypes at 1280×800 and the landing zone plus disaster recovery at 390×844, in light and dark, with reduced motion on the event prototype. Console errors: 0. The preview server was stopped.

## Next

1. Re-diff the 115 skill statements against the five current domain pages.
2. Re-read Outposts failure modes before using Outposts as a failure design.
3. Listen for the warning tone with sound enabled, and check contrast.
4. Click the learning-path week controls and Start diagnostic.
5. Split the 1,720.05 kB questions chunk if lesson and practice loads need to be smaller.
