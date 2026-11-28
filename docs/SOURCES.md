# Sources

Checked on 28 November 2026. Content version `2026-11-28.2`. The in-app register is `src/content/sources.ts`, and the Sources page links the same documents.

## Authoritative pages

These are the source of truth for exam facts. Blogs are not.

- [SAP-C03 exam guide](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03.html) — purpose, question types, 65 scored questions, 10 unscored questions, scaled score 100–1,000, passing score 750, compensatory scoring, unanswered items incorrect, no penalty for guessing
- [Domain 1](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03-domain1.html) through [Domain 5](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03-domain5.html) — official task and skill statements, copied into `src/content/blueprint.ts`
- [In-scope services](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/sap-03-in-scope-services.html) — non-exhaustive service list
- [SAP-C02 and SAP-C03 comparison](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/sap-03-comparison.html) — five domains replace four; SAP-C02 in use until 16 November 2026; SAP-C03 from 17 November 2026
- [Certification page](https://aws.amazon.com/certification/certified-solutions-architect-professional/) — 180 minutes, 75 questions, 300 USD list price, Pearson VUE, languages, three-year validity

The exam guide states a passing scaled score of 750. Some secondary articles have said 720. This app follows the exam guide and records the conflict here.

Duration, price, languages, and delivery come from the certification page. The exam-guide body used for this check did not restate the price or the 180 minutes.

## Domain weights

| Domain | Weight |
| --- | --- |
| 1. Architecture Design and Implementation Built for the Cloud | 25% |
| 2. Security, Compliance, and Governance | 25% |
| 3. Cost-Optimized Architecture Design | 15% |
| 4. Resilience, Migration, and Business Continuity | 15% |
| 5. Operational Excellence and Automation | 20% |

Skill counts in the blueprint: 34, 24, 19, 17, and 21 (115).

A 75-question mock uses 19 / 19 / 11 / 11 / 15 after rounding 25/25/15/15/20 of 75. The two 0.75 remainders go to the two 25% domains. A 20-question blueprint mix is exactly 5 / 5 / 3 / 3 / 4.

## What was copied, and what was written here

Skill and task statements are copied from the domain pages. Everything else is original teaching: lesson explanations, practice questions, flashcards, scenarios, comparisons, and patterns. Questions are tagged `original-practice`. Do not describe them as AWS exam questions.

Service behaviour is summarized from AWS documentation linked on each handbook entry, checked 28 November 2026. The in-scope page is the default citation when a service has no separate user-guide link in the entry. Patterns cite the exam guide as the reason the topic is in scope. A pattern sentence is not an official objective quotation.

## Scope labels

- In scope — named on the in-scope services page
- Named in a task — the task text names the feature, and the in-scope page does not give it a separate line. Examples include IAM Identity Center, AWS Artifact, Application Recovery Controller, AWS Private CA, Amazon DAX, EKS Anywhere, and ECS Anywhere
- Out of scope — not a SAP-C03 target. Examples kept only so a distractor is recognizable: Lightsail, Braket, GameLift
- Removed since SAP-C02 — not taught as a current target. Examples include IoT and the WorkSpaces / AppStream family called out by the comparison page

AWS Data Transfer Terminal is a physical, reservation-based place where you bring storage and transfer over a high-speed connection. It is not AWS DataSync, and it is not a device you ship and leave. The user guide noted Enterprise Support eligibility. This app does not state a price or a throughput number. Verify eligibility, facility specs, and pricing.

## Needs review

These topics are marked `needs-review` in the content. The architectural role is described. Quotas, APIs, prices, and current eligibility are not invented.

- Durable Lambda execution
- Amazon Bedrock AgentCore, AgentCore Identity, Guardrails, Knowledge Bases, and Evaluations
- KMS post-quantum signing and key-establishment algorithms (ML-DSA, ML-KEM)
- Resource control policy service coverage
- Database Savings Plans eligibility
- AWS Transform compared with the rehost path (Transform MGN / Application Migration Service)
- CodeCommit access for new customers, while the service remains on the in-scope list
- Application Recovery Controller quotas and Region coverage
- Data Transfer Terminal eligibility and pricing

Lambda retry behaviour is described without a fixed retry count.

## Well-Architected

The [Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) is a supplemental source for trade-off language. It is not an exam-objective source.
