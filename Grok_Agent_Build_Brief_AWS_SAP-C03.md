# Grok Agent Build Brief: AWS Certified Solutions Architect -- Professional (SAP-C03) Interactive Learning Platform

**Document type:** Product requirements + implementation brief +
acceptance criteria\
**Target:** Grok Agent / coding agent\
**Certification:** AWS Certified Solutions Architect -- Professional
(SAP-C03)\
**Specification baseline:** 28 November 2026\
**Primary source of truth:** Official AWS SAP-C03 exam guide\
**Mission:** Build a comprehensive, genuinely interactive, exam-focused
learning and practice application---not a static course, not a simple
quiz page, and not a generic AWS reference site.

------------------------------------------------------------------------

## 1. Instructions to the agent

Act as a senior product engineer, UX designer, AWS solutions architect,
and technical educator. Build the complete application described in this
document.

Do not stop at a mock-up or a landing page. Implement the working
experience end-to-end: navigation, learning content, quizzes,
explanations, scenario simulations, progress tracking, search, filters,
settings, and persistence.

### Non-negotiable principles

1.  **SAP-C03 only.** Use the current SAP-C03 blueprint. Do not silently
    reuse SAP-C02 content as if it were current.
2.  **Blueprint traceability.** Every lesson, question, flashcard,
    scenario, and progress metric must map to one or more official
    SAP-C03 domains, tasks, and skills.
3.  **Comprehensive coverage.** Cover every task and skill listed in the
    official guide, plus the foundational knowledge needed to reason
    through them.
4.  **Architecture-first learning.** Teach trade-offs and
    decision-making, not just service definitions.
5.  **Real interactivity.** Every control must work. No decorative
    buttons, dead navigation, fake progress, or placeholder charts.
6.  **Explain the why.** Every answer and recommendation must explain
    why it is correct, why plausible alternatives are wrong, and what
    requirement would make an alternative correct.
7.  **Original content.** Create original practice questions and
    scenarios. Do not claim questions are actual, leaked, recalled, or
    guaranteed to appear on the exam.
8.  **Source discipline.** Prefer current AWS documentation and the
    official exam guide. Include source links and a "last verified" date
    for service-specific claims. Flag uncertain or changing details.
9.  **No fabricated AWS capabilities.** Never invent service features,
    limits, integrations, pricing, regional availability, or exam
    objectives. Verify claims.
10. **Build in milestones, but deliver a usable application.** If the
    scope is too large for one pass, implement a functional vertical
    slice first, then expand domain by domain. Do not replace
    implementation with a plan.

------------------------------------------------------------------------

## 2. Product vision

Create a personal SAP-C03 command centre that helps a learner:

-   Understand every exam objective in depth.
-   Learn AWS services in the context of architectural decisions.
-   Compare similar services and patterns.
-   Practice difficult, multi-constraint professional-level questions.
-   Design architectures from business requirements.
-   Diagnose flawed architectures and select the best remediation.
-   Understand cost, security, performance, resilience, operations, and
    complexity trade-offs.
-   Identify weak areas and receive targeted revision.
-   Take realistic timed mock exams.
-   Track readiness with transparent evidence rather than an arbitrary
    "AI confidence" score.

The experience should feel like a combination of: - A structured
professional certification course. - An interactive AWS architecture
handbook. - A scenario-based architecture simulator. - A high-quality
question bank. - A personal revision and exam-readiness dashboard.

### Target learner

Assume the learner has basic AWS familiarity but needs
professional-level depth. Explain foundational concepts when necessary,
then progress to complex multi-account, multi-Region, hybrid,
cloud-native, AI-integrated, and enterprise architectures.

### Learning philosophy

Teach the learner to identify the decisive requirement hidden in a long
scenario:

-   Lowest operational overhead.
-   Least privilege.
-   Lowest latency.
-   Lowest total cost of ownership.
-   Strict RTO/RPO.
-   Data residency or sovereignty.
-   Minimal application changes.
-   Strong isolation between tenants.
-   Regional independence.
-   Event ordering or exactly-once business processing.
-   Human approval before consequential actions.
-   Centralized governance with delegated autonomy.

The app should repeatedly ask: **What is the requirement, what is the
constraint, what is the best-fit design, and why are the alternatives
inferior?**

------------------------------------------------------------------------

## 3. Official SAP-C03 exam blueprint

Use these domain weights for learning prioritization and mock-exam
distribution.

  Domain   Official name                                                  Weight of scored content
  -------- ------------------------------------------------------------ --------------------------
  1        Architecture Design and Implementation Built for the Cloud                          25%
  2        Security, Compliance, and Governance                                                25%
  3        Cost-Optimized Architecture Design                                                  15%
  4        Resilience, Migration, and Business Continuity                                      15%
  5        Operational Excellence and Automation                                               20%
           **Total**                                                                      **100%**

The official guide describes 65 scored questions plus 10 unscored
questions, for 75 questions presented in total. The exam duration is 180
minutes. The reported scaled score is 100--1,000 and the passing score
is 750. The exam uses multiple-choice and multiple-response formats.
Confirm exam logistics against the current AWS page before presenting
them as current.

### 3.1 Domain 1 --- Architecture Design and Implementation Built for the Cloud (25%)

**Task 1.1: Design architectures built for the cloud** - Event-driven
architectures: idempotency, ordering, delivery guarantees, EventBridge,
SQS standard/FIFO, SNS, Kinesis partition keys. - Stateless applications
and externalized state: DynamoDB, S3, ElastiCache. - Serverless data
processing and analytics: Kinesis Data Streams, Glue, Athena, Lambda. -
Durable multi-step workflows: Step Functions, durable Lambda
functions. - Cross-account and cross-Region event routing and event
forwarding. - Container orchestration for microservices: EKS, ECS,
Fargate. - Service mesh and service-to-service
communication/observability: VPC Lattice, ECS Service Connect. -
Container image scanning and lifecycle management: ECR. - Serverless and
container autoscaling: Lambda concurrency, Kubernetes HPA/Cluster
Autoscaler, ECS Service Auto Scaling, Application Auto Scaling. -
Ingress patterns: ALB, NLB, AWS Load Balancer Controller, API Gateway. -
Edge architectures and latency: CloudFront Functions, Lambda@Edge. -
Real-time WebSocket and pub/sub patterns. - Multi-tenant architectures:
silo, pool, tenant isolation, Cognito tenant context, row-level
security, tenant-specific encryption.

**Task 1.2: Integrate AI and ML services into architectures** -
Generative AI application integration, including multi-account
deployment patterns with Amazon Bedrock. - Tool-using agent
architectures, Amazon Bedrock AgentCore, Knowledge Bases. - ML inference
architecture and SageMaker AI endpoints. - RAG architecture: ingestion,
chunking, embeddings, vector stores, retrieval, filtering, grounding,
evaluation, and freshness.

**Task 1.3: Design hybrid cloud integration patterns** - Redundant
hybrid connectivity and failover: Direct Connect, VPN, Transit
Gateway. - Hybrid data synchronization: DataSync, Storage Gateway,
Transfer Family. - Legacy modernization and transformation: API Gateway,
Lambda, Amazon MQ. - Hybrid DNS: Route 53 Resolver endpoints, private
hosted zones, split-horizon DNS, conditional forwarding. - Hybrid
compute: EKS Anywhere, ECS Anywhere, Outposts, Local Zones.

**Task 1.4: Design network architectures** - Multi-VPC, hybrid, and
multi-account connectivity: VPC peering, PrivateLink. - VPC design,
subnet strategy, IPAM, addressing, segmentation. - Traffic inspection
and filtering: Network Firewall, WAF, Gateway Load Balancer, security
groups, NACLs, VPC Flow Logs. - IPv6 adoption and dual-stack
migration. - Global traffic routing for multi-Region applications: Route
53 policies, Global Accelerator.

**Task 1.5: Design data, storage, and database architectures** - Data
lake/lakehouse: S3, Lake Formation, Redshift Spectrum, Apache Iceberg. -
Real-time and batch analytics: EMR, Redshift, MSK, AppFlow. - Database
selection by access pattern, consistency, and scale: RDS, Aurora,
DynamoDB, Redshift. - Database HA/scaling: read replicas, Aurora Global
Database, DynamoDB global tables, RDS Multi-AZ. - Storage selection: S3,
EBS, EFS, FSx. - Caching: ElastiCache, DynamoDB Accelerator (DAX). -
Data cataloguing and cross-account data sharing: Glue Data Catalog, Lake
Formation, Clean Rooms.

### 3.2 Domain 2 --- Security, Compliance, and Governance (25%)

**Task 2.1: Design identity security architectures** - Federation: IAM
Identity Center, SAML 2.0, OIDC, SCIM. - Application authentication and
authorization: Cognito user/identity pools, OAuth 2.0, EKS Pod
Identity. - Least privilege and cross-account access: IAM
roles/policies, temporary credentials, permissions boundaries, external
IDs, session policies, ABAC. - Data perimeter and external access
validation: IAM Access Analyzer, VPC endpoint policies, Verified
Access. - Hybrid and multi-cloud workload identity: IAM Roles Anywhere.

**Task 2.2: Design encryption and key management** - Encryption at rest,
customer-managed keys, rotation, AWS KMS. - Encryption in transit, TLS
1.3, ACM, Private CA. - Dedicated HSM requirements: CloudHSM. -
Post-quantum cryptography strategy, including KMS support for ML-DSA and
ML-KEM where applicable. Verify current algorithm and service support
before teaching implementation specifics.

**Task 2.3: Design multi-account governance and compliance** -
Organizations, OUs, guardrails, landing zones, Control Tower, Account
Factory. - Centralized logging/configuration: organization CloudTrail
trails, Config aggregation, GuardDuty, Security Lake, Security Hub,
CloudWatch Logs. - Cross-account resource sharing: RAM, Transit
Gateway. - SCP and RCP policy enforcement. - Automated compliance
monitoring: Config rules, Security Hub CSPM. - Vulnerability scanning
and patching: Inspector, Systems Manager Patch Manager.

**Task 2.4: Design architectures to meet compliance requirements** -
Data protection: encryption, access controls, audit logging. -
Regulatory requirements and data sovereignty. - Audit trail management,
including AI services. - Region-specific data residency and transfer
restrictions. - Compliance evidence and reporting: AWS Artifact. -
Threat modelling and architecture risk mitigation.

**Task 2.5: Design security and responsible AI controls** - Generative
AI content filtering and compliance: Bedrock Guardrails. - Access
control for generative/agentic AI: Bedrock AgentCore Identity. - Human
oversight and approval workflows for AI actions, for example Step
Functions.

### 3.3 Domain 3 --- Cost-Optimized Architecture Design (15%)

**Task 3.1: Design architectures based on AWS pricing models** -
Purchase/capacity options: On-Demand, Reserved Instances, Savings Plans,
Spot, provisioned capacity. - Cost-aware architecture choices: Graviton,
Step Functions Standard vs Express, Lambda. - Rightsizing and scaling:
Compute Optimizer, scheduled/target tracking scaling, Fargate Spot. -
AI/ML cost optimization: service tiers, batching, caching, Bedrock,
SageMaker AI.

**Task 3.2: Optimize data transfer and network costs** - CloudFront,
origin selection, caching, Origin Shield, failover. - Private
connectivity, Regional traffic, AZ and inter-Region transfer patterns,
VPC endpoints, NAT Gateways. - Cost-aware multi-Region replication: S3
CRR, DynamoDB global tables. - Transit Gateway data processing and
PrivateLink pricing trade-offs. - AI/ML cross-Region inference routing
costs.

**Task 3.3: Design cost allocation and visibility** - Tagging for
business units, projects, and environments. - Cost Explorer and Cost and
Usage Reports. - Enforced tagging: SCPs, Config rules, tag policies. -
Chargeback/showback: cost categories, split cost allocation, Bedrock
token usage. - Budgets, thresholds, and Cost Anomaly Detection.

**Task 3.4: Optimize storage and database costs** - S3
Intelligent-Tiering, lifecycle policies, Glacier classes, EFS
lifecycle. - EBS volume selection, gp3, IOPS provisioning. - DynamoDB
capacity modes, RDS reservations, Aurora Serverless, Aurora
I/O-Optimized, Database Savings Plans where applicable. - Cost-optimized
backup and DR retention: AWS Backup, Data Lifecycle Manager. -
Cost-effective observability: filtering, aggregation, retention.

### 3.4 Domain 4 --- Resilience, Migration, and Business Continuity (15%)

**Task 4.1: Design migration strategies using AWS frameworks** -
Discovery, portfolio assessment, dependency mapping, migration waves. -
Rehosting: AWS Transform MGN (formerly AWS Application Migration
Service), AWS Transform. - Database/data migration: DMS, DataSync. -
Replatforming to managed services: RDS, Aurora, ECS, Lambda. -
Refactoring: microservices decomposition, serverless, strangler fig. -
Mainframe, application, and database modernization.

**Task 4.2: Design disaster recovery architectures** - DR patterns
chosen against RTO, RPO, and cost. - Continuous replication: Elastic
Disaster Recovery. - DR assessment and recovery procedures: Resilience
Hub, Systems Manager runbooks. - Multi-Region replication and failover:
Route 53 health checks, Global Accelerator, Application Recovery
Controller. - DR testing and validation. - Multi-cluster container
HA/DR: EKS, ECS.

**Task 4.3: Design business continuity and resiliency** - Central backup
governance and cross-account policies: AWS Backup. - Failover tests and
recovery-time measurement: Fault Injection Service, Route 53 health
checks. - Redundancy, fault tolerance, self-healing. - Ransomware and
accidental-deletion protection: S3 Object Lock, EBS snapshot lock,
Backup Vault Lock. - Chaos engineering: FIS experiment templates and
steady-state hypotheses.

### 3.5 Domain 5 --- Operational Excellence and Automation (20%)

**Task 5.1: Design infrastructure as code** - Declarative/imperative
IaC: CloudFormation, CDK. - Policy as code, proactive validation,
enforcement, drift remediation: CloudFormation Hooks, CDK Aspects,
Config rules, SCPs. - Secrets in IaC: Secrets Manager, Systems Manager
Parameter Store. - Multi-account and multi-Region deployment:
CloudFormation StackSets.

**Task 5.2: Design CI/CD and DevSecOps pipelines** - Build/deployment
orchestration: CodePipeline, CodeBuild, CodeDeploy, and current
supported source-control integrations. - Vulnerability scanning and
artifact signing: Inspector, ECR scanning. - Multi-account/Region
pipelines, role delegation, artifact promotion. - AI/ML evaluation and
output validation: Bedrock Evaluations. - Rollback-capable deployment:
blue/green, canary, rolling.

**Task 5.3: Design observability and monitoring** - Metrics, logs,
traces: CloudWatch, X-Ray, AWS Distro for OpenTelemetry. - Container
monitoring: ECS/EKS Container Insights. - Multi-account aggregation and
central archives: CloudWatch Logs subscriptions, S3. - Alerts:
CloudWatch alarms, SNS, Systems Manager. - AI/ML monitoring: model/agent
performance, inference latency, drift. - User experience monitoring:
CloudWatch Synthetics and RUM. - SLOs, SLIs, and alerts: CloudWatch
Application Signals and related capabilities.

**Task 5.4: Design operational automation and resilient systems** -
Health monitoring, capacity planning, operational response: CloudWatch,
EventBridge, Systems Manager, Service Quotas. - Safe remediation:
circuit breakers, rate limits, bulkheads, retries, exponential
backoff. - Metric-based and scheduled autoscaling, target tracking,
predictive scaling. - Automated recovery: health checks, replacement
strategies, ECS task replacement, Lambda retry behaviour. - Automated
runbooks and incident response for patching, remediation, scaling.

------------------------------------------------------------------------

## 4. Application information architecture

Build the following primary sections. Use a persistent sidebar on
desktop and a clean responsive navigation pattern on mobile.

### A. Dashboard

-   Overall readiness indicator with a clear explanation of how it is
    calculated.
-   Domain mastery bars weighted by official exam weights.
-   Lessons completed, skills covered, questions attempted, accuracy,
    and recent activity.
-   Weakest skills and recommended next actions.
-   Daily study target and streak (optional; never shame the learner).
-   Resume last lesson / quiz / scenario.
-   Upcoming mock exam recommendation.
-   "Readiness is an estimate, not a pass guarantee" notice.

### B. Learning path

-   Guided sequence from fundamentals to professional-level
    architecture.
-   Diagnostic assessment to personalize the sequence.
-   Domain-by-domain learning path.
-   Prerequisite links and "learn this first" prompts.
-   Adjustable study plan: 2, 4, 6, 8, or 12 weeks, plus custom pacing.
-   Ability to skip content after demonstrating mastery.

### C. Domain explorer

-   Five domains, official weight, tasks, and skills.
-   Expandable tree from domain → task → skill → lesson.
-   Skill status: Not started / Learning / Practicing / Needs revision /
    Mastered.
-   Filters for status, domain, service, difficulty, and time required.
-   Every skill opens a detailed learning page.

### D. Service and pattern handbook

-   Searchable AWS service library.
-   Group by category and exam domain.
-   Service overview, when to use, when not to use, limitations,
    integrations, security, cost drivers, resilience, and common exam
    traps.
-   Side-by-side comparison of similar services.
-   Architecture pattern catalogue.
-   "Choose this when..." decision guides.
-   Mark services/patterns as learned or needing revision.

### E. Practice centre

-   Quick practice.
-   Domain-specific quizzes.
-   Task/skill-specific quizzes.
-   Mixed quizzes weighted by blueprint.
-   Multiple-choice and multiple-response.
-   Timed and untimed modes.
-   Adaptive mode focused on weak skills.
-   Review incorrect, flagged, and unanswered questions.
-   Confidence rating before revealing the answer.
-   Detailed explanations after submission.

### F. Scenario lab / architecture simulator

-   Long-form business scenarios with multiple requirements and
    constraints.
-   Multi-step decision exercises.
-   Architecture component selection and trade-off evaluation.
-   Network, identity, data, security, DR, and operations design
    challenges.
-   "Find the flaw" exercises.
-   "Choose the least operational overhead / lowest cost / most
    resilient" challenges.
-   Scenario debrief with a model architecture, reasoning, alternatives,
    and trade-offs.
-   Optional diagram view. Diagram elements should be selectable and
    meaningful, not decorative.

### G. Flashcards and spaced repetition

-   Service comparison cards.
-   Concepts, limits, decision rules, and exam traps.
-   "Know / Almost / Again" grading.
-   Due cards and custom decks.
-   Cards generated from lessons and incorrect answers.
-   Search and tag filters.

### H. Mock exams

-   Full-length 75-question / 180-minute simulation by default,
    reflecting the official format.
-   65 scored-equivalent practice items plus 10 clearly labelled
    experimental/unscored-style items may be simulated, but do not imply
    knowledge of AWS's actual unscored questions. The app may instead
    present 75 practice questions and report performance across all
    questions.
-   Domain distribution should approximate 25/25/15/15/20 across the
    full set, with rounding handled transparently.
-   Multiple-response questions must require all correct choices.
-   Timer, question navigator, mark-for-review, unanswered counter,
    submit confirmation.
-   No answer explanations until submission in exam mode.
-   Results: total correct, domain breakdown, task/skill breakdown, time
    per question, confidence calibration, incorrect-question review.
-   Retake with new questions and shuffled options.
-   Do not claim the score predicts the official scaled score exactly.

### I. Progress and analytics

-   Mastery by domain/task/skill.
-   Accuracy trend over time.
-   First-attempt vs repeat-attempt performance.
-   Time spent and average response time.
-   Confidence vs correctness.
-   Weak concepts and recurring distractor patterns.
-   Revision queue.
-   Export progress to CSV/JSON if feasible.
-   Reset controls with confirmation.

### J. Search

-   Global search across lessons, services, patterns, questions,
    flashcards, and glossary.
-   Filters and useful result snippets.
-   Search aliases and common abbreviations (e.g. DMS, DR, RTO, RPO,
    ABAC, SCP, RCP).

### K. Settings and content sources

-   Study plan, theme, accessibility, sound/haptics optional, timer
    preferences.
-   Data export/import and reset.
-   Source register with URLs, last-verified date, and content status.
-   Clearly distinguish official AWS exam-guide facts from supplemental
    teaching material.

------------------------------------------------------------------------

## 5. Lesson page requirements

Every skill should have a structured lesson, not just a short
definition. Include:

1.  **Exam objective:** exact domain/task/skill mapping.
2.  **What you need to know:** plain-English explanation.
3.  **Why it matters:** architectural/business context.
4.  **How it works:** key components and flow.
5.  **When to choose it:** decision signals and requirements.
6.  **When not to choose it:** anti-patterns and constraints.
7.  **Alternatives:** comparable AWS services and patterns.
8.  **Trade-offs:** cost, performance, security, resilience, complexity,
    operations.
9.  **Reference architecture:** diagram or structured flow where useful.
10. **Realistic scenario:** business requirements and recommended
    solution.
11. **Common exam traps:** tempting but inferior choices.
12. **Knowledge check:** at least 3 questions, including one
    scenario-based question.
13. **Key takeaways:** concise revision summary.
14. **Sources:** official AWS documentation and last-verified date.

Use progressive disclosure: a learner should be able to read a concise
explanation first and expand into deeper technical detail.

### Service comparison template

For each meaningful comparison, show: - Primary purpose. - Best-fit use
case. - Scaling model. - Availability/durability characteristics. -
Consistency and delivery semantics where relevant. - Security and
isolation model. - Network connectivity model. - Operational burden. -
Pricing drivers. - Important constraints/quotas to verify. - Example
exam wording that points toward the service. - Situations where the
competing option is better.

Include comparisons where relevant, such as: - SQS vs SNS vs EventBridge
vs Kinesis vs Amazon MSK. - Step Functions Standard vs Express vs
durable Lambda. - ECS vs EKS vs Fargate. - VPC peering vs Transit
Gateway vs PrivateLink. - Direct Connect vs Site-to-Site VPN. - ALB vs
NLB vs API Gateway vs CloudFront. - Aurora vs RDS vs DynamoDB vs
Redshift. - EFS vs FSx vs EBS vs S3. - S3 storage classes and lifecycle
choices. - Multi-AZ vs read replicas vs Global Database/global tables. -
Secrets Manager vs Parameter Store. - SCP vs RCP vs IAM policy vs
permissions boundary vs session policy. - Cognito vs IAM Identity Center
vs workload identity. - KMS vs CloudHSM. - AWS Backup vs service-native
snapshots/replication. - CloudWatch vs X-Ray vs OpenTelemetry. - Savings
Plans vs Reserved Instances vs Spot vs On-Demand. - CloudFormation vs
CDK. - CodeDeploy deployment strategies. - Route 53 vs Global
Accelerator. - Bedrock Knowledge Bases vs custom RAG components; Bedrock
Guardrails vs application-level controls.

Do not force a comparison where the services solve fundamentally
different problems. Explain the boundary.

------------------------------------------------------------------------

## 6. Question bank specification

Build a structured, extensible question bank. Do not hardcode questions
directly into UI components.

### Minimum content targets for the first complete release

These are minimum targets, not maximums:

-   At least 30 original questions per domain (150 total).
-   At least 10 scenario-heavy questions per domain.
-   At least 10 multiple-response questions per domain.
-   At least 5 multi-step case studies per domain.
-   At least 20 cross-domain questions.
-   At least 100 flashcards across all domains.
-   At least 25 architecture scenarios in the scenario lab.

Expand the bank as much as possible without sacrificing technical
accuracy. Do not generate superficial duplicates to meet a count.

### Question metadata

Each question should include: - Stable unique ID. - Domain, task, and
skill mapping. - Question type: single choice or multiple response. -
Difficulty: foundational / intermediate / advanced / expert. - Scenario
length: short / medium / long. - Question stem. - Answer options. -
Correct answer(s). - Explanation for each option. - Why the correct
answer best satisfies the requirements. - Why each distractor is wrong
or less suitable. - Requirement keywords and decisive clues. - Relevant
AWS services/patterns. - Source references. - Estimated time. - Tags. -
Content verification status and last-reviewed date.

### Question quality rules

-   Use realistic enterprise scenarios with multiple constraints.
-   Avoid trivia-only questions as the dominant format.
-   Use plausible distractors based on common architecture mistakes.
-   Ask for the **best** solution under the stated requirements.
-   Include constraints that distinguish close alternatives.
-   Make multiple-response wording explicit (for example, "Select TWO").
-   Never create ambiguous questions with multiple equally correct
    answers unless the question explicitly asks for all valid choices.
-   Do not rely on obscure undocumented service limits.
-   Verify any numeric limit, pricing detail, regional availability, or
    newly launched feature against current official docs.
-   Randomize options without changing correctness mapping.
-   Store question version and explanation version.
-   Keep a "report a problem" action for questionable questions.

### Feedback after answering

Show: - Correct / Incorrect. - Correct answer(s). - Learner's
selection. - Detailed reasoning. - Requirement-to-design mapping. - Why
each distractor fails. - Related lesson links. - Related flashcards. -
"Try a similar question." - "Add to revision."

In exam simulation mode, defer this feedback until the exam is
submitted.

------------------------------------------------------------------------

## 7. Architecture scenario lab

This is a signature feature. It should train professional-level
architectural reasoning.

### Scenario structure

Each case study should include: - Company and industry context. -
Existing architecture and pain points. - Functional requirements. -
Non-functional requirements. - Security/compliance requirements. - Cost
constraints. - Operational constraints. - Migration or implementation
constraints. - Explicit exclusions. - Questions or design decisions. -
Scoring rubric. - Model answer and alternative approaches.

### Interactive exercise types

1.  Select the best AWS services for a requirement.
2.  Place components in a logical request/data flow.
3.  Choose network connectivity and segmentation.
4.  Design identity and cross-account access.
5.  Select encryption and key management.
6.  Choose a data store from access patterns.
7.  Select an event-driven delivery pattern.
8.  Choose a DR strategy from RTO/RPO and budget.
9.  Identify security or resilience flaws in an architecture.
10. Reduce cost without violating requirements.
11. Select a safe deployment and rollback strategy.
12. Design observability and operational runbooks.
13. Design a RAG or agentic AI workflow with security and human
    approval.
14. Choose a migration strategy and wave sequence.
15. Explain why a proposed architecture is not suitable.

### Scoring rubric

Evaluate: - Requirement coverage. - Technical correctness. - Security
and compliance. - Resilience and recovery. - Performance and
scalability. - Cost efficiency. - Operational simplicity. - Trade-off
reasoning.

Provide partial credit only when the rubric supports it. Explain the
score. Do not reward selecting many services without a coherent
architecture.

------------------------------------------------------------------------

## 8. Adaptive learning and readiness model

Use transparent rules rather than an opaque AI-generated score.

### Skill mastery model

Track each skill independently. A possible model: - Not started. -
Learning: lesson opened/completed but insufficient practice. -
Practicing: some correct answers, inconsistent performance. - Needs
revision: repeated errors or low confidence. - Proficient: sustained
strong performance across distinct questions. - Mastered: strong
performance across multiple sessions, including scenario questions.

Make thresholds configurable and document them. A single correct answer
must never mark a skill mastered.

### Recommended next activity

Prioritize: 1. Unseen official skills. 2. Weak skills in high-weight
domains. 3. Repeatedly missed concepts. 4. Skills with low confidence
calibration. 5. Cross-domain scenarios. 6. Periodic cumulative revision.

Use domain weight as one input, not the only input. A low-weight domain
must not be ignored.

### Readiness score

If a composite readiness estimate is shown: - Publish the formula. -
Weight domain performance according to the official blueprint. - Use a
minimum sample size per skill/domain. - Give greater confidence to
recent, unseen, scenario-based questions. - Distinguish knowledge
mastery from timed-exam performance. - Show confidence/coverage and
sample size alongside the score. - Never convert raw practice percentage
directly into an asserted AWS scaled score. - Use wording such as
"practice readiness estimate," not "you will pass."

------------------------------------------------------------------------

## 9. Technical implementation expectations

Choose a robust, maintainable stack appropriate to the agent's
environment. If the user has not specified a stack, choose a modern,
well-supported web application stack and explain the choice briefly
before implementation.

### General requirements

-   Responsive desktop, tablet, and mobile layouts.
-   Accessible keyboard navigation and semantic controls.
-   Good contrast, readable typography, visible focus states.
-   Light and dark themes.
-   Fast search and filtering.
-   Clean, consistent design system.
-   Useful empty, loading, error, and success states.
-   No broken links or inert controls.
-   No secrets or API keys in client-side code.
-   Avoid unnecessary external dependencies.
-   Include setup and run instructions.
-   Include tests for core learning and exam flows.

### Data model

Use a structured data model for at least: - Domain. - Task. - Skill. -
Lesson. - AWS service. - Architecture pattern. - Question. - Answer
option. - Explanation. - Scenario. - Flashcard. - Attempt. - Skill
mastery. - Study plan. - User preferences. - Source/reference.

Keep content separate from presentation so the question bank and lessons
can grow without rewriting UI code.

### Persistence

-   Persist progress, settings, bookmarks, attempts, and revision queue.
-   For a local-first build, use a reliable browser persistence layer
    such as IndexedDB/local storage with appropriate data versioning.
-   If a backend is available, support authenticated user data and
    server-side persistence.
-   Do not claim cross-device synchronization unless implemented.
-   Provide export/import and backup mechanisms where feasible.
-   Preserve progress across reloads and application updates.

### Offline capability

If practical, allow previously loaded lessons, flashcards, and question
sets to work offline. Clearly identify which features require
connectivity. Do not fake offline support.

### AI integration

AI features are optional enhancements, not a substitute for curated
content: - "Explain this more simply." - "Give me a harder example." -
"Compare these two services." - "Generate a similar practice
scenario." - "Quiz me on this skill." - "Explain why my answer was
wrong."

AI-generated content must be labelled as generated, checked against
authoritative sources where possible, and never silently inserted into
the verified question bank. The learner must be able to report an error.
If no model/API integration is available, implement the rest of the app
without it and clearly mark AI features as unavailable rather than
presenting fake responses.

------------------------------------------------------------------------

## 10. Visual and interaction design

Aim for a polished technical learning product, not a generic admin
dashboard.

### Design direction

-   Professional, modern, calm, focused.
-   Strong information hierarchy.
-   Restrained AWS-inspired accent colours without copying AWS branding
    in a misleading way.
-   Readable diagrams and architecture flows.
-   Dense information presented with tabs, accordions, comparison
    tables, and progressive disclosure.
-   Use colour plus text/icons for status; never colour alone.
-   Avoid excessive animation, gamification, and decorative charts.

### Interaction details

-   Sidebar navigation with current location.
-   Breadcrumbs in deep lesson pages.
-   Search available from primary navigation.
-   Domain cards open domain overview.
-   Skill rows open lessons.
-   Quiz options visibly show selected state.
-   Multiple-response questions show selection count where appropriate.
-   Submit and reset actions require sensible confirmation.
-   Mark-for-review and bookmarks persist.
-   Timer remains visible but not distracting.
-   Keyboard shortcuts in mock exams should be documented and avoid
    conflicts with browser controls.
-   Every diagram should have a text alternative or structured
    description.

------------------------------------------------------------------------

## 11. Glossary and foundational coverage

Create a searchable glossary with concise definitions, examples, and
links to lessons. Include at least: - RTO, RPO, SLA, SLI, SLO, error
budget. - HA, DR, fault tolerance, durability, availability. -
Idempotency, ordering, at-least-once, at-most-once, exactly-once
processing caveats. - Event-driven, pub/sub, queue, stream, event bus. -
Stateless, stateful, session externalization. - Horizontal/vertical
scaling, autoscaling, backpressure. - Multi-AZ, multi-Region,
active-active, active-passive. - Federation, SAML, OIDC, SCIM, OAuth
2.0, ABAC. - SCP, RCP, permissions boundary, session policy, resource
policy. - Data perimeter, private connectivity, egress control. -
Encryption at rest/in transit, envelope encryption, key policy, HSM. -
Data lake, lakehouse, ETL/ELT, CDC, partitioning. - RAG, embeddings,
vector search, grounding, guardrails, agent identity. - IaC, policy as
code, drift, immutable infrastructure. - Canary, blue/green, rolling
deployment. - MTTR, MTTD, blast radius, chaos engineering. -
Rightsizing, utilization, commitment discount, data transfer,
chargeback/showback.

------------------------------------------------------------------------

## 12. Source and accuracy policy

### Required primary sources

1.  Official SAP-C03 exam guide:
    https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03.html
2.  Domain 1:
    https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03-domain1.html
3.  Domain 2:
    https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03-domain2.html
4.  Domain 3:
    https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03-domain3.html
5.  Domain 4:
    https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03-domain4.html
6.  Domain 5:
    https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03-domain5.html
7.  In-scope/out-of-scope services:
    https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/sap-03-in-scope-services.html
8.  SAP-C02 vs SAP-C03 comparison:
    https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/sap-03-comparison.html

Use AWS service documentation, AWS Architecture Center, AWS
Well-Architected Framework, AWS whitepapers, and official AWS pricing
pages as appropriate.

### Content provenance

For every lesson and question: - Record source URL(s). - Record date
last checked. - Record whether the content is official blueprint
material or supplemental teaching. - Mark claims requiring
re-verification. - Do not treat a service being mentioned in a lesson as
proof that every feature of that service is in scope. - Respect the
official in-scope/out-of-scope list while recognizing that the exam
guide says its list is non-exhaustive. - If AWS renames a service, show
the current name and optionally the former name for recognition.

### Change management

Create a visible content version and a source review date. Make it easy
to update a service explanation, question, or objective without breaking
learner progress. When the exam guide changes, highlight affected
content and mark it for review.

------------------------------------------------------------------------

## 13. Quality assurance and acceptance criteria

The application is not complete until all critical flows work.

### Core functional acceptance

-   [ ] All five domains and every official task/skill are represented.
-   [ ] A learner can navigate from domain to skill to lesson and back.
-   [ ] Lessons include explanations, trade-offs, examples, checks, and
    sources.
-   [ ] Service handbook search, filters, and comparisons work.
-   [ ] Quizzes support single-choice and multiple-response correctly.
-   [ ] Explanations identify why each option is right or wrong.
-   [ ] Questions map to official objectives.
-   [ ] Flashcards support grading and spaced revision.
-   [ ] Scenario lab accepts decisions and returns rubric-based
    feedback.
-   [ ] Mock exam timer, navigation, review flags, submit, and results
    work.
-   [ ] Domain and skill analytics are derived from actual attempts.
-   [ ] Progress survives reloads.
-   [ ] Search returns relevant content.
-   [ ] Export/import works if included in the UI.
-   [ ] Mobile layout is usable.
-   [ ] Keyboard and accessibility basics are tested.
-   [ ] No dead buttons, placeholder pages, or fabricated data.

### Content acceptance

-   [ ] Every official skill has at least one learning resource.
-   [ ] Every official skill has at least one mapped assessment item.
-   [ ] Each domain has a meaningful set of scenario-based questions.
-   [ ] Domain weighting is respected in mixed practice and mock exams.
-   [ ] Multiple-response questions clearly specify the number of
    answers where applicable.
-   [ ] No question has an ambiguous answer key.
-   [ ] Service facts and current names are verified against AWS
    sources.
-   [ ] SAP-C02-only objectives are not incorrectly presented as SAP-C03
    requirements.
-   [ ] AI/ML, post-quantum, and other newer objectives receive
    meaningful depth, not token coverage.

### Engineering acceptance

-   [ ] App starts using documented commands.
-   [ ] No compile-time or runtime errors in core flows.
-   [ ] Data schema is documented.
-   [ ] Core logic has automated tests.
-   [ ] No secrets are committed.
-   [ ] Error and empty states are handled.
-   [ ] All navigation and controls perform their stated actions.

------------------------------------------------------------------------

## 14. Recommended build sequence

Build in this order, while keeping the app runnable at every milestone.

### Milestone 1 --- Working foundation

-   App shell, navigation, responsive design, theme.
-   Structured blueprint data for all five domains/tasks/skills.
-   Dashboard and domain explorer.
-   Persistence foundation and progress model.

### Milestone 2 --- Learning engine

-   Lesson page template.
-   Initial complete coverage across all official skills.
-   Glossary and service handbook.
-   Search and bookmarks.

### Milestone 3 --- Assessment engine

-   Question schema and question bank.
-   Quiz modes, explanations, filters.
-   Attempt tracking and skill analytics.
-   Flashcards and revision queue.

### Milestone 4 --- Scenario lab

-   Scenario catalogue.
-   Interactive architecture exercises.
-   Flaw diagnosis.
-   Rubric-based feedback and model solutions.

### Milestone 5 --- Exam simulation

-   Full timed mock exams.
-   Review flags, timer, submission, results.
-   Domain-weighted reporting and targeted remediation.

### Milestone 6 --- Polish and verification

-   Accessibility, responsive testing, performance.
-   Content verification and source register.
-   Tests, bug fixes, export/import, offline enhancements if feasible.
-   Final documentation.

Do not spend the entire effort polishing the dashboard while the actual
learning, question, and scenario engines remain empty.

------------------------------------------------------------------------

## 15. Deliverables

Provide: 1. Complete runnable application. 2. Full source code. 3.
Structured content files for blueprint, lessons, services, questions,
flashcards, and scenarios. 4. README with setup, run, build, and test
instructions. 5. Data model/schema documentation. 6. Source register
with URLs and verification dates. 7. Test results and known limitations.
8. A concise implementation report showing which acceptance criteria are
complete, partial, or not implemented.

If the environment supports file creation, provide the project as a
downloadable archive or a complete repository structure. Do not merely
paste a conceptual design.

------------------------------------------------------------------------

## 16. Final instruction to Grok Agent

Before coding: 1. Inspect the available environment and determine the
appropriate stack. 2. Re-read the official SAP-C03 exam guide and all
five domain pages. 3. Extract every official task and skill into
structured data. 4. Present a short implementation plan and proposed
architecture.

Then begin implementation immediately.

**Do not ask me to approve every small decision.** Make sensible
engineering and UX decisions, state important assumptions, and continue.
Ask a question only when a missing decision genuinely blocks
implementation.

At the end of each milestone: - Run the application. - Test the critical
user flows. - Report what works. - Report what remains. - Continue to
the next milestone.

**Definition of success:** I can use the finished application daily to
learn every SAP-C03 objective, practice realistic professional-level
architecture questions, design and evaluate AWS solutions interactively,
identify weak areas, and complete timed mock exams---with accurate
explanations and persistent progress.

------------------------------------------------------------------------

## Appendix A --- Official exam reference snapshot

As of the specification baseline date, the official SAP-C03 blueprint
lists five domains weighted 25%, 25%, 15%, 15%, and 20%. AWS describes
65 scored questions and 10 unscored questions, with a 180-minute exam
duration and a 750 passing scaled score. Verify current exam logistics
on AWS before relying on them.

## Appendix B --- Explicit exclusions

Unless added later, do not spend disproportionate effort on: - Teaching
deep operating-system internals. - Training or fine-tuning ML models or
teaching data science workflows. - Security incident forensics or
detailed threat investigation. - Application code development/debugging
as a primary curriculum. - Building a production AWS environment that
incurs real cloud charges. - Claiming access to real exam questions or
guaranteeing a pass.

The application should teach architecture and service selection at the
level required by the official SAP-C03 blueprint.
