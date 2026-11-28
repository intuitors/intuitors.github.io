# Sources

Checked on 28 November 2026. Content version `2026-11-28.6`. The in-app register is `src/content/sources.ts`, and the Sources page links the same documents. The Phase 3 studio snapshot is [PHASE_3_REPORT.md](PHASE_3_REPORT.md). The re-fetch for Phase 3.1 is [../PHASE_3_1_VERIFICATION_REPORT.md](../PHASE_3_1_VERIFICATION_REPORT.md).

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

AWS Data Transfer Terminal is a physical, reservation-based place where you bring your own devices and upload. It is not AWS DataSync, and it is not a device you ship and leave. The what-is page checked on 28 November 2026 says access is available only to Enterprise Support customers at this time. This app does not state a price, a location, or a throughput number.

## Needs review

These topics are still marked `needs-review`. On 28 November 2026 the pages below were read and the lesson or handbook text was updated. Quotas, prices, and a complete RCP service list were not copied. The status was not cleared, because the surfaces still move or a conflicting page remains.

- Durable Lambda. Developer guide pages for durable functions, configuration, invoking, and the SDK. Executions up to one year, enabled only when the function is created, synchronous invoke up to 30 minutes, retention 1–90 days with default 14. No retry count.
- Bedrock AgentCore. The what-is page lists Harness, Runtime, Memory, Gateway, Identity, Code Interpreter, Browser, Observability, Payments, Evaluations, Optimization, Policy, and Registry. Policy does not replace human approval. The list can move.
- AgentCore Identity. Workload identity, inbound auth, a credential vault, and on-behalf-of token exchange. Distinct from the execution role and from IAM Identity Center.
- KMS ML-DSA and ML-KEM. The post-quantum key page documents the FIPS 204 and FIPS 203 key specs in FIPS 140-3 Level 3 HSMs. Hybrid post-quantum TLS is a separate client setting. Message types and service integrations were not frozen.
- Resource control policies. They do not grant permissions. The policy table says an RCP does not affect the management account. The service list includes S3, DynamoDB, KMS, SQS, and SNS and is longer than that sample.
- Database Savings Plans. The plan-types page names Aurora, RDS, DynamoDB, ElastiCache, DocumentDB, Timestream, Neptune, Keyspaces, DMS, and OpenSearch, and says up to 35%. The lesson says not to quote that as a bill. An existing RDS Reserved Instance interaction was not confirmed.
- AWS Transform and Transform MGN. The Application Migration Service FAQ describes the rename and the same replication engine. The supported operating-system list was not re-copied.
- CodeCommit. The English user-guide history says new-customer access returned on 25 November 2025 after the 25 July 2024 closure. The welcome page had no new-customer banner. Other AWS pages still describe the closure.
- Bedrock Evaluations. Programmatic jobs can use a custom or built-in dataset. Human-worker jobs need a custom dataset and a work team. This is not AgentCore Evaluations.
- Application Recovery Controller. The what-is page lists zonal shift, zonal autoshift, routing control, Region switch, and readiness check. The readiness-check chapter says that feature is no longer open to new customers. Quotas were not copied.
- Data Transfer Terminal. Enterprise Support customers at this time. No price or location was on the what-is page.
- Verified Permissions. The what-is page says Cedar, not IAM. The Cedar version was not copied.
- Outposts. The what-is page describes managed capacity operated as part of a Region, subnets in the same VPC, and no connection from an Outpost to another Outpost or Local Zone in that VPC. Failure-mode pages were not re-read. The Region availability tables were not copied.
- EKS Anywhere. The EKS deployment-options page and the product FAQ describe a customer-managed cluster on customer infrastructure. Those pages do not list the same providers. No price was copied.

Lambda retry behaviour is described without a fixed retry count. The five domain pages of the exam guide were not re-diffed line by line in this pass.

## Visual studio

These pages were re-opened on 28 November 2026 for Phase 3.1. The same entries are in `src/content/sources.ts`. The Phase 3 report still describes the earlier truncated fetch. It was not overwritten.

- [What is AWS Control Tower?](https://docs.aws.amazon.com/controltower/latest/userguide/what-is-control-tower.html) — orchestration, landing zone, controls, and Account Factory. The page does not freeze one account-name list.
- [Service control policies](https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html) — an SCP does not grant access, does not affect the management account, and does not affect service-linked roles. No RCP service list is copied.
- [How transit gateways work](https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html) — attachments, route tables, same-CIDR preference including Direct Connect over VPN, the backup-route sentence, ECMP limits, appliance mode, and network-function attachments. No price and no MED number were copied. The diagram states the Direct Connect versus VPN subset, not the whole evaluation order.
- [Disaster recovery options in the cloud](https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html) — re-read through the end of the page. Four strategies. Hot standby is active/passive at full capacity, not a fifth pattern. No universal RTO, RPO, price, or Aurora promotion time is copied.
- [What is Amazon EventBridge?](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html) — classic rules and targets, plus a newer custom event bus, pipes, and a scheduler. No retention period or retry count is copied.
- [What is Amazon SQS?](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html) and the [FIFO delivery logic](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/FIFO-queues-understanding-logic.html) page — visibility timeout, separate delete, at-least-once standard queues, and per-message-group FIFO order. No receive count is copied.
- [What is Amazon SNS?](https://docs.aws.amazon.com/sns/latest/dg/welcome.html) — fan-out copies a message to each subscription. FIFO topics were confirmed. The topic is not the competing-consumer backlog.
- [What is AWS Lambda?](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) and [asynchronous invocation](https://docs.aws.amazon.com/lambda/latest/dg/invocation-async.html) — the picture uses an event function. No retry count is copied.
- [Aurora overview](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/CHAP_AuroraOverview.html) and [Aurora Global Database](https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html) — one primary writer. Secondary clusters are read-only. Write forwarding sends writes to the primary. No promotion time or storage quota is copied.
- [What is Amazon RDS?](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html) — Multi-AZ is an Availability Zone design. A cross-Region read replica is separate.
- [What is Amazon DynamoDB?](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html) — transactions, multi-active global tables, and DAX as the DynamoDB cache. No latency number or transaction quota is copied.
- [What is Amazon ElastiCache?](https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html) — the older `/elasticache/latest/dg/WhatIs.html` URL did not resolve. Valkey, Memcached, and Redis OSS. Valkey durability can persist cache data. The tree still does not treat the cache as the system of record.
- [Introduction to Amazon Redshift](https://docs.aws.amazon.com/redshift/latest/dg/welcome.html) — warehouse, not the OLTP primary.
- [What is Amazon OpenSearch Service?](https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html) — search, not the system of record. Node and storage figures on the page are not copied.

## Well-Architected

The [Well-Architected Framework](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) is a supplemental source for trade-off language. It is not an exam-objective source.
