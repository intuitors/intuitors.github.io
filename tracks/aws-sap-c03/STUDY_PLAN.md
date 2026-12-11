# Amazon Web Services (AWS) Certified Solutions Architect – Professional (SAP-C03) Study Plan
**Target Exam Date:** January 9, 2027  
**Start Date:** December 8, 2026 (32-Day Sprint)  
**Candidate Profile:** Senior Architect with 5 years of AWS experience  

> [!IMPORTANT]
> **Latest Exam Update (SAP-C03):** The **AWS Certified Solutions Architect – Professional (SAP-C03)** exam went live on **November 17, 2026**, replacing the retired SAP-C02 exam. SAP-C03 uses a **5-domain blueprint** with heavier emphasis on **Security, Compliance, and Governance (25%)**, **Generative Artificial Intelligence (GenAI)** integration via **Amazon Bedrock**, modern container patterns (**Amazon Elastic Kubernetes Service [EKS] Pod Identity**), and **Operational Excellence (20%)**.

---

## Exam Overview & Format
* **Total Questions:** 75 (65 scored + 10 unscored pilot questions)
* **Time Limit:** 180 minutes (3 hours) — ~2.4 minutes per question
* **Passing Score:** 750 out of 1,000 (scaled)
* **Question Types:** Multiple-choice (1 correct of 4) and Multiple-response (2 or 3 correct of 5–6)

### SAP-C03 Domain Weights
1. **Domain 1 (25%):** Architecture Design and Implementation Built for the Cloud
2. **Domain 2 (25%):** Design Security, Compliance, and Governance Architectures
3. **Domain 3 (15%):** Design Cost-Optimized Architectures
4. **Domain 4 (15%):** Design for Resilience, Migration, and Business Continuity
5. **Domain 5 (20%):** Design for Operational Excellence and Automation

---

## 32-Day Senior Architect Study Roadmap (Dec 8 – Jan 9)

Since you already have 5 years of hands-on AWS experience, **do not waste time on basic service definitions**. Focus on:
1. **Enterprise multi-account scale & edge cases** (Service Control Policies [SCPs], Resource Control Policies [RCPs], AWS Transit Gateway [TGW] routing, hybrid Domain Name System [DNS]).
2. **New SAP-C03 additions** (Amazon Bedrock Retrieval-Augmented Generation [RAG], Guardrails, Amazon EKS Pod Identity, AWS CloudFormation Hooks, post-quantum Transport Layer Security [TLS] concepts).
3. **Exam reading speed & distractor elimination** (identifying subtle constraints like *lowest operational overhead*, *most cost-effective*, or *strictest Recovery Time Objective [RTO]*).

### Week 1: Dec 8 – Dec 14 | Domain 1: Architecture Design & Modern Cloud Patterns (25%)
* **Dec 8 (Today):** Baseline diagnostic (15–20 practice questions) + review SAP-C03 blueprint & [Abbreviation Glossary](file:///Users/sylenthira/Projects/aws-sap/ABBREVIATIONS_GLOSSARY.md).
* **Dec 9:** Multi-account architecture with **AWS Organizations**, **Organizational Units (OUs)**, **AWS Control Tower**, and **AWS Resource Access Manager (RAM)**.
* **Dec 10:** Enterprise networking: **Virtual Private Cloud (VPC)** design, **AWS Transit Gateway (TGW)** vs. VPC Peering vs. **AWS PrivateLink**, and **Gateway Load Balancer (GWLB)** inspection patterns.
* **Dec 11:** Hybrid connectivity & **Domain Name System (DNS)**: **AWS Direct Connect (DX)** (Public, Private, and Transit **Virtual Interfaces [VIFs]**), **Site-to-Site Virtual Private Network (VPN)** failover, **Border Gateway Protocol (BGP)** routing, and **Amazon Route 53 Resolver** inbound/outbound endpoints.
* **Dec 12:** Modern compute & containers: **Amazon Elastic Container Service (ECS)** vs. **Amazon Elastic Kubernetes Service (EKS)** (including **EKS Pod Identity** vs. **Identity and Access Management [IAM] Roles for Service Accounts [IRSA]**), **AWS Fargate**, and **AWS Lambda** concurrency/cold-start patterns.
* **Dec 13:** **Generative Artificial Intelligence (GenAI)** architectures: **Amazon Bedrock** **Foundation Models (FMs)**, **Retrieval-Augmented Generation (RAG)** with **Knowledge Bases for Amazon Bedrock**, **Amazon Bedrock Guardrails**, and **Agents for Amazon Bedrock** (remember: model training/fine-tuning internals are out of scope; focus on secure enterprise integration).
* **Dec 14:** Week 1 Review + 25-question Domain 1 drill.

### Week 2: Dec 15 – Dec 21 | Domain 2: Security, Compliance & Governance (25%)
* **Dec 15:** Advanced **AWS Identity and Access Management (IAM)**: **Service Control Policies (SCPs)**, **Resource Control Policies (RCPs)**, **Permissions Boundaries**, session policies, and policy evaluation logic (explicit deny vs. allow).
* **Dec 16:** Enterprise identity federation: **AWS IAM Identity Center** (formerly Single Sign-On [SSO]), **Security Assertion Markup Language (SAML) 2.0**, **OpenID Connect (OIDC)**, **Attribute-Based Access Control (ABAC)**, and **AWS Security Token Service (STS)** cross-account assumption.
* **Dec 17:** Cryptography & key management: **AWS Key Management Service (KMS)** multi-Region keys, **Customer Managed Keys (CMKs)**, grants vs. key policies, **AWS CloudHSM (Hardware Security Module)**, **AWS Certificate Manager (ACM)** Private Certificate Authority, and **Transport Layer Security (TLS)** termination.
* **Dec 18:** Perimeter & network security: **AWS Web Application Firewall (WAF)**, **AWS Shield Advanced** for **Distributed Denial of Service (DDoS)** protection, **AWS Network Firewall**, **AWS Firewall Manager**, and **Amazon CloudFront** **Origin Access Control (OAC)** for **Amazon Simple Storage Service (S3)**.
* **Dec 19:** Compliance & governance automation: **AWS Config** conformance packs, **AWS CloudTrail** organization trails, **Amazon GuardDuty**, **AWS Security Hub**, and **Amazon Macie** for **Personally Identifiable Information (PII)** discovery.
* **Dec 20:** Data privacy & regulatory architectures (**Payment Card Industry Data Security Standard [PCI-DSS]**, **Health Insurance Portability and Accountability Act [HIPAA]**) — isolation vs. shared-services patterns.
* **Dec 21:** Week 2 Review + 25-question Domain 2 drill.

### Week 3: Dec 22 – Dec 28 | Domain 3 (Cost, 15%) & Domain 4 (Resilience & Migration, 15%)
* **Dec 22:** **FinOps (Cloud Financial Operations)** & compute cost optimization: **Savings Plans (SPs)** vs. **Reserved Instances (RIs)** vs. **Spot Instances**, **AWS Compute Optimizer**, and **AWS Cost and Usage Report (CUR)** + **Amazon Athena**.
* **Dec 23:** Storage & data transfer cost optimization: **Amazon S3** Intelligent-Tiering vs. Lifecycle policies, **Amazon Elastic Block Store (EBS)** `gp3` vs. `io2`, **Amazon Elastic File System (EFS)** vs. **Amazon FSx**, and **VPC Endpoints** (Gateway vs. Interface) to eliminate **Network Address Translation (NAT) Gateway** data processing charges.
* **Dec 24:** **High Availability (HA)** & **Disaster Recovery (DR)** patterns: **Recovery Time Objective (RTO)** and **Recovery Point Objective (RPO)** trade-offs across Backup & Restore, Pilot Light, Warm Standby, and Multi-Site Active-Active.
* **Dec 25:** Light study / Rest day — review Flashcards & [Abbreviation Glossary](file:///Users/sylenthira/Projects/aws-sap/ABBREVIATIONS_GLOSSARY.md) (30 mins).
* **Dec 26:** Database resilience & scaling: **Amazon Relational Database Service (RDS)** Multi-**Availability Zone (AZ)** vs. Read Replicas, **Amazon Aurora Global Database**, **Amazon DynamoDB** Global Tables & **DynamoDB Accelerator (DAX)**.
* **Dec 27:** Large-scale migrations: **AWS Migration Hub**, **AWS Application Migration Service (MGN)**, **AWS Elastic Disaster Recovery (DRS)**, **AWS Database Migration Service (DMS)** + **AWS Schema Conversion Tool (SCT)**, and **AWS Snow Family** vs. **AWS DataSync**.
* **Dec 28:** Week 3 Review + 25-question Domains 3 & 4 drill.

### Week 4: Dec 29 – Jan 4 | Domain 5: Operational Excellence & Automation (20%) + Full Mock 1
* **Dec 29:** **Infrastructure as Code (IaC)** at scale: **AWS CloudFormation** StackSets, drift detection, **CloudFormation Hooks**, custom resources, and **AWS Cloud Development Kit (CDK)** constructs.
* **Dec 30:** **Continuous Integration and Continuous Delivery (CI/CD)** & deployment strategies: **AWS CodePipeline**, **AWS CodeDeploy** (Blue/Green, Canary, Linear), **Amazon Elastic Container Registry (ECR)** image scanning, and immutable infrastructure.
* **Dec 31:** Observability & **Amazon EventBridge**: **Amazon CloudWatch** Logs Insights, **AWS X-Ray** distributed tracing, **AWS Systems Manager (SSM)** Automation/Patch Manager/Session Manager, and event-driven auto-remediation.
* **Jan 1:** Light review + Domain 5 drill (20 questions).
* **Jan 2:** **FULL MOCK EXAM #1** (75 questions, strict 180-minute timer). Do not pause.
* **Jan 3:** Deep-dive review of Mock #1: categorize every wrong or guessed answer by domain and root cause (knowledge gap vs. misread constraint).
* **Jan 4:** Targeted remediation on your lowest-scoring domain from Mock #1.

### Final Sprint: Jan 5 – Jan 9 | Exam Calibration & Readiness
* **Jan 5:** **FULL MOCK EXAM #2** (75 questions, 180 minutes). Practice pacing: 25 questions per 55 minutes, leaving 15 minutes for flagged review.
* **Jan 6:** Deep-dive review of Mock #2 + revisit **Amazon Bedrock**, **SCPs/RCPs**, **TGW/DX**, and **DR/RTO/RPO** decision matrices.
* **Jan 7:** **Half-Mock (40 mixed hard questions)** focusing on multi-response questions and subtle trade-offs.
* **Jan 8:** Light review only — skim your personal weak-spot notes and architectural trade-off tables. Stop studying by 6:00 PM. Get 8 hours of sleep.
* **Jan 9 (EXAM DAY):** Trust your 5 years of Senior Architect intuition, read the *last sentence* of every scenario first to lock onto the exact constraint, and pass **SAP-C03**!
