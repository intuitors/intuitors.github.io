# SAP-C03 Command Centre: review and improvements

## Fix first

### 1. Answers give themselves away
The correct option is the longest (or joint longest) in 260 of 269 single-answer questions (97%).

- Rewrite wrong options to match the correct one in length and detail.
- Add a content test that fails when this pattern creeps back.

### 2. Lesson checks don't shuffle
The correct option is stored first 71% of the time, and `KnowledgeCheck` (`src/pages/LearnPages.tsx`) shows the stored order.

- Reuse the seeded `shuffle` from `src/lib/random.ts`.

### 3. Flashcards skip cards
In "Due now", Know or Almost removes the card from the list and also moves the cursor on, so the next card is jumped.

- In `grade` (`src/pages/AssessPages.tsx`):

```ts
if (deckId !== "due" || value === "again") setCursor((i) => i + 1);
```

## Lessons

- A typical lesson is about 1,370 words in 14 sections, very long on a phone. Show need to know, how it works, traps and the check by default, and fold the rest away.
- Replace headings like "1.1.1" with plain titles, such as "Event ordering and idempotency". Use them in lists and the study plan too.
- Ask the scenario question before the reading, with the recommendation hidden.
- Mark lessons as opened automatically and remove the button.
- Add "Next lesson" at the bottom.

## Study habit

- Add one "Continue" button on the dashboard: due cards, then one lesson, then 5 mixed questions.
- Send missed questions into spaced review automatically.
- Cut the 16 sidebar links down to Today, Learn, Practise and Reference, with the rest underneath.
- Explain acronyms on hover using the existing glossary.
- Make the site work offline.

## Content and upkeep

- Most skills have only 3 questions, so people will soon memorise them. Aim for 6 to 8, starting with domains 1 and 2 (25% each).
- Run `npm test` in the Pages workflow before deploying.
- Fix the flaky lesson check test in `src/pages/app.test.tsx`. It failed on a full run, then passed when its file ran alone.

## Suggested order

1. Fixes 1 to 3
2. Short lessons, plain titles and the Continue button
3. Everything else

*Reviewed at commit `70e6648`, 28 November 2026. AWS content was not fact-checked.*
