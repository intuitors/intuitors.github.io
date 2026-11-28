# Phase 3 Prompt — AWS SAP-C03 Visual Learning Studio

You are continuing work on the existing AWS Certified Solutions Architect – Professional (SAP-C03) interactive learning platform.

This is **Phase 3: Visual Learning Studio**. Evolve the existing study app from a predominantly text-based resource into an interactive architecture-learning environment.

Do not start over. Do not create a separate application. Extend the existing React, TypeScript, and Vite project while preserving its working features, learner data, routes, and visual identity.

## 1. Read the project context first

Inspect the actual repository and Git status. Read the following project files where present:

- `MASTER_EXECUTION_PROMPT.md`
- `Grok_Agent_Build_Brief_AWS_SAP-C03.md`
- `SECOND_STAGE_PROMPT_AWS_SAP-C03.md`
- `FULL_REPORT.md`
- `AUDIT_REPORT.md`
- `IMPLEMENTATION_REPORT.md`
- `DATA_MODEL.md`
- `SOURCES.md`

Some reports may be historical. Treat `Grok_Agent_Build_Brief_AWS_SAP-C03.md` as the canonical product specification and `FULL_REPORT.md` as the latest reported implementation snapshot, not proof that the current working tree is identical.

Do not overwrite prompt files or the canonical Build Brief. Work in the existing project root. Do not create a nested project directory.

## 2. Product vision

Create a **Visual Learning Studio** that teaches AWS architecture through diagrams, visual comparisons, decision trees, and interactive simulations.

Use this learning sequence:

1. **See it:** show a clear architecture or concept before a long explanation.
2. **Explore it:** let the learner select components, connections, stages, or decisions.
3. **Understand it:** explain how the architecture works and why it is designed that way.
4. **Evaluate it:** reveal trade-offs, constraints, failure modes, and alternatives.
5. **Apply it:** ask an SAP-C03-level scenario question and explain the answer.

This must be a learning tool, not a gallery of decorative pictures or static screenshots.

## 3. Build five high-quality prototypes first

Do not attempt dozens of visualizations in one pass. Build and polish these five prototypes.

### Prototype 1 — Multi-account AWS landing zone

Create a navigable architecture diagram illustrating:

- AWS Organizations and organizational units.
- Management account and member accounts.
- AWS Control Tower and landing-zone governance.
- Account provisioning concepts.
- Centralized identity and access.
- Centralized logging and security/audit accounts.
- Shared networking and connectivity.
- Service control policies and relevant governance boundaries.

Learners must be able to select components to open concise explanations, highlight account/identity/logging/security/network relationships, inspect trust boundaries and important flows, and access a legend and exam-focus section.

Label it as an illustrative reference architecture. Do not imply every organization uses one mandatory account layout.

### Prototype 2 — Transit Gateway and hybrid connectivity

Create an interactive network diagram covering:

- VPC attachments.
- Transit Gateway route tables and segmentation.
- On-premises connectivity.
- AWS Direct Connect.
- Site-to-Site VPN as a connectivity or backup option.
- Routing and inspection/security boundaries.

Let learners select connectivity paths, highlight traffic flow, simulate a primary-path failure where the design supports an alternate path, and inspect routing/segmentation concepts.

Explain what Transit Gateway does and does not do. Actual failover depends on routing, configuration, and design; do not promise automatic failover without the required configuration.

### Prototype 3 — Multi-Region disaster recovery

Visually compare:

- Backup and restore.
- Pilot light.
- Warm standby.
- Multi-site / active-active.

Show the architectural footprint of each. Let learners compare indicative RTO/RPO characteristics without inventing universal numeric guarantees. Provide controls for recovery time, recovery point, cost sensitivity, and operational complexity. Show how the recommendation changes as requirements change.

Include a failure simulation illustrating detection, data replication/recovery, traffic redirection, and recovery validation. Explain that actual RTO/RPO depend on workload, replication, automation, testing, and service configuration.

Do not invent service limits, prices, or guaranteed recovery times.

### Prototype 4 — EventBridge, SQS, SNS and Lambda

Create an interactive event-driven architecture with selectable components and understandable animated event/message flow.

Teach the distinct roles of:

- Amazon EventBridge.
- Amazon SQS.
- Amazon SNS.
- AWS Lambda.

Let learners switch between at least three meaningful patterns, such as event routing, queue-based decoupling, and pub/sub fan-out. Show where retries, dead-letter queues, filtering, and failure isolation fit when appropriate.

Explain the difference between an event bus, a queue, a notification/fan-out service, and compute. Include exam-relevant service-selection traps. Do not simulate semantics that the real services do not provide.

Animations must be controllable and respect reduced-motion preferences.

### Prototype 5 — Database selection decision tree

Build a real interactive decision tree, not a static flowchart.

Ask about requirements such as:

- Relational or non-relational data model.
- Transaction and consistency requirements.
- Read/write patterns and scale.
- Latency requirements.
- Global distribution.
- Analytical versus operational workload.
- Caching needs.
- Data volume and access patterns.

Lead to a defensible shortlist of relevant AWS database services, potentially including Amazon RDS, Aurora, DynamoDB, ElastiCache, Redshift, OpenSearch Service, and other in-scope services where justified.

Provide one question at a time, visible progress, back/restart controls, and explanations of why each question matters. Show the recommendation, assumptions, plausible alternatives, and what requirement could make an alternative preferable. Link to existing handbook entries, lessons, and relevant SAP-C03 skills.

Do not present the tree as a substitute for workload analysis. If requirements are insufficient or contradictory, say so.

## 4. Visual design and user experience

The Studio must feel like a polished, professional technical learning product.

Use:
- Clear hierarchy and generous spacing.
- Consistent AWS service iconography where available and permitted.
- Consistent shapes, labels, and colour semantics for accounts, services, networks, trust boundaries, data stores, and traffic.
- Directional arrows with meaningful labels.
- A legend on complex diagrams.
- Expandable detail panels rather than putting every explanation on the diagram.
- Tooltips that do not hide essential information.
- Reset-view/reset-simulation actions.
- Concise text explanations alongside visuals.
- Responsive layouts for desktop, tablet, and phone.
- Compatibility with existing light and dark themes.
- Keyboard accessibility and visible focus states.
- Reduced-motion support.

Avoid dense diagrams with tiny text, decorative animation without teaching value, visual clutter, hover-only interactions, and essential information conveyed by colour alone.

On small screens, use a readable stacked layout, a pannable/zoomable diagram with accessible controls, or a simplified view. Do not shrink desktop diagrams until labels become unreadable.

## 5. Technical implementation

Use the existing React, TypeScript, and Vite stack.

Inspect dependencies before adding anything. Prefer the smallest maintainable implementation.

- Use SVG for diagrams needing precise layout, labels, arrows, and selectable components.
- Use React state for selections, toggles, decision-tree progress, simulation states, and detail panels.
- Use CSS for transitions and simple flow animations.
- Keep architecture content separate from rendering components, using typed data models where practical.
- Build reusable nodes, connectors, legends, detail panels, decision steps, and simulation controls.
- Lazy-load the Visual Learning Studio and substantial visualization modules.
- Avoid loading the full question/scenario/card catalogue on the dashboard or unrelated routes.
- Avoid unnecessary dependencies. If proposing a diagram library, explain why it is preferable to SVG before adding it.

Every control must work. Do not create inert buttons or fake selectors. Do not use a static generated image as a substitute for an interactive diagram. Generated imagery may be optional supporting artwork only.

## 6. Integrate with the existing platform

- Add a discoverable Visual Learning Studio navigation entry.
- Give each prototype an entry card explaining what the learner can do.
- Link relevant existing lessons to matching visual resources.
- Link relevant handbook entries to diagrams and the decision tree.
- Make visual resources discoverable through existing search.
- Map every visual resource to applicable SAP-C03 domain/task/skill IDs.
- Where a learner gets a related question wrong, provide an “Explore the architecture” link when a matching visual resource exists.
- Preserve progress, notes, bookmarks, flashcards, questions, mock exams, and settings.
- Do not change the learner storage key or schema unless essential. If migration is unavoidable, explicitly design and test it, preserve existing data, and document it.

The prototypes must connect to existing content, not remain isolated demos.

## 7. Accuracy and source discipline

Use official AWS documentation as the source of truth.

For every visual resource:

- Include relevant SAP-C03 domain/task/skill mappings.
- Include source links for material AWS-specific claims.
- Include a last-verified date.
- Label illustrative architectures as examples, not mandatory AWS reference architectures.
- Distinguish official AWS facts from original teaching explanations and scenario assumptions.
- Do not invent quotas, prices, throughput figures, retry counts, API behaviour, regional availability, or guaranteed RTO/RPO.
- Preserve `needs-review` labels when current official evidence is insufficient.
- Do not silently reintroduce SAP-C02-only content as a current SAP-C03 target.

Follow the existing source-register conventions.

## 8. Accessibility and learning quality

Every diagram needs a useful text equivalent or structured explanation. Nodes and controls must be keyboard operable, focus visible, labels readable in both themes, and state changes understandable to assistive technology. Animations must respect reduced-motion settings. Touch users must be able to access all interactions.

For each prototype, include at least one original scenario-based “Check your understanding” activity with an explanation. Do not represent questions as real, leaked, recalled, or guaranteed AWS exam questions.

## 9. Testing and acceptance criteria

For each prototype, verify:

- Route opens and renders.
- Major nodes/components can be selected.
- Explanatory content changes correctly.
- Toggles and simulation controls change the intended state.
- Reset restores the initial state.
- Decision-tree back/restart works.
- Links to lessons and handbook entries work.
- Keyboard interaction works.
- Mobile layout remains readable and usable.
- Light and dark themes work.
- Reduced-motion preference is respected.
- No runtime or console errors occur in tested flows.

Also verify that existing critical routes work, learner data survives, search finds visual resources, mappings use valid skill IDs, and the production build succeeds. Run automated tests, type checks, and configured lint checks.

Use real-browser testing when available. Clearly distinguish real-browser results from happy-dom and unit-test results. Do not claim full accessibility compliance from automated checks alone.

## 10. Implementation sequence

**Step A — Inspect and plan**
- Inspect repository, Git status, current routes, design system, and architecture.
- Identify integration points.
- Write a concise implementation plan and typed content model.

**Step B — Build reusable visual primitives**
- Create reusable diagram nodes, connectors, legends, detail panels, and interaction patterns.
- Establish responsive behaviour and theme compatibility.
- Test primitives before building all prototypes.

**Step C — Build the five prototypes**
Implement the five prototypes in the order listed in Section 3. Each must be functional and polished before moving on.

**Step D — Integrate**
Connect visual resources to navigation, search, lessons, handbook entries, and relevant question feedback.

**Step E — Verify**
Run tests, build, and real-browser checks where available. Fix defects rather than merely listing them.

**Step F — Document**
Update implementation report, content inventory, source register, and audit report. Do not overwrite the canonical Build Brief or earlier prompt files.

## 11. Scope control

This phase succeeds when the five prototypes are high quality, genuinely interactive, accurate, integrated, and accessible to the extent verified.

Do not dilute the work by creating many shallow diagrams. Do not implement an AI tutor, backend, user accounts, cloud sync, or unrelated features in this phase unless essential to an existing requirement.

If something cannot be completed, explain the limitation and record it. Never fake functionality.

## 12. Final report

When finished, provide:

1. Summary of the Visual Learning Studio.
2. Routes and visual resources implemented.
3. Interactions available in each prototype.
4. SAP-C03 domain/task/skill mappings.
5. AWS sources used and verification dates.
6. Integration with lessons, handbook entries, search, and question review.
7. Test commands and actual results.
8. Real-browser checks, including viewport sizes.
9. Accessibility checks performed and not performed.
10. Performance impact and bundle-splitting results.
11. Confirmation that existing learner data and core features were preserved.
12. Remaining gaps and recommended next steps.

Be candid and evidence-based. A diagram rendering is not proof that its interactions, content, accessibility, or mobile layout work.

## Start Phase 3 now

Inspect the current project, then implement the Visual Learning Studio in the existing application. Build the five prototypes to a high standard, integrate them with the existing SAP-C03 learning content, and test the result. Do not rebuild the app from scratch.
