# Phase 3 — Visual learning studio

Checked on 28 November 2026. Content version `2026-11-28.5`.

This report is the Phase 3 record requested by `PHASE_3_PROMPT_AWS_SAP-C03_VISUAL_LEARNING_STUDIO.md`. The earlier audit still stands for the pre-studio app and is in [AUDIT_REPORT.md](AUDIT_REPORT.md). How to run the app is in [IMPLEMENTATION_REPORT.md](IMPLEMENTATION_REPORT.md).

Two kinds of checks are named below.

- **Chromium** means Playwright 1.65.1, installed only under `/tmp/sap-pw` and not added to this project, driving headless Chromium against the production build at `http://127.0.0.1:4173`. It was not Safari, and it was not a phone.
- **Automated** means Vitest 4.1.12. Prototype pages in `src/visual/studio.ui.test.tsx` use happy-dom. happy-dom is not a browser. Logic tests in `src/visual/studio.test.ts` use the Node environment.

## 1. Summary

The visual learning studio is five interactive prototypes inside the existing app. They are React components with SVG diagrams and local component state. There is no diagram library and no new backend.

Each prototype can be selected, explained, reset, and checked. The check stays in component state. It does not write an attempt and it does not change mastery. The check text says it is not an AWS exam question.

Official AWS architecture icons were not embedded. Their redistribution terms were not reviewed. Shape, label, and a letter in the legend carry the meaning.

Landing zone, Transit Gateway, disaster recovery, and the event flows are labelled illustrative. The database tree is a teaching shortlist. It says when the answers conflict or are not enough, and it is not a substitute for workload analysis.

## 2. Routes

| Path | Resource |
| --- | --- |
| `/studio` | Index of the five prototypes |
| `/studio/landing-zone` | Multi-account landing zone |
| `/studio/transit-gateway` | Transit Gateway and hybrid connectivity |
| `/studio/disaster-recovery` | Multi-Region disaster recovery |
| `/studio/event-patterns` | Event-driven patterns |
| `/studio/database-tree` | Database decision tree |

An unknown id under `/studio/:visualId` shows “Visual not found”. The shell adds **Visual studio** under Learn. The dashboard has an entry card that links to `/studio` and does not import a diagram.

## 3. Interactions

**Landing zone.** Select a component from the diagram or from the component list. Keyboard: the diagram nodes are buttons, and Enter on the log-account node was used in Chromium. Lenses are All, Identity, Logging, Network, and Policy. Zoom stops at 100% so labels are not shrunk, and zoom in goes to 120% in 20% steps. Pan is scrolling the diagram. Reset returns the Control Tower selection, the All lens, and 100% zoom. The understanding check accepts only the statement that an SCP is a maximum.

**Transit Gateway.** Select attachments and route tables. Withdraw the Direct Connect advertisement and the status names the designed Site-to-Site VPN as the preferred path for that prefix. Restore brings Direct Connect back. Reset does the same. The dev route table has no route to prod. The page says a VPC subnet route table still needs a route to the gateway, that ECMP is not across Direct Connect and VPN, and that this is not automatic failover. No price is shown.

**Disaster recovery.** Radios for recovery time, recovery point, cost sensitivity, and operational complexity. Conflicting answers, including seconds together with minimum cost, produce “No single pattern fits” instead of a forced strategy. The footprint can still be viewed and is comparison-only while the conflict stands. Step the failure moves through steady, detection, data, redirection, and validation. Reset returns backup and restore. No numeric RTO, RPO, or price is stated. Hot standby is mentioned in the text equivalent and is not drawn as a fifth strategy.

**Event patterns.** Three patterns: event routing, queue decoupling, and pub/sub fan-out. Step moves the caption. Play animates the active edge only when motion is allowed. “Show a failed consumer” resets the step and describes a dead-letter path without inventing a retry count or a receive count. Under reduced motion, Play stays disabled. Chromium also stepped the fan-out failure and saw that an invoice failure does not block shipping or the queue.

**Database tree.** One question at a time, with progress, Back, and Restart. Analytical work shortlists Redshift. Search shortlists OpenSearch. Cache-only shortlists ElastiCache and says it is not the system of record. Operational work continues through model, transaction, scale, latency, Region, and cache. A mixed model stops as insufficient. Relational writes in more than one Region are a conflict. The understanding check starts a multi-row commit at Aurora or RDS.

## 4. Skill mappings

Every id below is in `src/content/blueprint.ts`. The studio page links the skill and prints the official statement.

| Prototype | Domain and task | Skill ids |
| --- | --- | --- |
| Landing zone | Domain 2, tasks 2.3 and 2.1 | 2.3.1, 2.3.2, 2.3.3, 2.3.4, 2.1.1, 2.1.3 |
| Transit Gateway | Domain 1 tasks 1.3 and 1.4, Domain 2 task 2.3, Domain 3 task 3.2 | 1.3.1, 2.3.3, 3.2.4, 1.4.3 |
| Disaster recovery | Domain 4, task 4.2 | 4.2.1, 4.2.2, 4.2.3, 4.2.4, 4.2.5 |
| Event patterns | Domain 1 task 1.1, Domain 5 task 5.4 | 1.1.1, 5.4.1 |
| Database tree | Domain 1 tasks 1.5 and 1.1 | 1.5.3, 1.5.4, 1.5.6, 1.5.2, 1.1.2 |

Service links on each page use handbook ids that already exist: Control Tower, Organizations, Identity Center, CloudTrail, RAM, Transit Gateway, GuardDuty, Config, Security Hub, Direct Connect, Site-to-Site VPN, VPC, Backup, Elastic Disaster Recovery, Route 53, Application Recovery Controller, Global Accelerator, Resilience Hub, Aurora, EventBridge, SQS, SNS, Lambda, RDS, DynamoDB, ElastiCache, DAX, Redshift, and OpenSearch.

## 5. AWS sources and dates

Verification date on every prototype source is 2026-11-28.

Fetched for this phase and recorded in `src/content/sources.ts`:

- [What is AWS Control Tower?](https://docs.aws.amazon.com/controltower/latest/userguide/what-is-control-tower.html) — orchestration of Organizations, Service Catalog, and IAM Identity Center. The page does not name one mandatory log-archive or audit account, so those names on the diagram are examples.
- [How transit gateways work](https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html) — attachments, one route table association, propagation, same-CIDR route priority, and a VPN path appearing when the Direct Connect prefix is no longer advertised. That fetch was truncated. The prototype uses the behaviours named in the source note. It does not invent a MED value or a data-processing price.
- [Disaster recovery options in the cloud](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html) — four strategies and the distinction between pilot light, warm standby, and multi-site. That fetch was truncated. No universal RTO, RPO, or Aurora promotion time was copied.

Cited from the existing handbook and not re-fetched in this phase: Organizations introduction, EventBridge, SQS, SNS, Lambda, Aurora, RDS, DynamoDB, ElastiCache (`WhatIs.html`), Redshift, and OpenSearch. Aurora Global Database secondary writes stay a verify item. No DynamoDB transaction-size quota is stated.

## 6. Integration

- Learn navigation and the dashboard card open `/studio`.
- A lesson whose skill is on a prototype shows “Explore the architecture” after the prerequisites. Chromium opened lesson 2.3.1 from the landing-zone mapping and saw that callout.
- A service page lists matching prototypes. Chromium opened AWS Control Tower from the landing-zone handbook list and followed the studio link back.
- Search documents include kind `visual`. Chromium searched “landing zone” and found `/studio/landing-zone`. The pattern page with a similar title is also a hit.
- A revealed wrong answer links a matching prototype. Chromium opened practice question `q-d1-001`, chose the option about a single worker, and saw “Event-driven patterns”. The correct-answer path, which must not show that link, was not exercised in Chromium. The condition in code is the incorrect grade.

Understanding checks do not call the learner reducer.

## 7. Test commands and results

There is no lint script in `package.json`. Lint was not run.

`npm test` on 28 November 2026, Vitest 4.1.12:

- 5 files, 48 tests, all passed
- `src/lib/core.test.ts` 17, `src/content/content.test.ts` 3, `src/visual/studio.test.ts` 14, `src/visual/studio.ui.test.tsx` 5, `src/pages/app.test.tsx` 9
- Duration about 3.0 seconds

`npm run build` (`tsc --noEmit` then Vite 6.4.6) exited 0 in 778 ms. Vite still warns that the questions chunk is over 500 kB.

The 14 Node tests check catalogue ids, skill ids, service ids, recovery advice, disaster-recovery pictures, the database shortlist, back navigation, and connector geometry. The 5 happy-dom tests drive landing reset, Transit Gateway withdraw, the disaster-recovery conflict, reduced-motion stepping, and database back/restart. The app file adds the studio route, the lesson and handbook links, the wrong-answer link, and search. Those app tests use happy-dom.

## 8. Real-browser checks

Headless Chromium against `npm run preview -- --host 127.0.0.1 --port 4173 --strictPort`. The server was stopped afterward. Port 4173 was free after the run. The script reported pass, with no console errors and no page errors.

Desktop 1280×800, light scheme:

- Dashboard footer `2026-11-28.5` and the studio card
- Studio index lists five Open links
- Landing zone: keyboard selection of the log account, Logging lens, zoom floor at 100%, zoom in to 120%, reset, understanding check, lesson 2.3.1, Control Tower handbook link
- Transit Gateway withdraw and reset
- Disaster recovery conflict after Seconds, detection step, reset
- Database tree back, cache shortlist, restart
- Wrong-answer link on `q-d1-001`
- Search hit for the studio landing zone
- Handbook heading still renders
- `localStorage` key `sap-c03-learner-v1` contained `"version":1` and did not contain `"version":2`

Dark scheme, 1280×800: `data-theme` was `dark`. Computed body background was `rgb(18, 22, 20)`, and it differed from the light-scheme background.

Reduced motion, 1280×800, event patterns: the reduced-motion sentence was visible, Play was disabled, queue Step showed the SQS backlog sentence, and the fan-out failure said shipping and the queue are not blocked.

Phone-sized viewport 390×844, not a physical device:

- Landing heading font size 33px, right edge 373.5, inside the viewport
- Document scroll width did not exceed the viewport
- Menu button visible, `aria-expanded` true after the click
- Component-list button “Account: Log account” changed the explanation
- Disaster-recovery Hours radio still reached a recommendation heading

## 9. Accessibility

Done:

- Diagram nodes and component-list buttons are keyboard buttons. Chromium focused the log-account node and activated it with Enter.
- State text is in the page, not only in a hover tooltip. The detail panel and the step status are in the document.
- Legend entries use a letter and words. Colour is not the only distinction in the markup.
- Each prototype has a Text equivalent section.
- Reduced motion disables Play. Global CSS also suppresses animation when `data-motion` is `reduce`. Chromium used `prefers-reduced-motion`. The settings checkbox was not toggled in this browser pass. happy-dom sets `data-motion` directly.
- Light and dark themes use the existing tokens. One dark background colour was read. Contrast was not measured.
- At 390px the landing heading stayed readable and the page did not grow a horizontal scrollbar. The wide SVG scrolls inside its own box.

Not done:

- Screen reader pass
- Contrast measurement
- A claim of WCAG conformance
- Safari
- A physical touch device
- Focus-ring pixel measurement
- Every node and every lens in the browser

## 10. Performance and bundle split

Vite manual chunks are unchanged: React, React DOM, and React Router stay in `framework`. The studio is lazy from `App`, and each prototype is lazy from the studio page.

Production sizes from the Vite log, raw then gzip:

| File | Raw | Gzip |
| --- | --- | --- |
| `index-CASD2JLK.js` entry | 24.56 kB | 7.68 kB |
| `framework-DnyLTAJB.js` | 263.04 kB | 83.54 kB |
| `DashboardPage-DqR10W9k.js` | 6.27 kB | 2.36 kB |
| `blueprint-BzwDm9tC.js` | 26.39 kB | 7.82 kB |
| `catalog-B9ZYdpE0.js` (learner catalogue helpers) | 4.49 kB | 1.80 kB |
| `catalog-CAaaPINJ.js` (visual metadata) | 9.41 kB | 3.27 kB |
| `StudioPage-B-vk-t3Y.js` | 2.69 kB | 1.12 kB |
| `StudioPage-1ruafEMD.css` | 3.36 kB | 1.07 kB |
| `ui-BMJ1lQR7.js` | 9.77 kB | 3.60 kB |
| `LandingZone-CpmTjPrB.js` | 10.23 kB | 3.58 kB |
| `TransitGateway-BqcF604J.js` | 9.91 kB | 3.36 kB |
| `EventPatterns-DRtxs7Io.js` | 10.46 kB | 3.74 kB |
| `DatabaseTree-B76-AbKE.js` | 15.77 kB | 5.57 kB |
| `DisasterRecovery-Bdlx6kdf.js` | 19.90 kB | 6.78 kB |
| `questions-3k81VCia.js` | 1,720.05 kB | 448.39 kB |
| `index-B1487ZS9.css` | 8.09 kB | 2.67 kB |

Chromium’s first load of `/` requested the entry, framework, dashboard, blueprint, the learner-catalogue helper, format, and readiness. It did not request the questions chunk, the scenario chunk, the card chunk, `StudioPage`, any prototype, or the visual-metadata chunk. The visual-metadata chunk is imported by lessons, the handbook, practice explanations, and search, so those routes load the catalogue text and not the SVG modules.

The questions chunk is the same size as before this phase. The hash changed. The Vite size warning remains.

## 11. Learner data

Storage key remains `sap-c03-learner-v1`. Schema version remains 1. No required field was added. Optional `elapsedSeconds` and `focusStartedAt` were already present.

Chromium read the key after opening the studio, answering one existing practice item, and searching. The stored version was 1. The happy-dom app test opens the studio from an empty store and expects version 1. Studio understanding checks do not dispatch learner actions. Existing routes covered in the same Vitest run still record a lesson check, a quiz, a scenario, and a mock.

## 12. Remaining gaps

- Official AWS architecture icons are not used.
- The Transit Gateway page and the disaster-recovery whitepaper fetch were truncated. Behaviours outside the source notes were not copied.
- EventBridge, SQS, SNS, Lambda, Aurora, RDS, DynamoDB, ElastiCache, Redshift, and OpenSearch were not re-fetched for this phase.
- Aurora Global Database secondary writes remain a verify item. No promotion time is stated.
- Screen reader, contrast, Safari, and a physical phone were not tested.
- The correct-answer path was not clicked in Chromium to prove the explore link stays hidden.
- The questions chunk is still 1,720.05 kB.
- The five domain pages were not re-diffed line by line. Outposts failure modes and a single EKS Anywhere provider list remain open from the earlier audit.
- No lint script is configured.
- Nothing was committed.
