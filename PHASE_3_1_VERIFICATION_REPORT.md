# Phase 3.1 verification report

This is a verification pass on the existing visual studio. It does not replace [docs/PHASE_3_REPORT.md](docs/PHASE_3_REPORT.md). That file remains the Phase 3 snapshot at content version `2026-11-28.5`.

Checks are named by how they ran. A Vitest pass is not a browser pass. happy-dom is not Chromium. An emulated viewport is not a phone. A page that was not opened was not verified.

## 1. Date and app/content version

Date checked: 28 November 2026.

Content version in `src/content/version.ts`: `2026-11-28.6`.

Learner storage key: `sap-c03-learner-v1`. Schema `STATE_VERSION` is still `1`. Optional `elapsedSeconds` and `focusStartedAt` were not removed, and the version was not bumped.

Package scripts are `dev`, `build` (`tsc --noEmit && vite build`), `preview`, and `test` (`vitest run`). There is no lint script. None was added.

## 2. Initial and final Git branch/status

Branch: `chore/dev-dependency-upgrades`.

HEAD, then and now: `220290c` “Upgrade vitest and happy-dom past the dev advisories.” Local `main` is the same commit. `git branch -vv` shows no upstream on either branch. Nothing in this phase was committed, pushed, or opened as a pull request.

At the start of Phase 3.1 the studio was already uncommitted. The recorded status before the accuracy and bundle edits was:

- Modified: `README.md`, `docs/AUDIT_REPORT.md`, `docs/IMPLEMENTATION_REPORT.md`, `docs/SOURCES.md`, `src/App.tsx`, `src/content/services.ts`, `src/content/sources.ts`, `src/content/version.ts`, `src/lib/search.ts`, `src/lib/searchCorpus.ts`, `src/pages/AssessPages.tsx`, `src/pages/DashboardPage.tsx`, `src/pages/LearnPages.tsx`, `src/pages/ReferencePages.tsx`, `src/pages/app.test.tsx`, `src/styles/global.css`, `src/ui/Shell.tsx`
- Untracked: `PHASE_3_PROMPT_AWS_SAP-C03_VISUAL_LEARNING_STUDIO.md`, `PHASE_3_1_VERIFICATION_PROMPT_AWS_SAP-C03.md`, `docs/FULL_REPORT.md`, `docs/PHASE_3_REPORT.md`, `src/visual/`

Final status is still that uncommitted tree, plus the Phase 3.1 edits below. `docs/PHASE_3_REPORT.md` and the prompt files were not overwritten.

## 3. Changes made and files changed

Phase 3 files were refined. The five prototypes are still landing zone, Transit Gateway, disaster recovery, event patterns, and the database tree. Routes are unchanged.

Accuracy:

- Prototype and handbook wording was narrowed where a re-fetched page did not support a sharper claim. No prices, MED values, retry counts, promotion times, quotas, or latency numbers were copied into the studios.
- Aurora Global Database secondary writes are no longer a verify item in the tree or the comparison cell. The current global-database page says the primary cluster writes, secondary clusters are read-only, and write forwarding sends those writes to the primary.
- EventBridge copy now says the animated picture is the classic rule-and-target bus. The what-is page also describes a newer custom event bus, pipes, and a scheduler. No retention period was copied.
- Transit Gateway copy no longer presents the Direct Connect versus VPN preference as the whole same-CIDR evaluation order. It says those attachment types are not equal-cost multipath. It does not claim automatic failover.
- ElastiCache handbook URL is now `https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html`. The older `/elasticache/latest/dg/WhatIs.html` URL returned 404 on 28 November 2026. The unsupported “sub-millisecond” handbook line was removed. Valkey durability is acknowledged and is not treated as a system of record.
- `src/content/sources.ts` and `docs/SOURCES.md` record the pages actually opened.

Question loading:

- `src/content/questions.ts` still eager-loads the bank for tests and `validate.ts`. App pages do not import it.
- `src/content/loadQuestions.ts` dynamically imports `d1.json` through `d5.json` through five explicit loaders.
- `src/content/lessonChecks.ts` holds the lesson-check questions. It imports the lesson catalogue, so a route that loads checks also loads lessons.
- `src/lib/useQuestionCatalogue.ts` loads that catalogue on the routes that need it. The domain explorer passes the hook as enabled only when a difficulty filter is set. That explorer path was not separately opened in Chromium.

Accessibility and contrast:

- Light `--line` moved from `#d5cbbd` to `#867f68`. Dark `--line` moved from `#3a4641` to `#717973`.
- The studio detail panel in `src/visual/ui.tsx` changed from `aside` to `div`. It keeps `class="studio-detail"` and `aria-live="polite"`. The nested complementary landmark was an axe failure.

The uncommitted menu-button rule in `src/styles/global.css` was already in the tree and was left in place. Existing `needs-review` service flags were not cleared. The list is in section 11.

`README.md` now says how to preview and host the static build locally, on a root GitHub Pages site, and on S3 plus CloudFront. `docs/IMPLEMENTATION_REPORT.md`, `docs/AUDIT_REPORT.md`, and `docs/FULL_REPORT.md` each gained a pointer to this file. Their older bodies were not rewritten in this pass. A diff against `220290c` is larger because those files, and the studio, were already uncommitted before this verification.

## 4. Verification table for each prototype

Chromium column is headless Playwright against `http://127.0.0.1:4173` after `npm run build`, viewport 1280×800 unless noted. The script exited 0. Earlier script failures were locator mistakes (`getByText('read-only')` matched three nodes, `/Correct/` matched two nodes, and the name “One Region” also matched “Writes in more than one Region”). Those runs were not product failures. The table records the passing run.

| Prototype | What Chromium did | Result |
| --- | --- | --- |
| Landing zone | Direct `/studio/landing-zone`. Every component-list button reached `aria-pressed="true"`. SVG button “Account. Log account example” opened an example explanation. Lenses Identity, Logging, Network share, Policy boundary, and All. Zoom out stayed at View 100%. Two zoom-ins reached View 140%. The scroller moved. Reset view returned to 100%. Wrong check “SCP grants every S3 action” and right check “SCP is only a maximum”. Reset restored “Choose one answer.” Keyboard Enter on the log-account SVG button set `aria-pressed="true"`. | Pass |
| Transit Gateway | Every component-list button. Lenses Spokes to shared services, Dev has no route to prod, On-premises, and All. Withdraw showed “Direct Connect prefix withdrawn”. Restore showed “Preferred hybrid route: Direct Connect gateway”. Wrong and right checks. Reset restored the Direct Connect preference. | Pass |
| Disaster recovery | Seconds plus minimize footprint showed “No single pattern fits”. Hours plus backup interval showed “Recommendation: Backup and restore”. Minutes, replication lag, and balance cost produced a recommendation heading. Near-zero, recovery-ahead, more moving parts, then Seconds. Failure stages 1 Steady through 5 Validation each set `aria-pressed`. Step the failure. Strategy buttons Backup and restore, Pilot light, Warm standby, and Multi-site. Follow the recommendation. Wrong and right checks. Reset restored the backup recommendation. The script rejected a body that combined a duration unit with “guarantee”, “RTO of”, or “RPO of”. That pattern was absent. The check does not prove the page contains no digits. | Pass |
| Event patterns | Radios Event routing, Queue decoupling, and Pub/sub fan-out, each stepped once. Failed-consumer checkbox, then four Step clicks, reached “Shipping and the queue are not blocked”. Play became Pause, then Pause stopped it. Wrong and right checks. OS `prefers-reduced-motion: reduce` left Play disabled. Settings checkbox “Reduce motion” set `data-motion="reduce"` and left Play disabled. | Pass |
| Database tree | Operational, then Back. Cache-only heading Amazon ElastiCache, Restart, then “Question 1”. Analytical heading Amazon Redshift. Search heading Amazon OpenSearch Service. Mixed heading “The access pattern is not specific enough”. Relational plus “Writes in more than one Region” heading “These requirements conflict”, with “Secondary clusters are read-only.” Key-value, one Region, DynamoDB cache: heading Amazon DynamoDB and a `/handbook/services/` link. Wrong and right checks. | Pass |

Shared studio checks in the same Chromium run: `/studio/not-a-visual` showed “Visual not found”. `/studio` and all five routes rendered an `h1`. Dashboard link “Open the visual studio”, reload, then “Open Multi-account landing zone”. Lesson `/learn/2.3.1` showed “Explore the architecture”. Handbook heading “AWS Control Tower”. Search for “landing zone” included href `/studio/landing-zone`.

Practice, same run, question `q-d1-001`: the correct option “Publish one OrderPlaced” showed heading “Correct” and zero links named “Event-driven patterns”. The wrong option containing “single worker” showed that link, and following it opened heading “Event-driven patterns”.

happy-dom `studio.ui.test.tsx` (5 tests) covers one path on each prototype, including reduced-motion Play. It is not the matrix above. `studio.test.ts` (14 tests) checks catalogue ids, search, recovery branches, database branches, and diagram geometry in Node.

## 5. AWS sources

Checked 28 November 2026. The in-app register is `src/content/sources.ts`. A page is listed only if it was opened. A truncated first fetch is not described as a full read.

| Title | URL | Claims used |
| --- | --- | --- |
| What is AWS Control Tower? | https://docs.aws.amazon.com/controltower/latest/userguide/what-is-control-tower.html | Control Tower orchestrates Organizations, Service Catalog, and IAM Identity Center. Controls and Account Factory. The page does not freeze one mandatory account list. Log and audit names in the diagram stay examples. |
| Service control policies | https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html | An SCP does not grant access, does not affect the management account, and does not affect service-linked roles. No RCP service list was copied. The Organizations introduction was not re-opened. |
| How transit gateways work | https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html | Attachments, association and propagation, the backup-route sentence, same-CIDR preference including Direct Connect over VPN, and no ECMP across those attachment types. The first fetch was truncated. A second pass searched the live page for the backup route, ECMP, appliance mode, network-function attachments, MED, and price. MED defaults were seen and were not copied. Example tables were not transcribed. No price was copied. The studio does not say the VPN path fails over by itself. VPC subnet route tables and on-premises routing still have to agree. |
| Disaster recovery options in the cloud | https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html | Four strategies. Pilot light needs more action before it can serve. Warm standby can take traffic at reduced capacity. Backup and restore does not restore itself. Hot standby in the paper is active/passive at full capacity, not a fifth strategy. Data-plane versus control-plane notes for Route 53, ARC routing control, and Global Accelerator were read. The page was followed through Document Conventions. Aurora timings in the paper were not copied into the studio. |
| What is Amazon EventBridge? | https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html | Classic rules and targets, a newer custom event bus, pipes, and a scheduler. An archive is not an SQS competing-consumer backlog. No retention or retry count was copied. The animation is labeled classic. |
| What is Amazon Simple Queue Service? | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html | Visibility timeout, separate delete, dead-letter queues, standard at-least-once delivery. Retention numbers on the page were not copied. |
| Amazon SQS FIFO queues | https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-understanding-logic.html | Order is per message group ID. `FIFO-queues.html` redirected and was not reviewed. No receive count was copied. |
| What is Amazon SNS? | https://docs.aws.amazon.com/sns/latest/dg/welcome.html | A topic fans out a copy to subscriptions, including SQS and Lambda. The topic is not a queue. The FIFO topics page was a thin script-disabled shell. The title and introduction were enough to keep the existing FIFO sentence. The rest of that page was not read. No retry count was copied. |
| What is AWS Lambda? | https://docs.aws.amazon.com/lambda/latest/dg/welcome.html | The picture uses an event function. Duration figures on the welcome page were not copied. |
| Lambda asynchronous invocation | https://docs.aws.amazon.com/lambda/latest/dg/invocation-async.html | The body describes an internal queue and a separate process. A numbered default retry was not in the body that was read. The error-handling settings page was not opened. The studio does not invent a retry count. |
| Using Amazon Aurora Global Database | https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html | Only the primary cluster writes. Secondary clusters are read-only. Write forwarding sends secondary writes to the primary. It is not an independent writer in every Region. “Up to 10” secondaries, “typically under a second”, and reader limits were not copied. This resolves the secondary-write question for the tree. |
| What is Amazon Aurora? | https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/CHAP_AuroraOverview.html | Aurora is the MySQL- and PostgreSQL-compatible engine in RDS. The 256 TiB and “up to 6x” figures were not copied. |
| What is Amazon RDS? | https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html | Multi-AZ is an Availability Zone design. A cross-Region read replica is a separate pattern. No failover time was copied. |
| What is Amazon DynamoDB? | https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html | Key-value and document access, transactions, multi-active global tables, and DAX as the DynamoDB cache. Latency, free-tier, PITR, and SLA figures on the page were not copied. |
| What is Amazon ElastiCache? | https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html | Valkey, Memcached, and Redis OSS. Serverless or node-based. Node-based Valkey can persist cache data. The tree still says that does not make the cache the system of record. The older URL 404’d. |
| Introduction to Amazon Redshift | https://docs.aws.amazon.com/redshift/latest/dg/welcome.html | Redshift is the analytical warehouse shortlist. No capacity number was copied. |
| What is Amazon OpenSearch Service? | https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html | OpenSearch Service is the search shortlist. Node, storage, and price figures on the page were not copied. |

## 6. Browser matrix

Browser: Playwright Chromium, one-off install at `/tmp/sap-pw`, not a `package.json` dependency. Chrome.app is not installed. Safari.app is installed (Safari 27.2, safaridriver present) and was not driven. A physical phone or tablet was not used.

| Browser | Viewport | Scenario | Result |
| --- | --- | --- | --- |
| Chromium | 1280×800 | Dashboard first load, content version `2026-11-28.6`, unknown visual id, six studio routes, dashboard card, refresh, all five prototypes as in section 4, practice correct and incorrect, lesson 2.3.1, Control Tower handbook, search | Pass. `console.error` and `pageerror` arrays were empty. `console.warn` was not collected. |
| Chromium | 1280×800, `color-scheme: light` | axe on `/studio/landing-zone` | 0 violations |
| Chromium | 1280×800, `color-scheme: dark` | Dashboard `data-theme` was `dark`. axe on `/` | 0 violations |
| Chromium | 1280×800, light | axe on `/practice?question=q-d1-001` before answering, no injected node | 0 violations |
| Chromium | 1280×800 | OS reduced motion, and the in-app Reduce motion checkbox | Play disabled in both cases |
| Chromium | 390×844 | Landing component button “Account: Log account”, horizontal overflow at most 2px, then disaster recovery Hours and a recommendation heading | Pass |
| Chromium | 768×1024 | Same landing and disaster-recovery smoke | Pass |
| Safari | — | Not run | Not performed |
| Physical device | — | Not run | Not performed |

The first contrast script appended a sample paragraph to `document.body` and left it there, then ran axe on the practice page. That scan reported one moderate `region` violation. A later scan without the paragraph returned no violations. The `region` hit was the probe, not the app.

## 7. Accessibility

Contrast was calculated from the CSS tokens with the WCAG relative-luminance formula. It is not a rendered audit of every control. Chromium computed styles matched the tokens that were sampled: light muted text `rgb(94, 88, 78)` on `rgb(243, 239, 230)`, button border `rgb(134, 127, 104)`, dark muted text `rgb(195, 187, 176)` on `rgb(18, 22, 20)`.

Normal text against the light and dark page, elevated, and muted surfaces is above 4.5:1. The lowest calculated text pair is light `--ink-soft` on `--bg-muted` at 5.37:1. Accent on those surfaces, accent ink on accent, and both sidebar text colors on the sidebar are also above 4.5:1. Focus color on the page background is 6.51:1 light and 10.30:1 dark. The focus ring itself was not measured in the browser.

Non-text `--line` against page, elevated, and muted surfaces:

| Theme | Before (`#d5cbbd` / `#3a4641`) | After (`#867f68` / `#717973`) |
| --- | --- | --- |
| Light page / elevated / muted | 1.40 / 1.58 / 1.22 | 3.49 / 3.94 / 3.05 |
| Dark page / elevated / muted | 1.85 / 1.63 / 1.38 | 4.07 / 3.57 / 3.03 |

The old borders failed WCAG 2.2 1.4.11 (3:1) for a control boundary. The new tokens clear 3:1 on the three surfaces that were calculated. This is not a claim that the app conforms to WCAG.

Keyboard: one SVG node accepted Enter and became pressed. Component-list buttons and radios were clicked, which is pointer input. A full keyboard-only tour, focus order, and focus-visible appearance were not done.

Screen reader: not performed. The detail panel is a polite live region. Node names come from the SVG `aria-label` (`kind`, label, and the example suffix) and from the component-list button (`kind` and label). Lenses and checks have text, not color alone. That was read from the code and exercised for the landing node. It was not confirmed with a screen reader.

Reduced motion: the OS media preference and the Settings checkbox both disable Play. `data-motion="reduce"` also disables CSS animation and transition. The animation was not watched frame by frame.

axe-core was a one-off install under `/tmp/sap-a11y`. It is not a project dependency. It ran on three pages, listed in section 6. It did not run on Transit Gateway, disaster recovery, event patterns, or the database tree.

## 8. Bundle sizes before and after

Sizes are Vite’s decimal kilobytes from the production build, except the raw byte counts, which were measured again on the current `dist/`.

Before this phase, content `2026-11-28.5`, one chunk `questions-3k81VCia.js` was 1,720.05 kB raw and 448.39 kB gzip. `questions.ts` eager-loaded every domain JSON and the lesson catalogue. Learn, practice, and search imported that module. The dashboard did not.

After the split, that chunk is gone. `chunkSizeWarningLimit` was not raised. The new warning is the lesson catalogue.

| Chunk | Raw | Gzip (Vite log) | Raw bytes on disk |
| --- | --- | --- | --- |
| `lessons-JA7w5j7t.js` | 1,117.06 kB | 314.47 kB | 1,117,057 |
| `d1-BxRrsVIy.js` | 157.95 kB | 36.17 kB | 157,949 |
| `d2-q20DyiIb.js` | 129.10 kB | 29.03 kB | 129,098 |
| `d3-irMe1Plw.js` | 114.93 kB | 26.98 kB | 114,929 |
| `d4-BIdUXJ41.js` | 96.50 kB | 22.00 kB | 96,498 |
| `d5-Ccn4k2gh.js` | 102.69 kB | 23.59 kB | 102,685 |
| `loadQuestions-BFZDU1tH.js` | 1.27 kB | 0.70 kB | 1,273 |
| `lessonChecks-TL7awxUG.js` | 0.91 kB | 0.51 kB | 909 |

Chromium request log, dashboard first load: 8 asset requests. None were `d1`–`d5`, `lessons`, `questions`, `scenarios`, `cards`, `StudioPage`, `LearnPages`, `AssessPages`, `EventPatterns`, or `LandingZone`.

`/learn/1.1.1` then requested all five domain chunks. A single domain file is not enough: one file can list skill ids from another domain.

`/practice?question=q-d1-001` requested the five domain chunks and `lessons-JA7w5j7t.js`, plus cards, scenarios, LearnPages, and the visual catalog. Practice is not free of the lesson catalogue. `lessonChecks.ts` imports `lessons.ts`, and the practice page’s import graph still pulls the other catalogues.

Follow-up, not done: emit the lesson-check questions as their own small JSON so practice does not import `lessons.ts`. Split lesson JSON by domain only with the content tests and a browser check that a lesson still renders. Do not raise the warning limit to hide `lessons-*.js`.

## 9. Test, typecheck, build, and security

| Command | When | Result |
| --- | --- | --- |
| `npm test` | After the landmark change, and again after the docs edits. Vitest 4.1.12. | 5 files, 48 passed. `core.test.ts` 17, `content.test.ts` 3, `studio.test.ts` 14, all Node. `studio.ui.test.tsx` 5 and `app.test.tsx` 9, both happy-dom. Duration of the last run: 3.14s. |
| `npm run build` | After the landmark change, which is the `dist/` Chromium served. | `tsc --noEmit` and Vite succeeded. The docs edits were not rebuilt. They are not imported by the app. |
| Lint | — | No lint script is configured. None was added. |
| `npm audit` | After the docs edits. The lockfile was not changed by the landmark edit or the docs. | 0 vulnerabilities (`info` through `critical`). `npm audit fix --force` was not run. |

happy-dom did not replace the Chromium matrix. The Chromium script is not part of `npm test`.

## 10. Regression checks and learner-data preservation

Chromium, after the five prototype interactions and before the practice answers: `localStorage["sap-c03-learner-v1"]` parsed as `version` 1 and `attempts.length` 0. Mastery was not byte-compared. The later correct practice answer is expected to add an attempt. That was not read back.

Studio checks are local to the prototype and are cleared by Reset. The storage snapshot is the evidence they did not create a scored attempt.

happy-dom `app.test.tsx` still opens the dashboard, a handbook service, and settings; answers a lesson check and remounts; grades practice, a flashcard, and search; submits a deferred quiz; scores a scenario; opens the studio without changing the schema; links a lesson and a service to a prototype; links a wrong answer and finds it in search; and submits a timed mock. Those are happy-dom tests.

Not opened in Chromium in this phase: flashcards, the scenario lab, the mock exam session, notes, bookmarks, progress, glossary, settings import, and settings reset. The settings page was opened only to check Reduce motion.

Skill ids on the prototypes were already asserted by `studio.test.ts` against the blueprint. Content tests still require zero validator errors and zero warnings. `src/content/validate.ts` was not weakened.

No learner file was deleted. The schema version stayed 1. `parseImport` still rejects any other version.

## 11. Remaining risks and recommended next steps

| Item | User impact | Why it remains | Next action | Kind |
| --- | --- | --- | --- | --- |
| `lessons-*.js` is 1,117.06 kB, and practice downloads it | First practice or search load is still heavy | Splitting lessons without a separate lesson-check file would still pull the catalogue through `lessonChecks.ts` | Extract lesson-check JSON, then split lesson JSON by domain, with tests | Confirmed size, from the Vite log and the practice request list |
| Safari not run | A WebKit-only layout or form bug would be missed | Safari is installed. It was not automated. Playwright Chromium is a different engine | Run the same routes in Safari | Unverified |
| No physical device | Touch, browser chrome, and real zoom can differ from a resized window | No device was attached | Repeat landing, Transit Gateway, and disaster recovery on a phone | Unverified |
| No screen reader | Names that look right in the accessibility tree can still read badly | Not performed | Walk one prototype and one practice item in VoiceOver | Unverified |
| Keyboard tour is one node | A trap or a missing focus ring elsewhere would be missed | Only Enter on the log-account SVG button was tested | Tab from the skip link through a prototype and a quiz | Unverified beyond that node |
| axe covered three pages | A serious issue on an untested route would be missed | Time was spent on the interaction matrix | Run axe on the other four prototypes and on practice after an answer | Unverified for those routes |
| Contrast is token math plus two computed samples | A specific control could still be under 4.5:1 or 3:1 | Full rendered measurement was not done | Sample buttons, the sidebar, and status text in both themes | Partial. Not a conformance claim |
| Domain explorer bank loading | The explorer should avoid the bank until a difficulty is chosen | Chromium did not open that page | Load `/domains` with and without the difficulty filter and record requests | Code only |
| Search chunk list | Search works for “landing zone” | The request list was not captured for `/search` | Record it the next time the preview server is up | Browser result for the hit. Chunks not logged |
| Flashcards, scenarios, mock, import, reset | Regressions there would not show in this Chromium log | This phase’s browser time went to the studio and both practice paths | happy-dom covers several of them. Repeat the mock and import in a browser | happy-dom only |
| `needs-review` flags that this fetch did not clear | A learner can still meet a hedged sentence | The pages that would clear them were not the studio sources re-fetched here | Leave them until that specific page is opened | Confirmed still flagged |

Flags left in place: Lambda durable functions and retry wording, KMS ML-DSA and ML-KEM, Organizations RCP list, Bedrock and AgentCore, CodeCommit’s history conflict, Application Recovery Controller readiness check, AWS Transform versus Transform MGN, Data Transfer Terminal eligibility, Outposts failure modes, EKS Anywhere provider list, Database Savings Plans eligibility, and Verified Permissions. Aurora secondary-write behaviour for this tree is resolved and is not in that list.

MED defaults, EventBridge retention, Lambda’s default async retry count, Aurora promotion time, and DynamoDB latency were visible or known to exist on pages adjacent to what was read. They were not copied, and they are not stated as product facts here.

## What was not claimed

WCAG conformance was not claimed. Safari, a physical device, and a screen reader were not used. The happy-dom count is 14 of the 48 Vitest cases. The Chromium result is a separate script with the checks in sections 4 and 6, all passing on the last run, plus the clean practice-page axe scan.
