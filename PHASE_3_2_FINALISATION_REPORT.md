# Phase 3.2 finalisation report

Date: 2026-11-28. App version: `1.0.0` (`package.json`). Content version: `2026-11-28.6` (`src/content/version.ts`). The version was not bumped. Tradeoff rows changed shape only; the sentences were not rewritten, and no AWS page was fetched in this phase.

This phase did not rebuild the product, replace the five Visual Learning Studio prototypes, or change learner storage. `dist/` stays gitignored. Nothing was staged, committed, pushed, reset, or cleaned.

## 1. Date, app version, and content version

- Date of this run: 2026-11-28.
- App: `aws-sap-c03` 1.0.0.
- Content: `2026-11-28.6`.
- Tooling actually used: Node (system), Vite 6.4.6, Vitest 4.1.12, TypeScript via `tsc --noEmit`, Playwright 1.65.1 driving Chromium 159.0.8154.6, axe-core from the one-off install at `/tmp/sap-a11y` (not a `package.json` dependency). Playwright lives at `/tmp/sap-pw` and is not a project dependency.
- Host: macOS 15.8.3 (build 24H241). `safaridriver --version` reports `Included with Safari 27.2 (20625.2.8.18.4)`.

## 2. Initial and final Git state

Branch throughout: `chore/dev-dependency-upgrades`.

HEAD throughout: `220290c7ed45e5a24d620ca1efbd8c2be72a4798` (“Upgrade vitest and happy-dom past the dev advisories.”).

Local `main` is the same commit. Neither branch has an upstream (`git rev-parse --abbrev-ref --symbolic-full-name @{upstream}` fails with “no upstream configured”).

At the start of Phase 3.2, Phase 3 and Phase 3.1 were already uncommitted on this commit. That remained true. The final tree is still uncommitted. `git status -sb` still begins with `## chore/dev-dependency-upgrades` and a dirty worktree. No commits were created.

## 3. Summary of code and content changes

The lesson catalogue is no longer one chunk that practice must download.

- `src/content/loadLessons.ts` loads one domain file, or all five, with dynamic `import()`.
- `src/content/lessonIndex.json` is the small explorer index (skill id, minutes, services). The domain explorer loads that file and does not load lesson bodies.
- `src/content/lessonChecks.json` plus `src/content/lessonChecks.ts` build the 115 lesson-check questions from stored checks and blueprint skill metadata. `lessonChecks.ts` does not import `lessons.ts`.
- A lesson page calls `loadLesson(skillId)` and loads one domain chunk. Search still calls `loadAllLessons()` because the corpus includes “need to know” and takeaways.
- Practice and the scenario lab load their banks with dynamic import. The practice home does not import lesson bodies, cards, or scenarios. After an answer, the explanation requests the card chunk, because the related-flashcard link is on the page.
- `src/content/lessons.ts` still eager-loads lesson JSON for tests and `validate.ts`. App pages do not import it.

A production crash on `/learn/5.1.1` was fixed. Domain 5 stored `tradeoffs` as an object, and the lesson table calls `.map`. Domain 3 used `detail` and domain 4 used `assessment`, so those note cells would have been empty. All three files now use `{ dimension, note }` and the original sentences. `validate.ts` now rejects a tradeoff list that is not an array or a row without a string dimension and a string note. That check was added; no existing check was removed.

Accessibility fixes, after the browser runs below:

- The skip link target `<main id="content">` has `tabIndex={-1}`. Enter on “Skip to content” focuses it.
- Below 980px the closed sidebar is `visibility: hidden` and `inert`, so its links are not in the tab order. Opening Menu moves focus to the first nav link.
- Practice and the mock exam have a “Skip question numbers” control. Question buttons are named “Question N”.
- The “Report a problem” select and textarea have visible labels. axe had flagged the select as critical `select-name`.
- Dialogs trap Tab and keep focus on the dialog when the parent re-renders (the exam timer was able to recreate the close handler every second).
- After Check answer, focus moves to the feedback region.

## 4. Bundle sizes and route requests

Vite’s chunk-size warning is gone. `chunkSizeWarningLimit` was not changed.

Phase 3.1 left one lesson chunk, `lessons-JA7w5j7t.js`, at 1,117.06 kB raw and 314.47 kB gzip. Practice downloaded it. The extracted lesson-check file at that time was 0.91 kB because it imported the lesson module.

Final production build (Vite 6.4.6, 117 modules). Sizes are Vite’s raw and gzip figures.

| Chunk | Raw | Gzip | What it is |
| --- | ---: | ---: | --- |
| `d1-CpD8VUQY.js` | 338.95 kB | 99.19 kB | Domain 1 lessons. Largest chunk. |
| `lessonChecks-BjbD8_h_.js` | 313.77 kB | 80.42 kB | Lesson-check questions, not lesson bodies. |
| `scenarios-B9WUHzDp.js` | 270.88 kB | 74.38 kB | Scenario lab, loaded on that route. |
| `d2-DQCsxWh4.js` | 238.94 kB | 65.32 kB | Domain 2 lessons. |
| `d3-DmbZAkwE.js` | 206.15 kB | 59.45 kB | Domain 3 lessons. |
| `d5-uXKEXnA1.js` | 189.98 kB | 54.14 kB | Domain 5 lessons. |
| `d4-Bc9ZNeYh.js` | 144.16 kB | 40.88 kB | Domain 4 lessons. |
| `d1-BxRrsVIy.js` | 157.95 kB | 36.17 kB | Domain 1 question bank. |
| `d2-q20DyiIb.js` | 129.10 kB | 29.03 kB | Domain 2 question bank. |
| `d3-irMe1Plw.js` | 114.93 kB | 26.98 kB | Domain 3 question bank. |
| `d5-Ccn4k2gh.js` | 102.69 kB | 23.59 kB | Domain 5 question bank. |
| `d4-BIdUXJ41.js` | 96.50 kB | 22.00 kB | Domain 4 question bank. |
| `cards-6UekL6hK.js` | 85.68 kB | 25.96 kB | Flashcards. |
| `lessonIndex-CPjl8gKq.js` | 11.87 kB | 2.28 kB | Explorer index. |
| `index-DEL2a7rP.js` | 25.29 kB | 7.93 kB | App shell entry on the final build. |
| `index-BtfeaU8I.css` | 8.12 kB | 2.68 kB | Global CSS. |

Question-bank hashes are the same ones Phase 3.1 published. Lesson-domain hashes are new because the bodies were split, and domain 3–5 changed again when the tradeoff shape was corrected.

Requests captured in Playwright Chromium against `http://127.0.0.1:4173` on the final `dist`:

| Route | Requests that matter |
| --- | --- |
| `/` dashboard | 8 same-origin assets. No lesson-domain file, question-bank file, `lessonChecks`, `lessonIndex`, scenarios, cards, studio chunk, `LearnPages`, or `AssessPages`. |
| `/domains` with no difficulty | `lessonIndex-CPjl8gKq.js` only. No lesson body and no question bank. Skill count 115. |
| `/domains` after a difficulty is chosen | The five question-bank files and `lessonChecks` load once. Changing difficulty does not request them again. |
| `/learn/1.1.1` through `/learn/5.1.1` | Exactly one lesson file, the matching domain file above, plus the question catalogue. Domain 5 renders. |
| `/practice?question=q-d1-001` before an answer | `lessonChecks` and all five question files. No lesson body, no cards, no scenarios. |
| Same practice URL after Check answer | Adds `cards-6UekL6hK.js` only. Still no lesson body and no scenarios chunk. |
| `/search` for “landing zone” | All five lesson-domain files. A hit points at `/studio/landing-zone`. |
| `/exam` before start | Question checks load. No lesson body. |

## 5. Browser regression matrix

Runner: Playwright 1.65.1, Chromium 159.0.8154.6, headless, viewport 1280×800, disposable browser profile, production preview. This is not Safari and not a physical device. happy-dom tests are listed in section 13 and are not part of this matrix.

An earlier run on the pre-fix bundle white-screened `/learn/5.1.1` with `TypeError: i.tradeoffs.map is not a function`. That build was discarded. The matrix below is the last run, after the tradeoff fix, the accessibility fixes, and the feedback-focus change. All twelve checks passed. No check failed on a missing heading, a failed document request (other than the ignored favicon rule in the script), or a lost prototype.

| Workflow | Result | Evidence |
| --- | --- | --- |
| Dashboard and catalogue boundaries | Pass | Heading “Today’s architecture practice”. 8 assets, none of the heavy catalogues. |
| Domain explorer, no difficulty | Pass | Index only. 115 skills. |
| Each difficulty, clear, domain switch, refresh, direct `?difficulty=expert` | Pass | Counts below. Domain 1 stays 34 across reload. Direct expert URL matches the expert count. Clear returns 115. |
| One lesson in each domain | Pass | `1.1.1`, `2.1.1`, `3.1.1`, `4.1.1`, `5.1.1` each show the skill heading and “What you need to know”, and each requests only its own lesson file. |
| Lesson check, note, bookmark, reload | Pass | Verdicts “Correct.” and “Not the best design.” Note text and the bookmark href `/learn/1.1.1` survive reload. |
| Handbook, glossary, flashcards, scenario | Pass | Handbook search, Transit Gateway service page, an AWS docs link, glossary RPO, card grades including Again, scenario “Score this design”, reload returns the score button. |
| Practice correct and incorrect paths, short quiz, mock, progress | Pass | Wrong answer on `q-d1-001` exposes “Event-driven patterns”. A 2-question quiz shows “Question 1 of 2” and “Question 2 of 2”. Mock start, Next, Alt+Arrow, submit, and “Mock result”. Progress heading “How the answers break down”. |
| All five studios, unknown id, and scored-attempt check | Pass | Routes load, one representative control runs on each, unknown id shows “Visual not found”. Afterwards `localStorage` is version 1 with `attempts.length === 0`. |
| Settings theme, reduced motion, export, import, reject, reset | Pass | Disposable profile only. Dark then light set `data-theme`. Reduce motion set `data-motion=reduce`. Export, replace-import restored daily minutes 77, a version 2 file and a non-JSON file were rejected, Erase stayed disabled until `RESET`, and reset restored version 1, zero attempts, and 45 daily minutes. |

Studio controls covered in that pass: landing-zone account selection and zoom, Transit Gateway “Withdraw the Direct Connect advertisement”, disaster-recovery “Hours”, event-pattern Step/Play, database “Analytical queries across a large history”.

## 6. Safari

Safari 27.2 is installed. `safaridriver` was started on port 4455 and answered `/status`.

Creating a session failed:

`POST /session` returned 500: `Could not create a session: You must enable 'Allow remote automation' in the Developer section of Safari Settings to control Safari via WebDriver.`

Remote automation was not switched on. The user’s Safari was not opened, so its `localStorage` was not read or written. There is no Safari pass. Playwright’s WebKit build was not used and is not Safari.

## 7. Physical device

No phone or tablet was attached. `system_profiler SPUSBDataType` showed Apple USB hubs, a Dell MS116 mouse, and an Apple USB-C Digital AV Multiport Adapter. `xcrun xctrace` and `xcrun devicectl` are not installed. A 390×844 Chromium viewport was used for the mobile menu keyboard check in section 8. That viewport is not a device, and it is not recorded here as one.

## 8. Keyboard-only results

Input was `Tab`, `Shift+Tab`, `Enter`, `Space`, `ArrowDown`, and the exam Alt+arrow shortcuts. The mouse was not used for these checks. Viewport 1280×800 unless noted. Chromium, same preview as section 5, final bundle.

| Check | Result |
| --- | --- |
| First Tab is “Skip to content”. Enter focuses `#content`. Outline is `3px solid`. | Pass |
| Landing-zone SVG node “Account. Management account”. Enter sets `aria-pressed=true`. The node rect stroke is 4px. ArrowDown moves to “Service. Identity Center” and presses it. The component-list button activates with Enter. | Pass |
| Disaster recovery. Tab reaches the checked radio “Hours”. ArrowDown twice selects “Seconds”. The heading becomes “No single pattern fits”. Tab reaches “Zoom in”; Enter shows “View 120%”. Unchecked radios are not separate tab stops; that is ordinary radio-group behaviour. | Pass |
| Transit Gateway. Enter on “Withdraw the Direct Connect advertisement” exposes “Direct Connect prefix withdrawn…”. | Pass |
| Event patterns. Enter on Play renames the button to Pause and sets `aria-pressed=true`. | Pass |
| Database tree. Enter on “Operational reads…” advances the question. Shift+Tab reaches Back (it sits before the new options). Enter returns to “Question 1…”. Restart is the next button. | Pass |
| Practice. Tab to “Try this question”, Enter, Tab to “Skip question numbers”, Enter focuses the stem, Enter selects an option, Enter on “Check answer”. Focus then lands on `#practice-feedback` and the verdict heading is “Incorrect” for the first option of `q-d1-001`. | Pass |
| Mock exam. Tab to start, Tab to “Skip question numbers”, answer with Space, Alt+ArrowRight moves the current number to 2, Alt+ArrowLeft returns to 1, Enter on “Submit exam”. Focus is on the acknowledgement checkbox. Tab wraps inside the dialog (checkbox → Return → checkbox). Space, then Submit, reaches “Mock result”. | Pass |
| 390×844. The first tabs are Skip, Menu, the search field, and Search. Dashboard is not reachable while the drawer is closed. Enter on Menu focuses Dashboard and sets `aria-expanded=true`. | Pass |

No keyboard trap was left in the pages above. The dialog is now the place that intentionally wraps Tab.

## 9. Screen reader

VoiceOver was not started. Turning it on would take speech and focus for the whole Mac session, and there is no headless VoiceOver transcript.

A macOS Accessibility tree was not collected. `osascript` can see process names, but reading UI elements of “Google Chrome for Testing” failed with error `-1719`: `osascript is not allowed assistive access.` Safari was not showing the app, so there was no Safari window to read either.

Names, roles, and `aria-pressed` / `aria-live` in the components were inspected and exercised from the keyboard. That is not a screen-reader pass. axe results are in section 10 and are not a screen-reader pass either.

OS version, for the record: macOS 15.8.3. No VoiceOver version is available because VoiceOver did not run.

## 10. axe findings

axe-core, injected at runtime, both themes, viewport 1280×800. Theme was set with the Settings “Theme” control, then each route was loaded. “0” means `axe.run` returned no violations.

| Page | Light | Dark |
| --- | --- | --- |
| `/` dashboard | 0 | 0 |
| `/learn/1.1.1` | 0 | 0 |
| `/practice?question=q-d1-001` before an answer | 0 | 0 |
| Same page after Check answer | 0 | 0 |
| `/studio/landing-zone` | 0 | 0 |
| `/studio/transit-gateway` | 0 | 0 |
| `/studio/disaster-recovery` | 0 | 0 |
| `/studio/event-patterns` | 0 | 0 |
| `/studio/database-tree` | 0 | 0 |
| `/exam` home | 0 | 0 |
| `/exam` in a session, before the submit dialog | 0 | 0 |

Before the label fix, practice-after was `critical: select-name` in both themes. The select was the unlabelled “Report a problem” control. After the label, the same scan was 0.

The open submit dialog was scanned once more, light theme only, on the final bundle: 0 violations. Dark theme was not scanned while the dialog was open.

This is not a WCAG conformance claim.

## 11. Contrast

Method: Playwright Chromium, 1280×800, theme chosen in Settings so `document.documentElement.dataset.theme` is `light` or `dark`. Colours are `getComputedStyle` values, not the stylesheet tokens alone. Ratio is the WCAG relative-luminance formula, rounded to two decimals. The same pairs were read on Settings and on `/studio/landing-zone`.

| Pair | Light | Dark |
| --- | --- | --- |
| Body text on page background | `#1c1915` on `#f3efe6` = 15.26 | `#f3efe6` on `#121614` = 15.91 |
| Footer / soft text on page background | `#5e584e` on `#f3efe6` = 6.14 | `#c3bbb0` on `#121614` = 9.61 |
| Button text on button background | 17.23 | 13.96 |
| Callout text on callout background | 13.35 | 11.84 |
| Status text (`[role=status]` on the landing studio) | 6.14 | 9.61 |
| Sidebar dim text on sidebar | 9.34 | 8.02 |
| Button border on button background | `#867f68` on `#fffdf8` = 3.94 | `#717973` on `#1c2320` = 3.57 |
| Focus outline (`3px solid`) on page background | `#0e5f5c` on `#f3efe6` = 6.51 | `#7fd1c8` on `#121614` = 10.30 |

The focus outline was measured on “Skip to content” and on “Zoom in”. The SVG selection stroke is the same focus colour, 4px, measured while the node was focused. Text pairs above are above 4.5. The button border is the lowest pair measured. These figures are measurements, not a conformance statement.

## 12. Domain-explorer conditional loading

Captured in the same Chromium session as section 5.

- No difficulty: `lessonIndex-CPjl8gKq.js` only. Skill line “115 skills”. No question file and no lesson body.
- foundational 8, intermediate 46, advanced 115, expert 17. The question bank and lesson checks load on the first of these and are not requested again for the later ones.
- Domain 1 narrows the list to 34. Reload keeps 34. `/domains?difficulty=expert` shows 17. Clearing both filters returns 115.
- The list is a filter over the skill catalogue, so a skill is not repeated.
- Advanced matches every skill because every lesson scenario check is stored as `"difficulty": "advanced"` in the lesson JSON (115 of 115). The filter keeps a skill when any of its questions has the chosen difficulty, so the four counts are not a partition of 115. The question bank also contains the value `medium` on some items, and `medium` is not one of the four dropdown options. Unfiltered, all 115 skills still show. This tagging predates the split; the split preserved it.

## 13. Tests, typecheck, build, lint, and security

| Command | Outcome |
| --- | --- |
| `npm test` (`vitest run` 4.1.12) | 5 files, 49 tests passed. Pre-commit run 15:49:23, duration 3.14s. `src/lib/core.test.ts` 17, `src/content/content.test.ts` 4, `src/visual/studio.test.ts` 14, `src/visual/studio.ui.test.tsx` 5 (happy-dom), `src/pages/app.test.tsx` 9 (happy-dom). |
| `npm run build` (`tsc --noEmit && vite build`) | Passed. Pre-commit build 117 modules, 793ms, no chunk warning. The chunk names and sizes in section 4 match that build. |
| Lint | No lint script exists. None was added. |
| `npm audit` | `auditReportVersion` 2. info 0, low 0, moderate 0, high 0, critical 0, total 0. The lockfile was not changed in this phase. `npm audit fix --force` was not run. |

happy-dom results are not browser results. The content test checks that extracted lesson checks and the lesson index still match `LESSONS`, and the structural validator reports no errors. `validate.ts` gained the tradeoff-shape check and lost none.

Blueprint weights in `src/content/blueprint.ts` are still 0.25, 0.25, 0.15, 0.15, and 0.20. The explorer showed 115 skills and 34 in domain 1, which matches the domain 1 lesson file length. Storage key `sap-c03-learner-v1` and `STATE_VERSION` 1 are unchanged; `core.test.ts` still asserts the key.

Search for “landing zone” still returns `/studio/landing-zone`. The five studio routes render. Needs-review flags were not cleared. No AWS documentation page was re-fetched.

## 14. Learner-data compatibility

- Key: `sap-c03-learner-v1`.
- Schema version: 1. It was not incremented. Optional `elapsedSeconds` and `focusStartedAt` were left as they are.
- Export, valid import, invalid JSON, a version 2 file, and reset were exercised only inside a disposable Playwright profile. Reset required the confirmation phrase.
- The Safari session never started, so the user’s Safari store was not snapshotted and not written.
- Studio understanding checks did not add scored attempts in the browser run (version 1, `attempts.length === 0` after the five prototypes).
- Lesson checks and practice answers do write attempts. That is existing learner behaviour, and it was not used as a reason to wipe storage.

## 15. Remaining risks and next actions

| Item | User impact | Kind | Why it remains | Next action | Blocks release? |
| --- | --- | --- | --- | --- | --- |
| Safari was not driven | Safari-only layout or storage bugs would be invisible | Confirmed gap | “Allow remote automation” is off, and it was not enabled on this machine | Turn it on and repeat dashboard, one lesson, practice, mock, and the five studios, including refresh, SVG, scroll, theme, and reduced motion. Do not import or reset in the user’s profile. | No for a local Chromium preview. Yes before calling Safari supported. |
| No physical phone or tablet | Touch, zoom, and orientation are unverified | Confirmed gap | Nothing was plugged in, and device tools are not installed | Run landing zone, Transit Gateway, and disaster recovery on a real phone. | No |
| VoiceOver was not run | Names that look right in code can still be noisy in VoiceOver | Confirmed gap | Starting VoiceOver would take over the session. Assistive access for `osascript` was denied (`-1719`). | With the user present, run VoiceOver on one SVG studio, the database tree, one practice question, and one mock question. | No for this local build. It blocks any screen-reader claim. |
| Search downloads all five lesson domains | First search pays about 339+239+206+190+144 kB raw | Confirmed behaviour | The corpus includes need-to-know and takeaways. A thinner index would drop those hits. | Only change this if a search design can keep those fields without the bodies. | No |
| Practice feedback downloads the card catalogue (85.68 kB) | Answering a question fetches cards | Confirmed, measured | The related-flashcard link is on the explanation | Leave it unless that link is removed or pointed at a smaller index | No |
| Advanced filter matches all 115 skills | “Advanced” does not narrow the explorer | Pre-existing content, preserved | Every scenario check is tagged advanced | An editorial pass if some checks should be foundational, intermediate, or expert. Do not retag them just to make the counts look even. | No |
| Bank difficulty `medium` is not in the explorer dropdown | Those items do not have their own filter | Pre-existing | The dropdown lists four values | Map or rename `medium` in a content pass | No |
| Button border ratios 3.94 and 3.57 | Borders are the weakest measured pair | Measured | They were raised in Phase 3.1 and left alone | Decide in a design pass. Not changed here. | No |
| `lessons.ts` still eager-loads JSON for tests and validation | No cost to the dashboard | By design | Tests and `validate.ts` need the full catalogue | Keep app routes off that module | No |
| Needs-review topics and unverified AWS pages | A few notes are still marked for review | Pre-existing | This phase did not re-fetch docs | Keep the flags until a source pass | No |
| GitHub project-site subpath | The default base is `/` | Pre-existing | `BrowserRouter` has no basename | Documented in the README. Do not invent a subpath build. | No |
| Uncommitted Phase 3, 3.1, and 3.2 work | The branch does not contain this work on the remote | Confirmed | Commits were forbidden | Review the diff and commit only when you ask | No for local use |

## 16. Files changed in this phase

`git diff` against `220290c` mixes Phase 3, Phase 3.1, and Phase 3.2. The list below is the work done for Phase 3.2. Files that were already dirty, and were not edited for this phase, are listed after it so they are not mistaken for this phase.

Added:

- `src/content/loadLessons.ts`
- `src/content/lessonChecks.json`
- `src/content/lessonIndex.json`
- `PHASE_3_2_FINALISATION_REPORT.md`

Rewritten in this phase (the file was already untracked when the phase started):

- `src/content/lessonChecks.ts`

Edited in this phase. Starred files were already modified by Phase 3 or 3.1, and this phase edited them again:

- `src/content/lessons/d3.json`
- `src/content/lessons/d4.json`
- `src/content/lessons/d5.json`
- `src/content/validate.ts`
- `src/content/content.test.ts`
- `src/lib/searchCorpus.ts` *
- `src/pages/LearnPages.tsx` *
- `src/pages/AssessPages.tsx` *
- `src/pages/app.test.tsx` *
- `src/ui/Shell.tsx` *
- `src/styles/global.css` *
- `src/ui/widgets.tsx`

Already dirty or untracked before this phase, and not part of the Phase 3.2 edit:

- Modified: `README.md`, `docs/AUDIT_REPORT.md`, `docs/IMPLEMENTATION_REPORT.md`, `docs/SOURCES.md`, `src/App.tsx`, `src/content/comparisonDecisions.ts`, `src/content/questions.ts`, `src/content/services.ts`, `src/content/sources.ts`, `src/content/version.ts`, `src/lib/search.ts`, `src/pages/DashboardPage.tsx`, `src/pages/ReferencePages.tsx`, `src/pages/StudyPages.tsx`
- Untracked: `PHASE_3_PROMPT_AWS_SAP-C03_VISUAL_LEARNING_STUDIO.md`, `PHASE_3_1_VERIFICATION_PROMPT_AWS_SAP-C03.md`, `PHASE_3_1_VERIFICATION_REPORT.md`, `PHASE_3_2_FINALISATION_PROMPT_AWS_SAP-C03.md`, `docs/FULL_REPORT.md`, `docs/PHASE_3_REPORT.md`, `src/content/loadQuestions.ts`, `src/lib/useQuestionCatalogue.ts`, `src/visual/`

`PHASE_3_1_VERIFICATION_REPORT.md` and `docs/PHASE_3_REPORT.md` were not overwritten.
