# Full report — AWS SAP-C03 study app

Date: 28 November 2026. Content version in this file’s body: `2026-11-28.4`. The visual studio bumped the app to `2026-11-28.5`. Read [PHASE_3_REPORT.md](PHASE_3_REPORT.md) for that pass. Phase 3.1 moved the app to `2026-11-28.6`. Read [../PHASE_3_1_VERIFICATION_REPORT.md](../PHASE_3_1_VERIFICATION_REPORT.md) for that pass. The numbers below describe the app before the studio unless a later report says otherwise.

This is the review copy. It includes the original build, the second-stage fixes, and the follow-up verification. The earlier scorecard is still in [AUDIT_REPORT.md](AUDIT_REPORT.md). How to run the app is also in [IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md). Sources are in [SOURCES.md](SOURCES.md). Learner rules are in [DATA_MODEL.md](DATA_MODEL.md).

Two kinds of checks are named below. They are not interchangeable.

- **Chromium** means Playwright 1.65.1 driving headless Chromium 159.0.8154.6 against the production build at `http://127.0.0.1:4173`. It was not Safari, and it was not a person clicking.
- **Automated** means Vitest 4.1.12, `tsc`, the Vite build log, or `npm audit`. The six UI tests use happy-dom. happy-dom is not a browser.

A result is recorded only when that tool produced it.

## 1. Overall status

The repository root is a local study app for AWS Certified Solutions Architect – Professional (SAP-C03). It has the five official domains, 115 skills, original lessons, a question bank, flashcards, a scenario lab, and a 75-question mock. The mock scores every question and says the percentage is not an AWS scaled score.

There is no backend, no account, no model API, and no service worker. Progress stays in this browser under `sap-c03-learner-v1`, schema version 1. The follow-up did not add a required field and did not change the storage key.

The app is usable. It is not fully verified. The gaps are listed in section 10 and nowhere else should be read as closing them.

Scorecard: **14 PASS, 2 PARTIAL, 0 FAIL, 1 NOT VERIFIED.**

## 2. Scorecard

PASS means the behaviour was exercised. A file or a button existing was not enough.

| Area | Status | Evidence |
| --- | --- | --- |
| Dashboard | PASS | Chromium at 1280×800 showed the heading, four metric columns, domain bars, and footer `2026-11-28.4`. happy-dom also opens the dashboard. |
| Learning path | PARTIAL | Chromium opened `/path` on desktop and again from the phone menu. The heading was visible. Week-length buttons and Start diagnostic were not clicked. Diagnostic recording is a reducer test. |
| Domain explorer | PASS | Chromium opened Domains and Domain 2 (`/domains/d2`, “Security, Compliance, and Governance”). happy-dom set Time to “over 30 minutes” and saw `0 skills`. Service and difficulty were not selected on their own. |
| Handbook | PASS | Chromium opened Amazon EventBridge and marked it learned. happy-dom does the same. Category and domain grouping were not clicked. Outposts and EKS Anywhere were opened and still say Needs review. |
| Practice | PASS | Chromium ran Quick practice through Check answer, then a two-question quiz with explanations off. That quiz added two attempts, both incorrect, because one item was blank. happy-dom covers the deferred submit. Multiple-response scoring is a unit test. |
| Scenario lab | PASS | Chromium scored one scenario with nothing selected (`1 / 6 points`) and stored the attempt. The validator requires all 15 exercise types. Those types were not each clicked. |
| Flashcards | PASS | Chromium showed the answer and graded Know. `lastGrade` was `know`. Spaced-repetition intervals are unit-tested. A custom deck was not created. |
| Mock exam | PASS | happy-dom started a 75-question mock, answered one item, submitted with the acknowledgement, and saw the result after remount. Chromium started a mock and did not submit it. Chromium did exercise Alt+Arrow, Alt+F, Alt+S, and the warning clock. Domain counts and per-question time are unit-tested. |
| Progress | PASS | Chromium showed “How the answers break down” and `First attempts: 0/4 (0%)` after the lesson check, the quick item, and the two-question quiz in that profile. Daily trend and confidence were not asserted one by one. |
| Search | PASS | Chromium opened `/search?q=RTO` and found 34 links whose names contain RTO, including the glossary entry. The search-corpus script loaded on that page. The DMS alias is unit-tested. |
| Settings | PASS | happy-dom saved the dark theme. Chromium rejected version 2 and invalid JSON, imported a version 1 file, and erased it only after `RESET`. Schema version stayed 1. |
| Lessons | PASS | Chromium graded lesson 2.1.1 as “Not the best design.” and marked it complete. It also opened 1.1.4 and 2.2.4. happy-dom remounts the 2.1.1 attempt. Not all 115 lessons were opened. |
| Question bank | PASS | Automated only. `validateContent()` returned no errors and no warnings. |
| Comparisons | PASS | An automated test requires one cell per service on every row. Chromium opened messaging, databases, connectivity, purchasing, and infrastructure-as-code. The other 16 tables were not opened in the browser. |
| Glossary | PASS | 82 terms are in the catalogue. Chromium reached the RTO entry through search. Each term was not opened. |
| Layout and accessibility | PARTIAL | Chromium checked 1280×800 and 390×844, including the menu drawer and an internal table scroll. Shortcuts and the timer announcement were exercised. Contrast, a screen reader, and the warning tone were not. |
| Line-by-line domain re-diff | NOT VERIFIED | The exam-guide overview and the certification page were fetched. The 115 skill statements were not re-diffed against the five domain pages. |

## 3. What the app contains

| Item | Count |
| --- | --- |
| Lessons | 115, one per official skill |
| Skills by domain | 34, 24, 19, 17, 21 |
| Bank questions | 230 (68, 48, 38, 34, 42) |
| Lesson checks | 115, ids `q-apply-<skill>` |
| Multiple-response bank items | 76 |
| Scenario-heavy bank items | 188 |
| Cross-domain bank items | 36 |
| Case studies | 5 per domain, two questions each |
| Flashcards | 155 |
| Scenarios | 25, three decisions each |
| Services | 114 |
| Comparisons | 21 |
| Patterns | 14 |
| Glossary entries | 82 |

Routes: dashboard, learning path, domains, lesson, practice, scenario lab, flashcards, mock exam and results, handbook, service, comparison, pattern, glossary, search, progress, notes, bookmarks, sources, settings.

Multiple-response items score only when the selected set equals the correct set. Unanswered items are incorrect. A practice percentage is not converted into the official 100–1,000 scale.

Official facts used by the app, taken from the exam guide and the certification page on 28 November 2026:

- Domain weights 25%, 25%, 15%, 15%, 20%.
- 75 questions presented. 65 are scored. 10 are unscored and are not identified. This mock scores all 75.
- Passing scaled score in the exam guide: 750. Secondary claims of 720 are not used.
- 180 minutes and 300 USD list price come from the certification page. The app tells the reader to verify both.
- Mock domain mix: 19 / 19 / 11 / 11 / 15. Mixed 20-question quiz: 5 / 5 / 3 / 3 / 4.

Questions are original practice items. They are not AWS exam questions.

## 4. Defects fixed before this follow-up

These were fixed in the second-stage audit and are covered by automated tests.

- An end-of-quiz submit writes one attempt per question, including blanks, and does not write a checked answer a second time.
- Time on a mock question is the time that question was on screen. Unopened questions stay at 0. The reducer test expects 30 seconds and 60 seconds.
- Eight domain 3 questions that pointed at task ids now point at skill ids: `q-d3-004` → `1.1.4`, `q-d3-012` → `2.1.4`, `q-d3-016` → `1.4.1`, `q-d3-018` → `2.4.4`, `q-d3-024` → `5.1.2`, `q-d3-035` → `4.2.1`, `q-d3-037` and `q-d3-038` → `5.3.1`.
- Mock results show skill, task, time, and confidence. Progress shows first-versus-repeat accuracy. The dashboard treats a mock as a timing rehearsal.

## 5. Follow-up changes

### Comparisons

Rows for scaling, durability, security, and networking were added only where that dimension changes the architectural choice. Prices and numeric quotas were not added. Every table still has “Pricing drivers” and “Constraints to verify” when those aspects were missing.

Chromium read these row labels:

- Messaging: Scaling, Durability, Security boundary, Networking, plus the original rows and the two verify rows.
- Databases: Scaling, Durability, Security boundary, Networking.
- Connectivity: Scaling, Security boundary, Networking. No Durability row.
- Purchasing: Scaling, Durability of capacity. The capacity row still says to confirm the current purchasing page. No discount percent.
- Infrastructure-as-code: no Scaling row. The verify rows are present.

The other 16 comparison ids were not opened in Chromium. An automated test checks that every row in all 21 tables has one value per service.

### Needs-review topics

The flag was kept. Text was updated only where a page read on 28 November 2026 supported the sentence. Quotas, prices, and a complete resource-control-policy service list were not copied.

| Topic | What was written | What was left open |
| --- | --- | --- |
| Durable Lambda | Up to one year, enabled only at creation, synchronous invoke up to 30 minutes, retention 1–90 days with default 14 | Retry counts, prices, and quotas |
| Bedrock AgentCore | Module list from the what-is page. Policy does not replace human approval | The list moves |
| AgentCore Identity | Workload identity, inbound auth, credential vault, on-behalf-of exchange. Distinct from the execution role and from Identity Center | Console click-paths |
| KMS ML-DSA / ML-KEM | Key specs on the post-quantum key page. Hybrid post-quantum TLS is a separate client setting | Message types and which services accept the keys |
| Resource control policies | They do not grant. They do not affect the management account. Sample services include S3, DynamoDB, KMS, SQS, and SNS | The full service list |
| Database Savings Plans | Covered services on the plan-types page. “Up to 35%” is present only with an instruction not to quote it as a bill | Interaction with an existing RDS Reserved Instance |
| AWS Transform MGN | FAQ: rename, same replication engine, two ways to run the move | Operating-system list |
| CodeCommit | English history: new-customer access returned on 25 November 2025. Welcome page had no banner | Other AWS pages still describe the July 2024 closure |
| Bedrock Evaluations | Built-in dataset for programmatic jobs. Human-worker jobs need a custom dataset and a work team | Metric tables. This is not AgentCore Evaluations |
| Application Recovery Controller | Zonal shift, zonal autoshift, routing control, Region switch, readiness check. Readiness is no longer open to new customers | Quotas |
| Data Transfer Terminal | Reservation-based. Bring your own devices. Enterprise Support customers at this time | Locations, prices, speeds |
| Verified Permissions | Cedar, not a replacement for IAM | Cedar version changelog |
| Outposts | What-is page: managed capacity in a Region, subnets in the same VPC, no link to another Outpost or Local Zone in that VPC | Failure-mode pages and the Region service tables |
| EKS Anywhere | Deployment-options page and FAQ: customer-managed, not Regional EKS | Provider lists disagree, so none was frozen. No price |

Chromium opened lesson 1.1.4 and saw the durable-Lambda wording and “Verify current docs 2026-11-28”. It opened lesson 2.2.4 and saw ML-DSA / ML-KEM. It opened the Outposts and EKS Anywhere service pages and saw the new limitation sentences. Both still say Needs review.

### Bundle

Routes are loaded with `React.lazy`. The dashboard does not import question, scenario, or flashcard bodies.

Chromium’s first load of `/` requested only:

- `index-DnZsVCKS.js`
- `framework-DnyLTAJB.js`
- `format-R8OmqOIh.js`
- `DashboardPage-CMn9QKk3.js`
- `readiness-CwxySSlv.js`
- `catalog-CBbW6GXO.js`

It did not request `questions-BXM4yCaG.js`, `scenarios-B9WUHzDp.js`, `cards-Bu4zEZ7a.js`, or the Learn, Assess, Reference, Study, or search-corpus chunks. Those appeared after the matching route.

Vite 6.4.6 build sizes, from the build log:

| File | Size | Gzip |
| --- | --- | --- |
| `index-DnZsVCKS.js` (entry) | 23.95 kB | 7.54 kB |
| `framework-DnyLTAJB.js` | 263.04 kB | 83.54 kB |
| `questions-BXM4yCaG.js` | 1,720.05 kB | 448.39 kB |
| `index-B1487ZS9.css` | 8.09 kB | 2.67 kB |

The browser recorded URLs. It did not record transferred bytes. Vite still warns on the questions chunk. That chunk stays large because lesson-check questions are built from the lesson files.

Before the split, the production JavaScript was one file, `index-CxaAd5im.js`, 2,643.15 kB (gzip 716.32 kB).

### Desktop menu button

At desktop width the Menu button was visible. `button.btn { display: inline-flex }` beat `.menu-btn { display: none }`. The rule is now `button.menu-btn`: hidden by default, and `inline-flex` only under 980px. Chromium then measured `display: none` at 1280px. At 390px the computed value was `flex`, which is the used value of `inline-flex` on a flex item, and the button was visible.

### Dependencies

Branch `chore/dev-dependency-upgrades`, commit `220290c`. `main` was fast-forwarded locally to that commit. Nothing was pushed.

`npm install vitest@4.1.12 happy-dom@21.0.4 --save-dev` was used. `--force` was not used. Vite stayed 6.4.6. Installed copies: vitest 4.1.12, `@vitest/mocker` 4.1.12, happy-dom 21.0.4. tinypool is no longer in the tree.

Before the install, `npm audit` reported 4 issues: happy-dom critical, vitest critical, tinypool critical, `@vitest/mocker` moderate. After the install, `npm audit` reported 0. The 26 tests passed on Vitest 4.

The menu fix, the Outposts and EKS Anywhere sentences, the content-version bump to `2026-11-28.4`, and this report are uncommitted on `chore/dev-dependency-upgrades`.

## 6. Chromium evidence

Target: production preview, `npx vite preview --port 4173 --strictPort --host 127.0.0.1`. Result: 49 checks passed, 0 failed, 0 page errors. The server was stopped afterward.

Desktop, 1280×800:

- Sidebar at x=0, width 248. Shell columns `248px 1032px`. Four metric tracks. Document scroll width equalled the viewport. Menu button `display: none`.
- Pages opened: dashboard, learning path, Domain 2, lesson 2.1.1, lesson 1.1.4, practice, flashcards, search, one scenario, EventBridge, five comparisons, and the mock session.

Phone, 390×844, touch enabled:

- Closed drawer: x=-315, width 300, off the viewport. After Menu, the left edge was within 1px of 0. Choosing Learning path moved the drawer off the viewport. The sample was taken while the 160ms close transition was still finishing: the right edge was at about 0, and the settled closed position measured earlier was -315.
- The messaging table scrolled inside `.table-wrap`. Page scroll width stayed 390.
- Lesson 2.2.4 was readable and contained the post-quantum wording.

Keyboard, default shortcut preference, mock not submitted:

- Alt+S opened “Submit the mock exam?”. Alt+ArrowRight did not leave question 1 while the dialog was open.
- After Return, Alt+ArrowRight showed question 2 and Alt+ArrowLeft returned to question 1.
- Alt+F set the status to “1 flagged” and the button to “Unmark review”.

Timer: the script wrote `exam.startedAt` so about 185 seconds remained, then reloaded. This was not a 180-minute wait. The timer had class `timer warn` and read `3:05`. The polite live region then read “3 minutes remaining”. Sound was off. No tone is claimed. Haptics were off.

Settings, fresh profile, `colorScheme: light`:

- Version 2: “This file is not a version 1 SAP-C03 learner export.”
- Invalid JSON: “The file is not valid JSON.”
- Version 1 import: daily minutes 77, theme dark, note “Browser import marker”, after Replace progress.
- Erase stayed disabled for `reset` and enabled for `RESET`. After the click: daily minutes 45, theme system, `dataset.theme` light, notes empty, version 1.

## 7. Automated evidence

Commands after the content, menu, and dependency changes:

| Command | Result |
| --- | --- |
| `npm test` | Vitest 4.1.12. 3 files, 26 tests, all passed. 17 core, 3 content, 6 happy-dom. |
| `npx tsc --noEmit` | Passed |
| `npx vite build` | Passed, with the questions-chunk warning in section 5 |
| `npm audit` | 0 vulnerabilities |
| Lint | No script. Not run |

The content tests fail the run if `validateContent()` returns an error or a warning, if any comparison row has the wrong number of cells, or if `SCENARIO_MINUTES` disagrees with the scenario files.

happy-dom, in `src/pages/app.test.tsx`:

- Dashboard, EventBridge, mark learned, dark theme saved
- Lesson 2.1.1 check, attempt present after remount
- Practice option, flashcard Know, RTO search
- Scenario scored with nothing selected
- 75-question mock submitted, result says it is not the official scaled score, result present after remount
- Two-question deferred quiz, two stored attempts including a blank, progress line, domain explorer “over 30 minutes” shows 0 skills

Unit tests cover multiple-response scoring, mastery, readiness under eight attempts, spaced repetition, the 75-question paper and the 20-question mix, scenario partial credit, the study plan, the DMS alias, version-1 import rejection, CSV export, streaks, deferred-reveal recording, no double-counting of a checked answer, exam time on the open question, and confidence versus repeated distractors.

An earlier same-day run, before this follow-up, was 24 tests on Vitest 3. That number is historical. The current suite is 26 tests on Vitest 4.1.12.

`npm run dev` was checked earlier the same day: Vite on `127.0.0.1:5173` returned HTTP 200 for `/` and `/learn/1.1.1`. Unknown paths also return 200 because the dev server serves the single-page shell. That process was stopped. It was not repeated after the follow-up.

## 8. How to run

Node.js 20 or newer. This machine used Node v24.12.0 and npm 11.7.0.

```bash
npm install
npm test
npm run build
npm run dev
npm run preview
```

`npm test` is `vitest run`. `npm run build` typechecks, then writes `dist/`. Progress stays under `sap-c03-learner-v1`. Settings can export JSON, export an attempts CSV, import a version 1 file, or erase progress after `RESET` is typed.

## 9. Git

| Commit | Where | What |
| --- | --- | --- |
| `443651d` | Parent of the upgrade | Study app, including the split and the comparison and needs-review text that existed before the menu fix |
| `220290c` | `main` and `chore/dev-dependency-upgrades` | vitest 4.1.12 and happy-dom 21.0.4 |

Not pushed. Uncommitted on the branch: the menu rule, Outposts and EKS Anywhere limitations, content version `2026-11-28.4`, the source-register sentence for Data Transfer Terminal, and the report files.

## 10. What remains incomplete

1. The 115 skill statements were not re-diffed against the five current domain pages.
2. Outposts failure-mode pages were not re-read. EKS Anywhere provider lists differ across the pages that were read, so no list was frozen and no price was copied. Both stay `needs-review`.
3. Every other topic in the needs-review table stays `needs-review`. CodeCommit pages still conflict. A Database Savings Plan’s interaction with an existing RDS Reserved Instance was not confirmed.
4. Contrast was not measured. A screen reader was not used. The warning tone was not played, because sound stayed off. Haptics stayed off.
5. Chromium did not submit the 75-question mock. happy-dom did.
6. Learning-path week buttons and Start diagnostic were not clicked.
7. Sixteen of the 21 comparison tables were not opened in Chromium.
8. The 15 scenario exercise types were not each clicked. A custom flashcard deck was not created. Not all 115 lessons, services, or glossary terms were opened.
9. `questions-BXM4yCaG.js` is still 1,720.05 kB. Vite still warns.
10. There is no lint script.
11. The follow-up edits listed in section 9 are not in a commit.
12. No offline mode and no AI tutor. Settings says the tutor is not connected. Neither is faked.
