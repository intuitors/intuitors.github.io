# Second-stage audit report — AWS SAP-C03

Checked on 28 November 2026. Content version `2026-11-28.2`.

This is the evidence report for the audit against `Grok_Agent_Build_Brief_AWS_SAP-C03.md`. A passing build is not treated as proof that every requirement is met. UI checks ran in happy-dom. They are not a desktop browser and not a phone.

How the app is built and where the data lives is in [IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md). Scoring and persistence are in [DATA_MODEL.md](DATA_MODEL.md). Official sources are in [SOURCES.md](SOURCES.md).

## 1. Overall status

The app in this repository is a working local study tool for AWS Certified Solutions Architect – Professional (SAP-C03). It has the five official domains, 115 skills, original lessons, a question bank, flashcards, a scenario lab, and a 75-question mock. The mock scores every question and says the percentage is not an AWS scaled score.

It is not fully verified. Responsive layout, keyboard shortcuts, contrast, and a click-through in a real browser were not done. Comparison tables do not carry every template row. A few settings actions were not clicked. Topics that move quickly stay marked `needs-review`.

There is no backend, no account, no model API, and no service worker. Learner state is in `localStorage` under `sap-c03-learner-v1`.

## 2. Audit scorecard

PASS means the behaviour was exercised in Vitest, happy-dom, or a direct check of content the validator enforces. A page or button existing was not enough.

| Area | Status | What was actually checked |
| --- | --- | --- |
| A. Dashboard | PASS | The dashboard renders in the UI suite. After the audit it shows readiness, domain bars, resume links, recent answers, and a mock recommendation that is a timing rehearsal, not a pass prediction. |
| B. Learning path | PARTIAL | Week lengths 2, 4, 6, 8, 12, and custom, plus the diagnostic entry, are in the page. The path screen was not opened in the UI suite. Diagnostic recording is covered by the reducer test, not by clicking Start diagnostic. |
| C. Domain explorer | PASS | All 115 skills are in the blueprint and the validator. The UI suite opened Domains, set Time to “over 30 minutes,” and saw `0 skills`, which matches the blueprint lesson times. Service and difficulty use the same filter control and were not selected on their own. |
| D. Handbook | PASS | The UI suite opened Amazon EventBridge and marked it learned. Search, scope labels, and learned/revise marks are on the service page. Grouping by category or exam domain is implemented. The domain grouping control was not clicked. Out-of-scope services are labelled and are not taught as current targets. |
| E. Practice centre | PASS | A two-question quiz with explanations deferred was submitted in happy-dom. Two attempts were stored, including a blank scored incorrect. Multiple-response scoring is unit-tested: credit only when the selected set equals the correct set. |
| F. Scenario lab | PASS | One scenario was scored with nothing selected, and the attempt was stored. The validator requires all 15 exercise types and at least two decisions per scenario. Those types were not each clicked. |
| G. Flashcards | PASS | A card was graded Know and `lastGrade` was stored. Spaced-repetition intervals are unit-tested. Creating a custom deck and adding a card to it were not clicked. |
| H. Mock exams | PASS | A 75-question mock was started, one item was answered, the unanswered acknowledgement was checked, and the result said it is not the official scaled score. The same result was still there after a remount. Domain counts and “all correct choices required” are unit-tested. Per-question time is unit-tested at 30s and 60s for two questions. |
| I. Progress | PASS | After the deferred quiz, Progress showed “How the answers break down” and a first-attempt line of 0/2 or 1/2. The page also lists the daily trend, confidence, repeated wrong choices, and the revision queue. Those extra blocks were not asserted one by one. |
| J. Search | PASS | Searching `RTO` returned the glossary entry and other hits. The DMS alias is unit-tested. |
| K. Settings and sources | PARTIAL | Dark theme was saved and read back. The settings page says the AI tutor is not connected. A version 2 import is rejected in a unit test. The import file picker and the typed `RESET` control were not clicked. |
| Lessons | PASS | Skill 2.1.1 was opened, the scenario check was answered, and the attempt survived a remount. The validator requires a lesson and at least three assessment items for every official skill. Not all 115 lessons were opened. |
| Question bank | PASS | `validateContent()` returned no errors and no warnings: 230 bank questions, at least 30 per domain, scenario-heavy and multiple-response quotas, five case studies per domain, at least 20 cross-domain questions, 155 flashcards, 25 scenarios. |
| Comparisons | PARTIAL | 21 comparisons render, including the boundary and the exam-wording notes. Every table now says prices and quotas are not quoted. Scaling, durability, security, and network are not a separate row on every comparison. |
| Glossary | PASS | The required terms from the brief are in `src/content/glossary.ts` (82 entries), including RTO, RPO, SLA, SLI, SLO, error budget, delivery semantics, SCP, RCP, and the other listed terms. Each term was not opened in the UI. |
| Responsive layout and accessibility | NOT VERIFIED | No browser. Keyboard shortcuts, the warning tone, contrast, and the 980px layout were not exercised. The shortcut handler and the layout rules are in the code. |
| Line-by-line re-check of the five domain pages | NOT VERIFIED | The exam-guide overview and the certification page were fetched again on 28 November 2026. The 115 skill statements were not re-diffed against the five domain pages in this pass. |

**12 PASS, 3 PARTIAL, 0 FAIL, 2 NOT VERIFIED.**

The 12 PASS rows are Dashboard, Domain explorer, Handbook, Practice, Scenario lab, Flashcards, Mock exams, Progress, Search, Lessons, Question bank, and Glossary.

## 3. Defects found and fixed

### Deferred quizzes never updated mastery

Practice with “explain at the end,” including the diagnostic, stored the session and did not write attempts. Readiness and “review incorrect” ignored those answers.

Submit now writes one attempt per question. A blank is incorrect. An answer already checked is not written again. A second submit does not duplicate the rows.

Evidence: `src/lib/core.test.ts` (“records an end-of-quiz submission once, including a blank” and “does not record a checked question a second time”) and the happy-dom quiz that finds two stored attempts.

### Mock timing was the length of the sitting

Time on a question used to run from the first click until the whole exam was submitted. Unopened questions inherited that duration.

Time is now the seconds that question was on screen, added when the learner leaves it or submits. Unopened questions stay at 0.

Evidence: reducer test “measures time on the open exam question instead of the whole sitting” expects 30 seconds and 60 seconds.

### Eight domain 3 questions pointed at task IDs

These bank items listed a task id inside `skillIds`:

| Question | Was | Now |
| --- | --- | --- |
| `q-d3-004` | `1.1` | `1.1.4` |
| `q-d3-012` | `2.1` | `2.1.4` |
| `q-d3-016` | `1.4` | `1.4.1` |
| `q-d3-018` | `2.4` | `2.4.4` |
| `q-d3-024` | `5.1` | `5.1.2` |
| `q-d3-035` | `4.2` | `4.2.1` |
| `q-d3-037`, `q-d3-038` | `5.3` | `5.3.1` |

`validateContent()` now fails if a question maps to a skill or task id that is not in the blueprint.

### Results, progress, and review were thinner than the brief

- Mock results show skill, task, time per question, and confidence calibration.
- Progress shows first versus repeat accuracy, a daily trend, confidence against correctness, repeated wrong choices, and the revision queue.
- The dashboard lists recent answers. The mock recommendation is a timing rehearsal, not a pass prediction.
- The domain explorer filters by service, difficulty, and time. The handbook groups by category or exam domain.
- Explanations list why each option is weaker, link a similar question, and link a related flashcard.
- A second click on “Score this design” does not save a second scenario attempt.
- Comparison tables state that this app does not quote prices or numeric quotas.

## 4. Remaining gaps

- The learning-path screen was not opened in the UI suite. Week buttons and the diagnostic link are in the code. Diagnostic persistence was tested in the reducer, not by clicking Start diagnostic.
- Settings theme and the “AI tutor is unavailable” notice were tested. The import file picker and the typed `RESET` control were not clicked.
- Comparisons explain the choice. They do not each have separate rows for scaling, durability, security, and network.
- “Choose this option only if the stem no longer has the requirement it misses” is a standard sentence plus that option’s own note. It is not a bespoke alternative design written for all 230 items.
- All 15 scenario exercise types are in the catalogue. They were not each clicked. The lab test scores one scenario with nothing selected.
- Lightsail, Braket, GameLift, IoT, and WorkSpaces are out of scope or removed since SAP-C02. They are not given a fake domain. The handbook groups them as “Not a SAP-C03 study target.”
- No offline mode and no AI tutor. Neither is faked.
- The production JavaScript file is one chunk: `dist/assets/index-CxaAd5im.js`, 2,643.15 kB (gzip 716.32 kB). Vite warns that it is over 500 kB.
- Dev-dependency audit findings from the same day were left in place. `npm audit fix --force` was not run. `package.json` and the lockfile were not changed during the audit, so that audit was not run again.
- There is no lint script.

Fast-moving topics stay `needs-review`: durable Lambda, Bedrock AgentCore and related features, KMS ML-DSA / ML-KEM, resource control policy coverage, Database Savings Plans eligibility, AWS Transform versus the rehost path, CodeCommit for new customers, Application Recovery Controller details, and Data Transfer Terminal eligibility and pricing. The app does not invent quotas, prices, or API parameters.

## 5. Test results

Commands run on 28 November 2026 after the fixes:

| Command | Result |
| --- | --- |
| `npm test` | 3 files, 24 tests, all passed |
| `npx tsc --noEmit` | Passed |
| `npm run build` | Passed, with the chunk-size warning above |
| Lint | No script. Not run |
| `npm run dev` | Vite on `127.0.0.1:5173` returned HTTP 200 for `/` and `/learn/1.1.1`. Unknown paths also return 200 because the dev server serves the single-page shell. The server was stopped after the check. |

`npm test` is `vitest run`. The 24 tests are 17 in `src/lib/core.test.ts`, 1 in `src/content/content.test.ts`, and 6 in `src/pages/app.test.tsx`.

Unit tests cover multiple-response scoring, mastery thresholds, readiness under eight attempts, spaced repetition, a 75-question paper and a 20-question mix, scenario partial credit, the study plan, the DMS search alias, version-1 import rejection, CSV export, streaks, deferred-reveal recording, no double-counting when a checked quiz is submitted, exam time on the open question, and confidence versus repeated distractors.

The content test fails if `validateContent()` returns any error or warning. It passed. That check includes a lesson and at least three assessment items per official skill, bank quotas, case studies, cross-domain items, 100 flashcards, 25 scenarios, official skill and task ids, and every scenario exercise type.

UI tests in happy-dom:

- Dashboard, Amazon EventBridge, mark learned, dark theme saved
- Lesson 2.1.1 scenario check, attempt still present after remount
- Practice option, flashcard Know, search `RTO`
- Scenario scored with nothing selected, attempt stored
- 75-question mock, one answer, submit with the unanswered acknowledgement, result is not the official scaled score, result still listed after remount
- Two-question quiz with explanations deferred, one answer, submit, two stored attempts including an incorrect blank, Progress first-attempt line, domain explorer “over 30 minutes” shows 0 skills

Keyboard shortcuts, sound, vibration, and the two responsive layouts were not exercised.

`npm audit --omit=dev` earlier the same day reported 0 production findings. The full `npm audit` reported 4 issues in devDependencies only (Vitest, happy-dom, tinypool). Those were not “fixed” with `npm audit fix --force`.

## 6. SAP-C03 verification

Re-fetched on 28 November 2026:

- Exam guide: https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03.html
- Certification page: https://aws.amazon.com/certification/certified-solutions-architect-professional/

Confirmed from those two pages:

- Five domains, weighted 25%, 25%, 15%, 15%, and 20%.
- 65 scored questions plus 10 unscored questions that are not identified on the exam. 75 questions are presented.
- Multiple choice has one correct response and three distractors. Multiple response requires every correct response.
- Unanswered questions are incorrect. There is no penalty for guessing.
- Results are a scaled score from 100 to 1,000. The minimum passing score in the exam guide is 750. Scoring is compensatory: a section pass is not required.
- Certification page: 180 minutes, 75 questions, 300 USD list price, Pearson VUE or online proctoring, languages English, Japanese, Korean, Portuguese (Brazil), Simplified Chinese, and Spanish (Latin America), valid for 3 years. Recommended experience is 2 or more years.

The app scores all 75 practice questions and says that percentage is not the official scaled score. Secondary write-ups that say the passing score is 720 are not used. That conflict is noted on the Sources page and in [SOURCES.md](SOURCES.md).

Domain pages, the in-scope list, and the SAP-C02 comparison page were the sources for the blueprint on the same date. They were not fetched again line by line in this audit. Skill counts in the app remain 34, 24, 19, 17, and 21 (115). Mock rounding is 19 / 19 / 11 / 11 / 15. The mixed 20-question quiz is 5 / 5 / 3 / 3 / 4.

A text scan of lessons, questions, flashcards, and scenarios did not find invented Gbps figures, invented retry counts, or a claim that 720 is the passing score. Numbers such as a 30-minute downtime limit or a 40 TB archive inside a scenario are the customer’s requirement, not an AWS default. One distractor says global tables are free. That option is the wrong answer.

Catalogue counted from the JSON files: 115 lessons, 230 bank questions, 155 flashcards, 25 scenarios, 114 services, 21 comparisons, 14 patterns, 82 glossary entries. No duplicate question stems. No scenario was missing its required sections.

## 7. How to run

Node.js 20 or newer.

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

Progress stays in this browser under `sap-c03-learner-v1`. Settings can export JSON, export an attempts CSV, import a version 1 file, or erase progress after `RESET` is typed. There is no account and no sync.

## 8. Highest-priority remaining work

1. Click through a lesson, a mock, and the handbook in a real browser at desktop and phone width, including Alt+Arrow shortcuts and the timer warning.
2. Re-read the `needs-review` topics against current AWS docs before relying on them.
3. Add the missing comparison dimensions only where they decide the choice, still without quoting prices or quotas.
