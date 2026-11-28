# Phase 3.2 Prompt — AWS SAP-C03 Platform Finalisation

You are continuing the existing AWS Certified Solutions Architect – Professional (SAP-C03) learning platform.

This is **Phase 3.2: finalisation, performance refinement, accessibility verification, and regression testing**. The Visual Learning Studio has already been implemented and refined in Phases 3 and 3.1. Do not rebuild the application, replace existing prototypes, or add new product features. Close the remaining risks documented in `PHASE_3_1_VERIFICATION_REPORT.md` and leave the repository in a clearly documented, review-ready state.

## 1. Read the reports and inspect the actual working tree

Read these files where present:

- `PHASE_3_1_VERIFICATION_REPORT.md`
- `PHASE_3_REPORT.md`
- `PHASE_3_PROMPT_AWS_SAP-C03_VISUAL_LEARNING_STUDIO.md`
- `PHASE_3_1_VERIFICATION_PROMPT_AWS_SAP-C03.md`
- `MASTER_EXECUTION_PROMPT.md`
- `Grok_Agent_Build_Brief_AWS-SAP-C03.md` (canonical specification)
- `SECOND_STAGE_PROMPT_AWS_SAP-C03.md`
- `AUDIT_REPORT.md`
- `IMPLEMENTATION_REPORT.md`
- `DATA_MODEL.md`
- `SOURCES.md`

The Phase 3.1 report records a 28 November 2026 snapshot, content version `2026-11-28.6`. It reports 48 automated tests passing, build/typecheck passing, all five Studio prototypes passing the reported Chromium matrix, and practice correct/incorrect paths tested. Remaining gaps include Safari, physical-device, screen-reader and full keyboard-only testing; axe scans on only three pages; a 1,117.06 kB raw / 314.47 kB gzip lesson catalogue chunk; practice loading that catalogue; unverified domain-explorer conditional loading; and incomplete browser regression coverage for flashcards, scenarios, mock exams, notes, bookmarks and settings import/reset. The work was reported uncommitted on `chore/dev-dependency-upgrades`.

Treat that as a historical snapshot, not proof of the current repository state. Inspect the actual code, package scripts, Git status, current tests and current build.

Before editing, report:
1. Current branch, HEAD commit, upstream status and full Git status.
2. Whether Phase 3/3.1 changes are committed.
3. Current test, typecheck and build results.
4. Exact files/components you intend to inspect or modify.

**The working tree contains substantial uncommitted work. Preserve it.**
- Do not run `git reset`, `git clean`, checkout/revert commands, or destructive cleanup.
- Do not overwrite or discard user changes.
- Do not commit, push, force-push, rebase, or create a pull request.
- Do not switch branches unless necessary and explicitly explained first.
- Do not change learner storage key `sap-c03-learner-v1` or schema version 1.
- Do not overwrite earlier reports; create `PHASE_3_2_FINALISATION_REPORT.md`.

Work in the existing project root. Do not create a nested project.

## 2. Priority A — reduce the remaining lesson-catalogue bundle safely

The Phase 3.1 report measured `lessons-JA7w5j7t.js` at about 1,117.06 kB raw / 314.47 kB gzip. It also observed that `/practice?question=q-d1-001` requested this lesson chunk because `lessonChecks.ts` imports the lesson catalogue.

Investigate the current import graph:
- identify every import of the full lesson catalogue;
- identify which routes actually need complete lesson content;
- identify how lesson-check questions are represented and loaded;
- check dependencies of search, analytics, lesson rendering, practice and mock exams;
- determine whether lesson content can be split by domain without breaking cross-domain skill references, validation, search or deep links.

Preferred approach, if safe:
1. Extract lesson-check question data into a small independent module that does not import the full lesson catalogue.
2. Make practice load only the question data and metadata it needs.
3. Split lesson content by domain or another sensible loading boundary if this can be done safely.
4. Keep content validation comprehensive; do not weaken or bypass `src/content/validate.ts`.
5. Keep dashboard and unrelated routes free of unnecessary lesson, question, scenario, flashcard and Studio chunks.

Acceptance criteria:
- Dashboard first load does not request the full lesson catalogue.
- Practice first load does not request the full lesson catalogue unless a specific displayed feature genuinely requires it.
- Opening a lesson loads the content needed for that lesson and required shared metadata.
- Search returns the same relevant lesson, service and visual-resource results.
- Mock exams, practice, lesson checks, analytics and lesson navigation remain correct.
- All lesson IDs and SAP-C03 skill mappings remain valid.
- No content or learner progress is lost.
- Report before/after raw and gzip sizes and network requests for dashboard, practice, a lesson, search and mock exam.

Do not merely raise Vite's `chunkSizeWarningLimit`. Do not perform a broad refactor without tests. If a safe split is not possible, explain the dependency and provide a precise follow-up recommendation.

## 3. Priority B — complete real-browser regression testing

Use the production build and a real browser. Use existing Playwright tooling if available; one-off tooling may be used outside production dependencies.

Test and record actual outcomes for:

**Learning and revision**
- Dashboard and navigation.
- Domain explorer with no difficulty filter, each difficulty filter, clearing filters, switching domains and refresh. Capture network requests to verify when question chunks load.
- Lesson list and a representative lesson from each domain.
- Lesson checks: correct/incorrect answers, feedback, retry/reset and progress effects.
- Service handbook: search/filter, open service, source links and cross-links.
- Glossary search and navigation.
- Flashcards: reveal, known/again or equivalent controls, deck navigation and persistence where applicable.
- Scenario lab: open, complete steps, submit, feedback and reset/retry.
- Practice: correct/incorrect answers, explanation, next question, filters and navigation.
- Mock exam: start, answer, navigate, timer behaviour, submit, results and review.
- Analytics/progress.
- Notes and bookmarks, including persistence after reload if applicable.
- Settings: theme, reduced motion, export, valid import, rejection of invalid/incompatible data, and reset only through the intended confirmation flow.

**Visual Learning Studio**
- Open `/studio` and all five prototype routes directly and through navigation/cards.
- Exercise a representative interaction in each prototype.
- Verify lesson, handbook, search and practice-review links.
- Confirm Studio understanding checks do not alter scored attempts or mastery.

**Learner data safety**
Use a disposable test profile or copied test data for import/reset testing. Never reset or overwrite the user's actual learner data.

For each check record browser/version, viewport, route/action, expected and actual result, pass/fail, console/page errors, failed requests and relevant warnings. A route rendering is not proof that its workflow passed.

## 4. Priority C — Safari and physical-device testing where available

The Phase 3.1 report says Safari 27.2 was installed but not driven, and no physical phone/tablet was used.

**Safari:** If Safari and safaridriver remain available, test the dashboard, one lesson, practice, mock exam and all five Studio prototypes. Test direct route loading, refresh, SVG selection, controls, scrolling, reset, theme, reduced motion and responsive layout. Record exact Safari version and results. Do not describe Chromium as Safari testing. If automation is unavailable, perform feasible manual Safari checks and state the limitation.

**Physical device:** If a real phone/tablet is available, test at least landing zone, Transit Gateway and disaster recovery for touch selection, zoom/pan, scrolling, controls, orientation and readability. Record device, OS, browser and viewport. If none is available, say so explicitly; emulation is not physical-device testing.

## 5. Priority D — keyboard and screen-reader accessibility

The previous report did not complete a keyboard-only tour or screen-reader test.

**Keyboard-only:** With the mouse untouched, test skip link, navigation, menu controls, tab order through each prototype, SVG nodes and component-list equivalents, detail panels, lenses, simulation controls, reset, decision-tree answers/back/restart, practice options/submit/next/feedback, and mock-exam navigation/submission. Check focus visibility and keyboard traps. Fix missing keyboard access, incorrect focus order, invisible focus and pointer-only controls.

**Screen reader:** If VoiceOver is available, test at least one Studio prototype with SVG nodes and component-list equivalent, the database decision tree, one practice question and feedback, and one mock-exam question/navigation. Check names, roles, states, selected status, instructions, live updates, decorative SVG noise and useful diagram text equivalents. Record screen reader and OS versions. If no screen reader can be run, state so; code inspection is not screen-reader verification.

**Automated accessibility:**
- Run axe-core or the existing equivalent on all five Studio routes, dashboard, a lesson, practice before and after answering, and mock exam.
- Avoid a permanent dependency unless justified.
- Fix serious and moderate violations where safe.
- Record page, theme, viewport, violation ID, impact and outcome.
- Recheck rendered contrast for text, controls, borders, focus indicators and status text in both themes. Do not rely only on token arithmetic.
- Do not claim WCAG conformance unless the required scope has been evaluated.

## 6. Priority E — verify domain-explorer conditional loading

The Phase 3.1 report says this behaviour was not separately opened in Chromium.

Test the actual domain-explorer route:
- with no difficulty filter;
- after selecting each difficulty;
- when changing and clearing filters;
- when switching domains;
- after refresh and direct navigation.

Capture network requests. Confirm question-bank chunks are not loaded until needed and filtering does not duplicate or omit questions.

## 7. Priority F — regression, content integrity and code quality

Run the full available test suite, TypeScript check, production build, configured lint command and `npm audit` or existing dependency check where appropriate. Do not add lint tooling just to make the report look complete; state if no lint script exists.

Verify:
- five official SAP-C03 domain weights and skill IDs remain intact;
- lesson IDs, question IDs, flashcards, scenarios, handbook entries and visual mappings remain valid;
- `src/content/validate.ts` has not been weakened;
- search results and deep links remain valid;
- all five Studio prototypes remain functional;
- storage remains `sap-c03-learner-v1`, schema version 1;
- valid export/import preserves data and invalid imports are rejected safely;
- no runtime errors, unhandled rejections, React warnings or broken internal links occur in tested flows.

Never clear actual learner state to make tests pass.

## 8. Fix defects and rerun affected tests

Do not stop after writing a gap list. Fix issues that can safely be fixed, then rerun relevant automated and browser checks.

For each remaining item state user impact, whether it is a confirmed defect or unverified risk, why it remains, the next action, and whether it blocks release.

## 9. Git and change-management requirements

The Phase 3.1 report recorded substantial uncommitted changes on `chore/dev-dependency-upgrades`, local `main` at the same commit, and no upstream. Recheck; do not assume this remains true.

- Preserve every existing modification and untracked file.
- Do not stage, commit, push, force-push, rebase, reset, clean or discard changes.
- Review the diff and identify files changed in this phase versus pre-existing work where possible.
- Report branch, HEAD, upstream, staged/unstaged/untracked status and changed-file list.
- Leave the repository review-ready but uncommitted.

## 10. Final report

Create `PHASE_3_2_FINALISATION_REPORT.md` in the project root. Do not overwrite `PHASE_3_1_VERIFICATION_REPORT.md` or earlier reports.

Include:
1. Date, app version and content version.
2. Initial and final Git branch/HEAD/status/upstream.
3. Summary of code/content changes.
4. Before/after bundle sizes, gzip sizes and route network-request observations.
5. Browser regression matrix for all workflows in scope.
6. Safari version/results or explicit reason not tested.
7. Physical-device details/results or explicit statement not tested.
8. Keyboard-only results.
9. Screen-reader results and limitations.
10. axe findings across tested pages/themes.
11. Contrast methodology and actual measurements.
12. Domain-explorer conditional-loading evidence.
13. Test, typecheck, build, lint (if configured) and security commands with actual outcomes.
14. Learner-data/storage compatibility confirmation.
15. Remaining risks, user impact and recommended next actions.
16. Exact list of files changed in this phase.

Clearly distinguish unit tests, happy-dom tests, real-browser automation, manual browser checks, accessibility scans and checks not performed. Do not inflate counts or claim tests that were not run.

## 11. Completion criteria

Phase 3.2 is complete when:
- lesson-catalogue/practice loading is safely improved or a technically specific reason and follow-up plan is documented;
- dashboard, practice, lessons, search and mock-exam loading behaviour is measured;
- domain-explorer conditional loading is browser-verified;
- major existing app workflows are regression-tested in a real browser;
- Safari and physical-device checks are performed where available or clearly marked unavailable;
- keyboard, screen-reader and automated accessibility coverage is materially improved, with limitations stated;
- learner data, schema, core content and features remain intact;
- available automated checks pass;
- the final report is evidence-based and the working tree remains uncommitted and intact.

## Start Phase 3.2 now

Inspect the repository and Git status first. Read the Phase 3.1 report, then focus on the lesson-catalogue performance issue, full regression testing, Safari/device checks where available, and keyboard/screen-reader accessibility. Preserve the existing implementation and learner data. Do not add features, rebuild, commit or push.
