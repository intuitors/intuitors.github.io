# Phase 3.1 Prompt — Visual Learning Studio Verification and Refinement

You are continuing the existing AWS Certified Solutions Architect – Professional (SAP-C03) learning platform. This is a verification and refinement phase, NOT a rebuild or new feature phase.

Do not create a separate app, replace the five prototypes, or add more visualizations. Work in the existing project root and preserve all learner data and existing features.

## 1. Inspect the project first

Read these files where present:
- `PHASE_3_PROMPT_AWS_SAP-C03_VISUAL_LEARNING_STUDIO.md`
- `PHASE_3_REPORT.md`
- `MASTER_EXECUTION_PROMPT.md`
- `Grok_Agent_Build_Brief_AWS-SAP-C03.md` (canonical specification)
- `SECOND_STAGE_PROMPT_AWS_SAP-C03.md`
- `AUDIT_REPORT.md`
- `IMPLEMENTATION_REPORT.md`
- `DATA_MODEL.md`
- `SOURCES.md`

Inspect the actual code, package scripts, Git branch/status, and current test/build state. Reports describe earlier snapshots and are not proof of the current working tree.

Do not overwrite the canonical Build Brief or `PHASE_3_REPORT.md`. Before editing, briefly report branch/status, whether Phase 3 changes are committed, and the files/components you plan to inspect.

## 2. Preserve the Phase 3 deliverable

Keep these routes and working integrations:
- `/studio`
- `/studio/landing-zone`
- `/studio/transit-gateway`
- `/studio/disaster-recovery`
- `/studio/event-patterns`
- `/studio/database-tree`

Preserve Learn navigation, dashboard card, lesson links, handbook links, search integration, and wrong-answer learning links.

Keep learner storage key `sap-c03-learner-v1` and schema version 1. Do not reset or discard progress. Studio understanding checks must not accidentally create scored attempts or change mastery.

## 3. Priority A — verify AWS accuracy and sources

The Phase 3 report records incomplete source verification. Re-open current official AWS documentation and verify every material AWS-specific claim in the prototypes.

**Landing zone:** Verify Control Tower's relationship to Organizations, Service Catalog, and IAM Identity Center; governance and SCP explanations; account and logging/security examples. Clearly distinguish AWS requirements from illustrative account layouts.

**Transit Gateway:** Verify attachments, route-table association/propagation, routing, Direct Connect and Site-to-Site VPN behaviour, alternate-path conditions, CIDR/route priority and ECMP claims. Verify the report's statement that the configured VPN path becomes preferred when the Direct Connect prefix is no longer advertised. Explain dependencies on VPC subnet route tables and on-premises routing. Do not claim automatic failover without the required configuration.

**Disaster recovery:** Verify backup and restore, pilot light, warm standby, and multi-site/active-active. Avoid universal RTO/RPO, pricing, replication, failover, or promotion-time guarantees.

**Event patterns:** Re-fetch official documentation for EventBridge, SQS, SNS, and Lambda. Verify routing, buffering, fan-out, retries, DLQs, filtering, ordering, delivery semantics, and failure isolation. Do not imply identical semantics across services or let animation misrepresent runtime guarantees.

**Database tree:** Re-fetch official documentation for RDS, Aurora, DynamoDB, ElastiCache, Redshift, and OpenSearch Service. Verify recommendations for data models, transactions, consistency, global distribution, caching, analytics, and search. Keep Aurora Global Database secondary-write behaviour marked `needs-review` unless current authoritative documentation resolves it. Do not invent quotas, latency, transaction limits, or failover times.

For each source, record exact title, URL, date checked, and the claims it supports. Update `src/content/sources.ts` and the source register using existing conventions. If a source is inaccessible or ambiguous, record that and avoid definitive claims. Never claim a page was re-fetched if it was not.

## 4. Priority B — complete real-browser interaction testing

Use Playwright/Chromium against the production build if available. A rendered page alone is not a passing interaction test.

Test:
- All routes directly, through cards, after refresh, and unknown visual IDs.
- Navigation, dashboard, lesson, handbook, search, and practice links.
- Landing zone: every node via diagram and component list, all lenses, zoom, pan, reset, explanation sync, correct and incorrect understanding-check responses.
- Transit Gateway: relevant attachments and route tables, Direct Connect withdrawal, alternate path, restore, reset, segmentation and route explanations.
- Disaster recovery: every input dimension, all supported strategy outcomes, conflicts/insufficient requirements, each failure stage, reset, and absence of invented numeric guarantees.
- Event patterns: all three patterns, every flow step, Play/reset, reduced motion, failed consumer/DLQ explanation.
- Database tree: every branch, Back, Restart, progress, each shortlist/alternative, contradictory and incomplete inputs, relevant handbook/lesson links.
- Practice integration: both correct and incorrect answer paths. Confirm the visual link appears only when intended and that visual exploration does not change mastery or create a scored attempt.

Capture actual outcomes and failures.

## 5. Priority C — accessibility and responsive checks

The Phase 3 report says screen-reader checks, contrast measurement, Safari, and physical-device testing were not done. Close what is feasible and clearly state what remains.

- Run axe-core or an equivalent accessibility scan if available; avoid adding permanent dependencies without justification.
- Measure text/control contrast in light and dark themes against WCAG 2.2 AA criteria where applicable.
- Test keyboard-only operation, focus order/visibility, activation, SVG node names/roles/states, and status updates.
- Check text equivalents and ensure information is not conveyed by colour alone.
- Test reduced-motion preference and any in-app motion setting.
- Test 390×844 and a tablet viewport such as 768×1024, plus desktop.
- Test Safari or a physical device if actually available. If not, explicitly say so; emulation is not physical-device testing.

Fix serious defects found. Do not claim WCAG conformance unless the required scope has actually been evaluated.

## 6. Priority D — investigate the large questions bundle

The report records a `questions-*.js` chunk of about 1,720 kB raw / 448 kB gzip. Investigate why it is bundled together and which routes need it.

Consider safe splitting by domain or loading boundary. Do not break practice, mock exams, analytics, or search. Acceptance criteria:
- Dashboard and unrelated routes do not download the full question catalogue.
- Practice/mock exams load the correct questions.
- Search remains correct.
- No content or learner progress is lost.
- Record before/after raw and gzip sizes and route/chunk loading observations.

Make a safe improvement only if it can be tested thoroughly. Otherwise explain why and give a concrete follow-up plan. Do not refactor recklessly just to silence a warning.

## 7. Priority E — regression and Git hygiene

Run the full test suite, TypeScript check, production build, configured lint command, and `npm audit` or the existing dependency security check where appropriate. If lint is not configured, say so; do not add tooling just to make the report look complete.

Verify:
- SAP-C03 blueprint and skill IDs remain intact and prototype mappings point to valid IDs.
- Lessons, handbook, practice, flashcards, scenarios, mock exams, analytics, search, settings, and learner persistence still work.
- No dead links, runtime errors, unhandled rejections, or React warnings occur in tested flows.

Review the diff and do not discard user changes. Do not force-push or push. Do not commit unless the user explicitly asks. Report branch, status, changed files, and whether work is committed.

## 8. Fix and retest

Do not merely list defects. Fix issues that can safely be fixed, then rerun relevant checks. For every remaining issue, state user impact, why it remains, next action, and whether it is a confirmed defect or unverified risk.

## 9. Final deliverable

Create `PHASE_3_1_VERIFICATION_REPORT.md`. Do not overwrite `PHASE_3_REPORT.md`.

Include:
1. Date and app/content version.
2. Initial and final Git branch/status.
3. Changes made and files changed.
4. Verification table for each prototype.
5. AWS sources: title, URL, date checked, claims supported.
6. Browser matrix: browser, viewport, scenario, result.
7. Accessibility: contrast results, keyboard, screen-reader status, reduced-motion, limitations.
8. Bundle sizes before/after and route/chunk loading observations.
9. Test/typecheck/build/security commands and actual outcomes.
10. Regression checks and learner-data preservation.
11. Remaining risks and recommended next steps.

Distinguish unit tests, happy-dom tests, real-browser checks, manual accessibility checks, and checks not performed. Do not inflate pass counts or claim tests that were not run. Include concise evidence such as command summaries, test names, browser observations, and source links.

## Completion standard

Phase 3.1 is complete when AWS claims are verified or explicitly unresolved; key interactions including both practice-answer paths are browser-tested; serious accessibility/responsive defects in scope are fixed; learner data and existing features remain intact; the question bundle is improved safely or has a justified follow-up plan; available automated checks pass; and the report accurately records evidence and limitations.

## Start now

Inspect the repository and current Git status, read the Phase 3 report and original prompt, then perform the verification and refinement in priority order. Do not rebuild the app or add new prototypes. Focus on accuracy, accessibility, regression safety, performance, and evidence.
