# Second-stage audit report — AWS SAP-C03

Checked on 28 November 2026. Content version at the end of the second-stage and follow-up passes was `2026-11-28.4`. The visual studio moved the content version to `2026-11-28.5`. That pass is in [PHASE_3_REPORT.md](PHASE_3_REPORT.md) and is not folded into the scorecard below. Phase 3.1 moved the app to `2026-11-28.6`. That evidence is in [../PHASE_3_1_VERIFICATION_REPORT.md](../PHASE_3_1_VERIFICATION_REPORT.md).

This is the evidence report for the audit against `Grok_Agent_Build_Brief_AWS_SAP-C03.md`. A passing build is not treated as proof that every requirement is met. Automated UI checks ran in happy-dom. A separate pass used headless Chromium. Those two are not the same thing, and this report says which one produced each result.

How the app is built and where the data lives is in [IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md). Scoring and persistence are in [DATA_MODEL.md](DATA_MODEL.md). Official sources are in [SOURCES.md](SOURCES.md).

## 1. Overall status

The app in this repository is a working local study tool for AWS Certified Solutions Architect – Professional (SAP-C03). It has the five official domains, 115 skills, original lessons, a question bank, flashcards, a scenario lab, and a 75-question mock. The mock scores every question and says the percentage is not an AWS scaled score.

A headless Chromium pass on 28 November 2026 opened the main workflows at 1280×800 and 390×844, including shortcuts, the exam warning, import, and reset. Contrast was not measured. The five domain pages were not re-diffed line by line. Topics that move quickly stay marked `needs-review`. The question bank is still one 1,720.05 kB chunk.

There is no backend, no account, no model API, and no service worker. Learner state is in `localStorage` under `sap-c03-learner-v1`.

## 2. Audit scorecard

PASS means the behaviour was exercised. A page or button existing was not enough. “Chromium” below means the headless Chromium run in section 9. “happy-dom” means the Vitest UI file. Do not read one as the other.

| Area | Status | What was actually checked |
| --- | --- | --- |
| A. Dashboard | PASS | Chromium at 1280×800 showed the heading, four metric columns, domain bars, and the footer `2026-11-28.4`. happy-dom also opens the dashboard. |
| B. Learning path | PARTIAL | Chromium opened `/path` at desktop width and again from the phone menu. The heading “Learning path” was visible. The week-length buttons and Start diagnostic were not clicked. Diagnostic recording remains a reducer test. |
| C. Domain explorer | PASS | Chromium opened Domains and Domain 2 (`/domains/d2`, heading “Security, Compliance, and Governance”). happy-dom set Time to “over 30 minutes” and saw `0 skills`. Service and difficulty were not selected on their own. |
| D. Handbook | PASS | Chromium opened Amazon EventBridge and marked it learned (`aria-pressed` true). The same mark is in the happy-dom suite. Grouping by category or exam domain was not clicked. Outposts and EKS Anywhere pages were opened and still say Needs review. |
| E. Practice centre | PASS | Chromium ran Quick practice through Check answer, then a two-question quiz with explanations off. That quiz added two attempts, both incorrect because one item was unanswered. happy-dom covers the same deferred submit. Multiple-response scoring is unit-tested. |
| F. Scenario lab | PASS | Chromium scored one scenario with nothing selected and stored one attempt (`1 / 6 points`). The validator requires all 15 exercise types. Those types were not each clicked. |
| G. Flashcards | PASS | Chromium showed the answer, then graded Know. `lastGrade` was `know`. Spaced-repetition intervals are unit-tested. A custom deck was not created. |
| H. Mock exams | PASS | happy-dom started a 75-question mock, answered one item, submitted with the acknowledgement, and saw the result after remount. Chromium started a mock and did not submit it. In Chromium, Alt+Arrow, Alt+F, and Alt+S behaved as described in section 9. Domain counts and per-question time are unit-tested. |
| I. Progress | PASS | Chromium opened “How the answers break down” and showed `First attempts: 0/4 (0%)` after the lesson check, the quick item, and the two-question quiz in that same browser profile. The daily trend and confidence blocks were not asserted one by one. |
| J. Search | PASS | Chromium opened `/search?q=RTO` and found 34 links whose names contain RTO, including a link named RTO. The search corpus script loaded only on that page. The DMS alias is unit-tested. |
| K. Settings and sources | PASS | happy-dom saved the dark theme. Chromium rejected a version 2 file and invalid JSON, imported a version 1 file (77 daily minutes, dark theme, one note), and erased it only after the field contained `RESET`. The learner version stayed 1. |
| Lessons | PASS | Chromium opened 2.1.1, graded the check as “Not the best design.”, and marked the lesson complete. It also opened 1.1.4 and 2.2.4. happy-dom remounts the 2.1.1 attempt. Not all 115 lessons were opened. |
| Question bank | PASS | `validateContent()` returned no errors and no warnings: 230 bank questions, at least 30 per domain, scenario-heavy and multiple-response quotas, five case studies per domain, at least 20 cross-domain questions, 155 flashcards, 25 scenarios. This is an automated content test, not a browser pass. |
| Comparisons | PASS | A content test requires every row to have one cell per service. Chromium opened messaging, databases, connectivity, purchasing, and infrastructure-as-code. Messaging showed Scaling, Durability, Security boundary, and Networking. Connectivity has no Durability row. Infrastructure-as-code has no Scaling row. The other 16 tables were not opened in the browser. |
| Glossary | PASS | The required terms are in `src/content/glossary.ts` (82 entries). Chromium’s RTO search reached the glossary entry. Each term was not opened. |
| Responsive layout and accessibility | PARTIAL | Chromium checked 1280×800 and 390×844. The menu button is hidden at desktop width and the drawer opens and closes at 390px. The messaging table scrolls inside the page. Keyboard shortcuts and the timer announcement were exercised. Contrast, a screen reader, and the warning tone were not. |
| Line-by-line re-check of the five domain pages | NOT VERIFIED | The exam-guide overview and the certification page were fetched on 28 November 2026. The 115 skill statements were not re-diffed against the five domain pages. |

**14 PASS, 2 PARTIAL, 0 FAIL, 1 NOT VERIFIED.**

The partial rows are the learning path, because the week buttons and Start diagnostic were not clicked, and responsive layout, because contrast, a screen reader, and the warning tone were not checked. The unverified row is the line-by-line domain re-diff.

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

- The learning-path week buttons and Start diagnostic were not clicked. Diagnostic persistence was tested in the reducer.
- Contrast, a screen reader, and the exam warning tone were not checked. Sound stayed off during the Chromium pass, so no tone is claimed. Haptics were left off.
- Chromium did not submit the 75-question mock. happy-dom did.
- Sixteen of the 21 comparison tables were not opened in the browser. Column counts for all 21 are an automated test.
- “Choose this option only if the stem no longer has the requirement it misses” is a standard sentence plus that option’s own note. It is not a bespoke alternative design written for all 230 items.
- All 15 scenario exercise types are in the catalogue. They were not each clicked.
- Lightsail, Braket, GameLift, IoT, and WorkSpaces are out of scope or removed since SAP-C02. They are not given a fake domain.
- No offline mode and no AI tutor. Neither is faked.
- `dist/assets/questions-BXM4yCaG.js` is 1,720.05 kB (gzip 448.39 kB). Vite still warns. The dashboard does not load it. See section 9.
- There is no lint script.
- The five SAP-C03 domain pages were not re-diffed line by line against the blueprint.

Fast-moving topics stay `needs-review`: durable Lambda, Bedrock AgentCore and related features, KMS ML-DSA / ML-KEM, resource control policy coverage, Database Savings Plans eligibility, AWS Transform versus the rehost path, CodeCommit for new customers, Application Recovery Controller details, and Data Transfer Terminal eligibility and pricing. The app does not invent quotas, prices, or API parameters.

## 5. Test results

Commands run on 28 November 2026 after the second-stage fixes, and before the follow-up in section 9:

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

The follow-up commands are in section 9. They replace this paragraph’s “not exercised” claim for shortcuts, the timer warning, import, reset, and the two widths. The warning tone and vibration were still not exercised.

`npm audit` after the dev-dependency upgrade reported 0 findings. `npm audit fix --force` was not run.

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

1. Re-diff the 115 skill statements against the five current domain pages. That pass was not done.
2. Re-read Outposts failure modes, and reconcile the EKS Anywhere infrastructure lists, before teaching either as a failure design.
3. Split or trim `questions-BXM4yCaG.js` (1,720.05 kB) if the practice and lesson routes need a smaller download. The dashboard already avoids it.
4. Measure contrast, run a screen reader, and listen for the warning tone with sound enabled. None of those were done.
5. Click the learning-path week controls and Start diagnostic. The page was opened. Those controls were not.

## 9. Follow-up verification on 28 November 2026

Content version at the end of this pass: `2026-11-28.4`. Learner storage is still `sap-c03-learner-v1`, schema version 1. No new required field was added.

### Real browser

Tool: Playwright 1.65.1 driving Chromium 159.0.8154.6, headless. This was not Safari, and it was not a person clicking. The app was the production build from `npx vite preview --port 4173 --strictPort --host 127.0.0.1`. The script reported 49 checks passed, 0 failed, and 0 page errors.

Desktop viewport 1280×800:

- Menu button computed `display: none`. Sidebar at x=0, width 248. Shell columns `248px 1032px`. Metric grid had four tracks. Document scroll width equalled the viewport.
- Dashboard, learning path, Domain 2, lesson 2.1.1 check, lesson 1.1.4 text, quick practice, deferred quiz, flashcard, RTO search, one scenario score, EventBridge “Mark learned”, and five comparison tables.

Phone viewport 390×844, touch enabled:

- Menu button was visible. Its computed `display` was `flex`, which is the used value of `inline-flex` on a flex item. Closed drawer: x=-315, width 300, so it sat off the viewport. After Menu, the drawer’s left edge was within 1px of 0. Choosing Learning path moved it off the viewport again (right edge at about 0 while the 160ms transition was still finishing). The messaging table scrolled inside `.table-wrap` and the page itself did not grow wider than 390px. Lesson 2.2.4 showed ML-DSA / ML-KEM text.
- Outposts and EKS Anywhere service pages showed the new limitation sentences and still say Needs review.

Keyboard, on the open mock, with the default shortcut preference:

- Alt+S opened “Submit the mock exam?”. Alt+ArrowRight did not leave question 1 while that dialog was open.
- After Return, Alt+ArrowRight showed question 2 and Alt+ArrowLeft returned to question 1.
- Alt+F changed the status line to “1 flagged” and the button to “Unmark review”.

Timer: the script rewrote `exam.startedAt` in `localStorage` so about 185 seconds remained, then reloaded. That is not a natural 180-minute wait. The timer had class `timer warn` and read `3:05`. The `aria-live="polite"` node then read “3 minutes remaining”. Sound was left off. No tone is claimed. The mock was not submitted in this browser.

Settings, in a fresh profile with `colorScheme: light`:

- `{ "version": 2 }` showed “This file is not a version 1 SAP-C03 learner export.”
- A truncated `{` showed “The file is not valid JSON.”
- A version 1 file set daily minutes to 77, theme to dark, and a note “Browser import marker”. Replace progress applied it.
- The erase button stayed disabled for `reset` and enabled for `RESET`. After the click, daily minutes were 45, theme was system, `dataset.theme` was `light`, notes were empty, and `version` was still 1.

First load of `/` requested these scripts and no others: `index-DnZsVCKS.js`, `framework-DnyLTAJB.js`, `format-R8OmqOIh.js`, `DashboardPage-CMn9QKk3.js`, `readiness-CwxySSlv.js`, `catalog-CBbW6GXO.js`. It did not request `questions-BXM4yCaG.js`, `scenarios-B9WUHzDp.js`, `cards-Bu4zEZ7a.js`, or the Learn, Assess, Reference, Study, or search-corpus chunks. Those appeared only after the matching route. Gzip sizes below are from the Vite build log, not from the browser’s transfer log.

### Automated tools

These are not the Chromium pass.

| Command | Result |
| --- | --- |
| `npm test` (Vitest 4.1.12) | 3 files, 26 tests, all passed. 17 core, 3 content, 6 happy-dom. |
| `npx tsc --noEmit` | Passed |
| `npx vite build` (Vite 6.4.6) | Passed. Entry `index-DnZsVCKS.js` 23.95 kB (gzip 7.54 kB). Framework `framework-DnyLTAJB.js` 263.04 kB (gzip 83.54 kB). Questions `questions-BXM4yCaG.js` 1,720.05 kB (gzip 448.39 kB). CSS `index-B1487ZS9.css` 8.09 kB (gzip 2.67 kB). Vite warns on the questions chunk only. |
| `npm audit` | 0 vulnerabilities |
| Lint | No script. Not run |

The two content tests added in this pass check that every comparison row has one value per service, and that `SCENARIO_MINUTES` matches the scenario catalogue. happy-dom still covers the dashboard, EventBridge, dark theme, lesson 2.1.1, practice, flashcards, RTO search, the deferred quiz, progress, one scenario, and a submitted 75-question mock.

### Dependency upgrade

Branch `chore/dev-dependency-upgrades`, commit `220290c`. Not pushed. `npm install vitest@4.1.12 happy-dom@21.0.4 --save-dev` with no `--force`. Vite stayed 6.4.6. Installed: vitest 4.1.12, @vitest/mocker 4.1.12, happy-dom 21.0.4. tinypool is no longer in the tree. Before the install, `npm audit` reported 4 issues (happy-dom and vitest critical, tinypool critical, @vitest/mocker moderate). After it, `npm audit` reported 0. The 26 tests passed on Vitest 4.

`main` was fast-forwarded locally to `220290c` after the tests passed. Nothing was pushed. The menu-button fix, the comparison and needs-review edits, and these report updates are uncommitted on `chore/dev-dependency-upgrades`.

### Comparisons and needs-review

Decision rows were added only where the dimension changes the choice. Prices and numeric quotas were not added. Connectivity omits durability. Infrastructure-as-code omits scaling. Purchasing’s capacity row still says to confirm the current purchasing page, and it does not quote a discount.

The needs-review flag was kept on every topic below. Text was updated where the 28 November 2026 pages supported a sentence:

- Durable Lambda: executions up to one year, creation-time enablement, synchronous invoke up to 30 minutes, retention 1–90 days with default 14. No retry count or price.
- AgentCore: the module list on the what-is page, including Policy, which does not replace human approval. The list can move.
- AgentCore Identity: workload identity, inbound auth, credential vault, and on-behalf-of token exchange. Not the IAM execution role and not Identity Center.
- KMS: ML-DSA and ML-KEM key specs in the post-quantum key page. Hybrid post-quantum TLS is a separate client setting. CloudHSM is not the automatic answer.
- Resource control policies: they do not grant, and they do not affect the management account. The service list includes S3, DynamoDB, KMS, SQS, and SNS and is longer than that sample.
- Database Savings Plans: the 28 November 2026 plan-types page names the covered services and says “up to 35%”. The lesson says not to quote that as a bill. Interaction with an existing RDS Reserved Instance was not confirmed.
- AWS Transform MGN: the FAQ describes the rename and an unchanged replication engine. The OS list stays needs-review.
- CodeCommit: the English history says new-customer access returned on 25 November 2025. The welcome page had no banner. Other AWS pages still describe the July 2024 closure.
- Bedrock Evaluations: programmatic jobs can use a built-in dataset; human-worker jobs need a custom dataset and a work team. Distinct from AgentCore Evaluations.
- Application Recovery Controller: zonal shift, zonal autoshift, routing control, Region switch, and readiness check. The readiness-check chapter says that feature is no longer open to new customers.
- Data Transfer Terminal: reservation-based, bring your own devices, Enterprise Support customers at this time. No location, price, or speed was copied.
- Verified Permissions: Cedar, not a replacement for IAM. Cedar version details were not copied.
- Outposts what-is page, read 28 November 2026: managed capacity in a Region, subnets in the same VPC, no connection to another Outpost or Local Zone in that VPC. Failure-mode pages were not re-read. The Region service tables were not copied.
- EKS Anywhere: the deployment-options page and the FAQ describe a customer-managed cluster. Provider lists differ across those pages, so none was frozen and no price was copied.

A menu button was visible at desktop width because `button.btn { display: inline-flex }` beat `.menu-btn { display: none }`. The rule is now `button.menu-btn`, hidden by default and `inline-flex` only under 980px. Chromium confirmed the desktop button is hidden and the phone button is shown.
