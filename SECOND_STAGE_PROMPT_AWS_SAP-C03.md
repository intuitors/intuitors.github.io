# Second-Stage Prompt — AWS SAP-C03 Platform Audit, Testing & Completion

You have completed the initial implementation pass for the AWS Certified
Solutions Architect – Professional (SAP-C03) learning platform.

Now switch roles: act as an independent senior software auditor, QA
engineer, AWS solutions architect, security reviewer, and learning-product
reviewer.

Your job is **not** to start over or merely describe what should be improved.
Your job is to inspect the application that exists, compare it with the
original product requirements, test it, fix the important defects and
incomplete features, and leave the project in the strongest working state
possible.

## 1. Read the specification before auditing

Read these project files completely:

1. `MASTER_EXECUTION_PROMPT.md`
2. `Grok_Agent_Build_Brief_AWS_SAP-C03.md`

The Build Brief is the canonical product specification. Preserve its
requirements, terminology, scope, and acceptance criteria. Do not substitute
a shorter summary or silently omit requirements.

Do not overwrite either prompt file. Work in the existing project root.
Do not create a nested project directory.

## 2. Establish the actual state

Before changing code:

- Inspect the complete project structure, package scripts, dependencies,
  configuration, documentation, and existing tests.
- Run the application using its documented command.
- Run the existing test, lint, type-check, and build commands where
  available.
- Record actual results. Do not assume a command passed because it exists.
- Identify broken routes, runtime errors, console errors, missing assets,
  dead controls, placeholder content, and unfinished flows.
- Preserve working implementation and user data. Avoid unnecessary rewrites.

Create an internal audit checklist mapped to the sections and acceptance
criteria in the Build Brief. Track each item as:
- PASS — implemented and verified;
- PARTIAL — exists but is incomplete or inadequately verified;
- FAIL — missing, broken, or materially incorrect;
- NOT VERIFIED — cannot be confirmed with available tooling.

Do not mark an item PASS based only on the presence of a page, component,
button, or code file. Verify the user-facing behaviour.

## 3. Audit the full product experience

Test every major product area required by the Build Brief, including:

- Dashboard, learner progress, readiness indicators, and recommendations.
- Official exam blueprint, all domains, tasks, and objective browsing.
- Learning path, lessons, lesson completion, and objective traceability.
- AWS service handbook, service details, comparisons, and search/filtering.
- Practice question bank, question selection, answer submission, explanations,
  bookmarks, and incorrect-answer review.
- Scenario and architecture exercises, decision-making interactions, and
  feedback.
- Flashcards, review controls, and spaced-review behaviour.
- Timed mock exams, navigation, flagging, timer, submission, scoring,
  multi-select handling, review, and attempt history.
- Global search, glossary, notes, bookmarks, settings, and study tools.
- Responsive layouts, accessibility, empty states, and error states.
- Persistence of learner progress, settings, notes, bookmarks, and assessment
  history across refreshes and app restarts, to the extent supported by the
  chosen architecture.

For each area, perform realistic end-to-end user actions. Check both the
normal path and relevant edge cases. For example, test unanswered questions,
multi-select answers, refreshing during or after a study session, empty
search results, and navigation away from and back to an assessment.

## 4. Verify SAP-C03 accuracy and traceability

Treat the current official AWS SAP-C03 exam guide and authoritative AWS
documentation as the source of truth.

- Re-verify the current exam guide, blueprint, domain weights, tasks, and
  skills using official AWS sources.
- Confirm that the application is SAP-C03-specific. Do not silently carry
  forward SAP-C02 objectives or content.
- Check that every required domain and task is represented in the objective
  browser.
- Sample and review lessons, questions, flashcards, and scenarios from every
  domain for accuracy, depth, and correct objective mapping.
- Check service capabilities, integrations, quotas, regional availability,
  pricing-related claims, and other details that may change.
- Confirm that source links work and that service-specific claims have
  useful source references and last-verified dates.
- Identify unsupported, stale, contradictory, or invented claims and correct
  them or clearly label them as uncertain.

Do not claim comprehensive content coverage unless the content inventory
supports that claim. If a requirement or objective lacks content, record it
as a gap.

## 5. Review learning and question quality

Evaluate whether the material teaches professional-level architecture
reasoning rather than memorisation alone.

Check that:

- Questions are original and are not represented as real, leaked, recalled,
  or guaranteed exam questions.
- Scenarios contain enough information to support a defensible answer.
- Correct answers follow from the stated requirements and constraints.
- Explanations state why the correct option is best, why plausible
  alternatives are weaker, and what changed requirement could make an
  alternative appropriate.
- Questions and learning assets map to the correct SAP-C03 objectives.
- Difficulty and distractors are credible for the Professional level.
- Readiness indicators are based on transparent evidence, not an arbitrary
  or unexplained AI-generated score.

Correct weak or misleading content. Do not inflate question counts with
duplicates, trivial variations, or low-quality filler.

## 6. Test technical quality

Run the checks supported by the project stack. At minimum, attempt:

- Production build.
- Automated unit and integration tests.
- Type checking, if applicable.
- Linting, if configured.
- Critical user-flow tests, automated or manual.
- Persistence and data-integrity checks.
- Responsive and accessibility checks.

Pay particular attention to:

- Incorrect scoring and answer evaluation.
- Multi-select questions and partial/incorrect selections.
- Timer expiry and exam submission.
- Progress calculations and readiness metrics.
- Stable identifiers and objective relationships.
- Persistence failures, duplicate records, and state loss.
- Broken navigation, forms, filters, and search.
- Security and privacy issues, including unsafe handling of user input,
  exposed secrets, and inappropriate storage of sensitive data.

Fix defects you find. Add regression tests for important bugs and critical
logic. Do not weaken or delete tests merely to make the suite pass.

## 7. Prioritise and implement fixes

Use this order:

1. Critical: app does not run, data loss, broken core workflows, incorrect
   exam scoring, serious security/privacy issues, or materially false AWS
   information.
2. High: missing required product areas, missing blueprint coverage,
   nonfunctional interactions, broken persistence, or major content gaps.
3. Medium: incomplete workflows, poor explanations, weak objective mapping,
   accessibility problems, and responsive-layout defects.
4. Low: visual polish, minor copy issues, and nonessential enhancements.

Implement fixes directly. Do not stop after producing an audit report.
Avoid adding features outside the Build Brief unless they are necessary to
make a required feature work correctly.

If a defect cannot be fixed safely or within the available environment,
document it precisely, including its impact and the steps needed to resolve
it.

## 8. Update project documentation

Update or add documentation so that it reflects the real, tested state:

- Exact install, development, build, and test commands.
- Application architecture and important data models.
- Where lessons, questions, flashcards, scenarios, and objective mappings
  are stored.
- How learner progress and assessment history are persisted.
- Official AWS sources used and the dates they were verified.
- Known limitations, incomplete objectives, and remaining work.

Do not claim that a test, feature, or content set is complete unless you
actually verified it.

## 9. Final verification

After implementing fixes:

- Run the production build again.
- Re-run the relevant automated tests, type checks, and lint checks.
- Re-test the critical user journeys in the running application.
- Confirm that fixes did not break previously working functionality.
- Report any check that could not be run and why.

## 10. Final report — be specific and evidence-based

Provide a concise but thorough report with:

1. **Overall status:** what is genuinely complete and what is not.
2. **Audit scorecard:** PASS, PARTIAL, FAIL, and NOT VERIFIED counts, grouped
   by the Build Brief's major product areas.
3. **Defects found and fixed:** include their impact and the changes made.
4. **Remaining gaps:** identify missing features, content, objectives, and
   limitations without disguising them.
5. **Test results:** exact commands run and their actual outcomes.
6. **SAP-C03 verification:** official sources checked, guide/version or
   verification date, and any blueprint/content discrepancies.
7. **How to run the finished application:** exact commands.
8. **Recommended next steps:** only the highest-priority remaining work.

Be candid. A visually convincing interface is not proof of a working
application. A successful build is not proof that the product requirements
are met. Do not report success without evidence.

## Start now

Read both prompt files, inspect the existing implementation, and begin the
audit. Test first, fix what matters, and verify again. Do not rebuild the
project from scratch unless the existing implementation is demonstrably
unusable and you explain why.
