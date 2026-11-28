# Learner data model

The app is a local React client. Content is bundled. Learner state is a single JSON document.

## Storage

- Key: `sap-c03-learner-v1`
- `version` must be `1`
- Adapter: `loadState`, `saveState`, and `parseImport` in `src/lib/learner.ts`
- Saves happen in the browser after the first mount, so a failed read cannot be overwritten by the initial state
- Import rejects anything whose `version` is not `1`
- Export downloads the whole document. Attempts CSV is a separate, lossy view
- Replace the adapter if you later add a backend. Do not scatter `localStorage` calls through pages

There is no service worker. A hard refresh while offline is not supported. A normal refresh while online keeps progress because it lives in localStorage.

## State

`LearnerState` in `src/types.ts` holds:

- `preferences` — theme, type size, motion, study-plan length, daily minutes, exam warning, confidence prompt, shortcuts, sound, haptics
- `lessonProgress` — opened, completed, and skipped timestamps per skill id
- `attempts` — every graded question answer
- `practice` and `exam` — the open session, or null
- `exams` — submitted mock history
- `scenarios` — scored lab attempts
- `cards` — spaced-repetition state per card id
- `customDecks` and `personalCards` — decks and cards created on this device
- `bookmarks`, `notes`, `revisionQueue`, `flaggedQuestionIds`
- `serviceMarks` and `patternMarks`
- `diagnostic` — last diagnostic summary
- `reports` — question reports that stay on the device

Personal cards use ids that start with `fc-from-`. The flashcard page labels them as personal. They are not part of the verified bank.

## Question attempts

An attempt stores the question id, skill ids, domain ids, selected option ids, correctness, optional confidence, elapsed seconds, time, mode (`practice`, `exam`, `lesson`, or `diagnostic`), session id, whether it was the first attempt at that question, and whether the item was scenario-style.

The first attempt is computed from earlier attempts for the same question id. A later retry is stored and is not the first attempt.

A quiz that reveals answers only at the end, including the diagnostic, writes one attempt per question when it is submitted. A blank selection is stored as incorrect. Checking an answer before the end writes that attempt immediately, and submitting does not write it again. Time on a question is the seconds it stayed on screen, added up when you move to another question or submit. It is not the length of the whole sitting. Mock results keep that per-question time.

Option order is shuffled per session with a seeded generator and stored on the session, so a refresh does not reshuffle.

## Scoring

Multiple choice has one correct option. Multiple response gives credit only when the selected set equals the correct set. A missing correct option or an extra incorrect option scores the item wrong. Unanswered items are wrong. There is no penalty beyond that, which matches the exam guide’s “no penalty for guessing” rule, but a blank is still incorrect.

This mock scores all 75 presented questions. The official exam scores 65 and does not identify the 10 unscored items. A percentage in this app is not a scaled score from 100 to 1,000 and is not a pass or fail.

## Mastery

Rules live in `MASTERY_RULES` and `src/lib/mastery.ts`.

- Not started: no lesson activity and no answers
- Learning: the lesson was opened or fewer than 3 distinct questions have been answered
- Practicing: 3 or more distinct questions, and the revision rule has not fired
- Needs revision: first-attempt accuracy under 50% after 3 questions, or 2 misses in the last 3 attempts
- Proficient: at least 5 distinct questions and at least 80% first-attempt accuracy, and the skill is not in revision
- Mastered: at least 8 distinct questions, at least 85% first-attempt accuracy, at least one correct scenario-style question, and attempts on at least two local dates

One correct answer never marks a skill mastered. Skipping a lesson is allowed only after the scenario check is correct, or after the skill is already proficient or mastered. Skip is not mastery.

## Readiness

`src/lib/readiness.ts` uses first attempts only. A scenario-style attempt weighs 1.25. An attempt older than 30 days weighs 0.7. A domain score is 75% of that weighted accuracy plus 25% of scenario-only accuracy. A domain is included only after 8 first attempts. The estimate is the blueprint-weighted average of included domains, renormalized over the domains that have evidence. Confidence is low, medium, or high from how many domains and answers are included. Mock percentages are reported separately.

## Scenarios

Single-choice decisions award the points on the chosen option. Multiple-choice decisions award full points for an exact match, half points for a non-empty subset of the correct choices with no wrong choice, and zero if any wrong choice is included. Order decisions award points in proportion to how many steps sit in the model position.

## Flashcards

Simplified SM-2 in `src/lib/srs.ts`. Again is due immediately, lowers ease, and counts a lapse. Almost is due in one day. Know grows the interval by the ease factor, with a minimum of one day. Ease stays between 1.3 and 3.

## Study plan

The plan orders skills by status, then by weak diagnostic domains, then by official domain weight, while respecting prerequisite links. Prerequisite links are a teaching map. They are not part of the official guide. Proficient and mastered skills drop out of the active plan. Weeks are weekdays only: 2, 4, 6, 8, 12, or a custom length from 1 to 24.
