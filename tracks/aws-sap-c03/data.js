window.SAP_DATA = {
  roadmap: [
    { id: 'd01', week: 'w1', date: 'Dec 8', title: 'Baseline Diagnostic & SAP-C03 Blueprint', focus: 'Complete a 25-question baseline in the Practice Exam tab; review the 5-domain blueprint and Abbreviation Glossary.' },
    { id: 'd02', week: 'w1', date: 'Dec 9', title: 'Multi-Account Governance', focus: 'AWS Organizations, Organizational Units (OUs), AWS Control Tower, and AWS Resource Access Manager (RAM).' },
    { id: 'd03', week: 'w1', date: 'Dec 10', title: 'Enterprise Hub-and-Spoke Networking', focus: 'Virtual Private Cloud (VPC), AWS Transit Gateway (TGW), Gateway Load Balancer (GWLB) inspection, and AWS PrivateLink.' },
    { id: 'd04', week: 'w1', date: 'Dec 11', title: 'Hybrid Connectivity & Domain Name System (DNS)', focus: 'AWS Direct Connect (DX) Virtual Interfaces (VIFs), Site-to-Site Virtual Private Network (VPN) failover, Border Gateway Protocol (BGP), and Route 53 Resolver.' },
    { id: 'd05', week: 'w1', date: 'Dec 12', title: 'Modern Compute & Containers', focus: 'Amazon Elastic Container Service (ECS) vs. Amazon Elastic Kubernetes Service (EKS) Pod Identity vs. IAM Roles for Service Accounts (IRSA), AWS Fargate, AWS Lambda.' },
    { id: 'd06', week: 'w1', date: 'Dec 13', title: 'Generative Artificial Intelligence (GenAI)', focus: 'Amazon Bedrock Foundation Models (FMs), Knowledge Bases for Retrieval-Augmented Generation (RAG), Guardrails, and Agents.' },
    { id: 'd07', week: 'w1', date: 'Dec 14', title: 'Week 1 Consolidation', focus: 'Review Domain 1 architecture diagrams and decision tables; drill all 19 Domain 1 questions.' },

    { id: 'd08', week: 'w2', date: 'Dec 15', title: 'Advanced Policy Evaluation', focus: 'Service Control Policies (SCPs), Resource Control Policies (RCPs), Permissions Boundaries, and Session Policies.' },
    { id: 'd09', week: 'w2', date: 'Dec 16', title: 'Enterprise Identity Federation', focus: 'AWS IAM Identity Center, Security Assertion Markup Language (SAML) 2.0, OpenID Connect (OIDC), and Attribute-Based Access Control (ABAC).' },
    { id: 'd10', week: 'w2', date: 'Dec 17', title: 'Cryptography & Key Management', focus: 'AWS Key Management Service (KMS) Multi-Region keys, Customer Managed Keys (CMKs), AWS CloudHSM, and AWS Certificate Manager (ACM).' },
    { id: 'd11', week: 'w2', date: 'Dec 18', title: 'Perimeter & Edge Security', focus: 'AWS Web Application Firewall (WAF), AWS Shield Advanced, AWS Network Firewall, and Amazon CloudFront Origin Access Control (OAC).' },
    { id: 'd12', week: 'w2', date: 'Dec 19', title: 'Compliance & Threat Detection', focus: 'AWS Config Conformance Packs, AWS CloudTrail Organization Trails, Amazon GuardDuty, AWS Security Hub, and Amazon Macie.' },
    { id: 'd13', week: 'w2', date: 'Dec 20', title: 'Regulatory Isolation Patterns', focus: 'Payment Card Industry Data Security Standard (PCI-DSS) & Health Insurance Portability and Accountability Act (HIPAA) account isolation.' },
    { id: 'd14', week: 'w2', date: 'Dec 21', title: 'Week 2 Consolidation', focus: 'Review Domain 2 security pipeline diagram and drill all 19 Domain 2 questions.' },

    { id: 'd15', week: 'w3', date: 'Dec 22', title: 'Cloud Financial Operations (FinOps)', focus: 'Compute Savings Plans (SPs) vs. Reserved Instances (RIs) vs. Spot Instances, AWS Compute Optimizer, and Cost and Usage Report (CUR).' },
    { id: 'd16', week: 'w3', date: 'Dec 23', title: 'Storage & Data Transfer Optimization', focus: 'Amazon Simple Storage Service (S3) Intelligent-Tiering vs. Lifecycle, Elastic Block Store (EBS) gp3, and VPC Endpoints vs. NAT Gateway.' },
    { id: 'd17', week: 'w3', date: 'Dec 24', title: 'High Availability (HA) & Disaster Recovery (DR)', focus: 'Recovery Time Objective (RTO) and Recovery Point Objective (RPO) across Backup/Restore, Pilot Light, Warm Standby, and Active-Active.' },
    { id: 'd18', week: 'w3', date: 'Dec 25', title: 'Light Review / Rest Day', focus: '30-minute review of Abbreviation Glossary & DR Trade-Off Simulator.' },
    { id: 'd19', week: 'w3', date: 'Dec 26', title: 'Database Resilience & Global Scale', focus: 'Amazon Relational Database Service (RDS) Multi-AZ vs. Read Replicas, Amazon Aurora Global Database, DynamoDB Global Tables & DAX.' },
    { id: 'd20', week: 'w3', date: 'Dec 27', title: 'Large-Scale Workload Migrations', focus: 'AWS Migration Hub, Application Migration Service (MGN), Database Migration Service (DMS) + Schema Conversion Tool (SCT), DataSync.' },
    { id: 'd21', week: 'w3', date: 'Dec 28', title: 'Week 3 Consolidation', focus: 'Drill all 22 questions across Domains 3 & 4 and review migration decision table.' },

    { id: 'd22', week: 'w4', date: 'Dec 29', title: 'Infrastructure as Code (IaC) at Scale', focus: 'AWS CloudFormation StackSets, Drift Detection, CloudFormation Hooks, and AWS Cloud Development Kit (CDK).' },
    { id: 'd23', week: 'w4', date: 'Dec 30', title: 'CI/CD & Safe Deployments', focus: 'AWS CodePipeline, AWS CodeDeploy (Blue/Green, Canary, Linear), and Amazon Elastic Container Registry (ECR) scanning.' },
    { id: 'd24', week: 'w4', date: 'Dec 31', title: 'Observability & Auto-Remediation', focus: 'Amazon CloudWatch Logs Insights, AWS X-Ray, AWS Systems Manager (SSM) Session Manager/Automation, and Amazon EventBridge.' },
    { id: 'd25', week: 'w4', date: 'Jan 1', title: 'Domain 5 Consolidation', focus: 'Light review & drill all 15 Domain 5 questions.' },
    { id: 'd26', week: 'w4', date: 'Jan 2', title: 'FULL MOCK EXAM #1 (75 Questions)', focus: 'Switch to Timed Exam Mode (180 minutes) and complete all 75 questions in one sitting without pausing.' },
    { id: 'd27', week: 'w4', date: 'Jan 3', title: 'Mock #1 Root-Cause Analysis', focus: 'Review every missed or flagged question in the Coach & Readiness tab; separate knowledge gaps from misread constraints.' },
    { id: 'd28', week: 'w4', date: 'Jan 4', title: 'Targeted Gap Remediation', focus: 'Deep-dive into your lowest-scoring domain from Mock #1.' },

    { id: 'd29', week: 'w5', date: 'Jan 5', title: 'FULL MOCK EXAM #2 (Retake Timed)', focus: 'Reset exam, switch to Timed Mode (180 minutes), and practice 25 questions per 55 minutes pacing.' },
    { id: 'd30', week: 'w5', date: 'Jan 6', title: 'High-Yield Trade-Off Review', focus: 'Revisit Amazon Bedrock, SCPs/RCPs, TGW/DX, and DR RTO/RPO decision matrices.' },
    { id: 'd31', week: 'w5', date: 'Jan 7', title: 'Flagged & Missed Questions Drill', focus: 'Filter by Flagged Only / Incorrect and clear every remaining weak spot.' },
    { id: 'd32', week: 'w5', date: 'Jan 8', title: 'Pre-Exam Taper & Rest', focus: 'Skim personal notes and Playbook only. Stop studying by 6:00 PM. Get 8 hours of sleep.' },
    { id: 'd33', week: 'w5', date: 'Jan 9', title: 'EXAM DAY (SAP-C03)', focus: 'Read the last sentence first, eliminate distractors, manage your 180-minute clock, and pass!' }
  ],

  domains: {
    1: {
      title: 'Domain 1: Architecture Design and Implementation Built for the Cloud (25%)',
      intro: 'Covers multi-account enterprise networking using AWS Transit Gateway (TGW), hybrid Domain Name System (DNS) resolution, modern container orchestration with Amazon Elastic Kubernetes Service (EKS), and Generative Artificial Intelligence (GenAI) integration using Amazon Bedrock.',
      whatsNew: 'SAP-C03 Update: Adds Generative Artificial Intelligence (GenAI) workloads via Amazon Bedrock (Knowledge Bases for Retrieval-Augmented Generation [RAG], Guardrails, Agents, and AWS PrivateLink connectivity) plus Amazon EKS Pod Identity.',
      example: 'Real-World Senior Architect Example: A global bank connects 120 Virtual Private Clouds (VPCs) across 3 Regions via AWS Transit Gateway (TGW) inter-Region peering, routes east-west traffic through a centralized Gateway Load Balancer (GWLB) Inspection VPC with Appliance Mode enabled, and connects internal portals privately to Amazon Bedrock over Interface VPC Endpoints.',
      diagramTitle: 'Enterprise Hub-and-Spoke Network + Private Amazon Bedrock Retrieval-Augmented Generation (RAG)',
      nodes: [
        { id: 'onprem', x: 20, y: 80, w: 125, h: 70, color: '--c4', label: 'On-Premises', sub: 'DX + BGP', detailTitle: 'On-Premises Data Center via AWS Direct Connect (DX)', detailBody: 'Connects to AWS over dedicated private fiber via AWS Direct Connect (DX) using Border Gateway Protocol (BGP) dynamic routing, backed up by an encrypted AWS Site-to-Site Virtual Private Network (VPN).', trap: 'A single Direct Connect (DX) link is a single point of failure. Always use dual DX connections across two DX locations or DX + Site-to-Site VPN failover.' },
        { id: 'tgw', x: 185, y: 80, w: 135, h: 70, color: '--c1', label: 'Transit Gateway', sub: 'Hub Router (TGW)', detailTitle: 'AWS Transit Gateway (TGW)', detailBody: 'Regional virtual router interconnecting hundreds of Virtual Private Clouds (VPCs) and on-premises networks in a hub-and-spoke topology, shared across accounts via AWS Resource Access Manager (RAM).', trap: 'Enable Appliance Mode on the TGW attachment to your Inspection VPC so symmetric traffic returns to the same Availability Zone (AZ) firewall.' },
        { id: 'gwlb', x: 185, y: 185, w: 135, h: 65, color: '--c2', label: 'Inspection VPC', sub: 'GWLB + Firewall', detailTitle: 'Gateway Load Balancer (GWLB) + AWS Network Firewall', detailBody: 'Centralizes east-west and north-south deep packet inspection in a single Inspection VPC using Geneve encapsulation.', trap: 'Never deploy stateful firewalls inside every spoke VPC—centralize via TGW + GWLB.' },
        { id: 'eks', x: 365, y: 35, w: 155, h: 65, color: '--c3', label: 'Workload VPC', sub: 'EKS Pod Identity', detailTitle: 'Amazon Elastic Kubernetes Service (EKS) + Pod Identity', detailBody: 'Uses Amazon EKS Pod Identity (SAP-C03 update) to map Kubernetes Service Accounts to AWS Identity and Access Management (IAM) roles without configuring OpenID Connect (OIDC) providers per cluster.', trap: 'Prefer EKS Pod Identity over legacy IAM Roles for Service Accounts (IRSA) when minimizing multi-cluster operational overhead.' },
        { id: 'bedrock', x: 365, y: 135, w: 155, h: 75, color: '--c5', label: 'Amazon Bedrock', sub: 'RAG + Guardrails', detailTitle: 'Amazon Bedrock + PrivateLink + Knowledge Bases', detailBody: 'Serverless Foundation Models (FMs) accessed privately via AWS PrivateLink (Interface VPC Endpoint). Connects to Amazon Simple Storage Service (S3) via Knowledge Bases for Retrieval-Augmented Generation (RAG) and enforces safety/PII redaction with Amazon Bedrock Guardrails.', trap: 'Do not pick custom Amazon SageMaker training pipelines when the goal is grounding an existing Foundation Model on company documents.' }
      ],
      arrows: ['M 145 115 L 185 115', 'M 252 150 L 252 185', 'M 320 100 L 365 68', 'M 320 130 L 365 170'],
      tableTitle: 'Senior Architect Networking & Compute Decision Matrix',
      tableHeaders: ['Requirement', 'Best AWS Service', 'Why Not the Alternative?'],
      tableRows: [
        ['Connect 50+ VPCs + On-Premises', 'AWS Transit Gateway (TGW)', 'VPC Peering does not scale (non-transitive mesh).'],
        ['Expose 1 internal service to 3rd-party VPCs with overlapping CIDRs', 'AWS PrivateLink (Interface VPC Endpoint)', 'TGW/Peering fails if Classless Inter-Domain Routing (CIDR) blocks overlap.'],
        ['Resolve on-premises DNS from AWS & vice versa', 'Amazon Route 53 Resolver (Inbound + Outbound Endpoints)', 'Private Hosted Zones alone cannot forward queries to on-premises DNS servers.'],
        ['Per-pod IAM roles across 30+ EKS clusters', 'Amazon EKS Pod Identity', 'Legacy IRSA requires managing an OIDC provider per cluster.']
      ]
    },
    2: {
      title: 'Domain 2: Design Security, Compliance, and Governance Architectures (25%)',
      intro: 'Dedicated 25% domain in SAP-C03. Focuses on multi-account guardrails using Service Control Policies (SCPs) and Resource Control Policies (RCPs), centralized workforce federation, encryption with AWS Key Management Service (KMS), and edge defense.',
      whatsNew: 'SAP-C03 Update: Security & Governance is now a standalone 25% domain featuring Resource Control Policies (RCPs), CloudFront Origin Access Control (OAC), Delegated Administrators, and post-quantum Transport Layer Security (TLS) awareness.',
      example: 'Real-World Senior Architect Example: A healthcare enterprise enforces a Resource Control Policy (RCP) blocking external account access on all Amazon S3 buckets, authenticates engineers via AWS IAM Identity Center (Security Assertion Markup Language [SAML] 2.0 + Attribute-Based Access Control [ABAC] tags), and delegates AWS Security Hub and Amazon GuardDuty to a dedicated Security Tooling account.',
      diagramTitle: 'Multi-Account Governance & Edge Security Pipeline',
      nodes: [
        { id: 'org', x: 20, y: 50, w: 145, h: 75, color: '--c2', label: 'AWS Organizations', sub: 'SCPs & RCPs', detailTitle: 'Service Control Policies (SCPs) & Resource Control Policies (RCPs)', detailBody: 'SCPs cap maximum permissions for IAM principals in member accounts. RCPs cap maximum permissions on resources (e.g., blocking external access to Amazon S3 buckets across an entire Organization).', trap: 'SCPs do NOT grant permissions and do NOT apply to the Management Account.' },
        { id: 'sso', x: 20, y: 155, w: 145, h: 65, color: '--c1', label: 'IAM Identity Center', sub: 'SAML 2.0 / ABAC', detailTitle: 'AWS IAM Identity Center', detailBody: 'Centralizes human access across all AWS accounts using Security Assertion Markup Language (SAML) 2.0 federation and Attribute-Based Access Control (ABAC) session tags.', trap: 'Never create IAM users in member accounts for workforce access.' },
        { id: 'edge', x: 210, y: 50, w: 145, h: 75, color: '--c3', label: 'CloudFront + WAF', sub: 'Shield + OAC', detailTitle: 'Amazon CloudFront + AWS Web Application Firewall (WAF) + Origin Access Control (OAC)', detailBody: 'Blocks Distributed Denial of Service (DDoS) and Layer 7 attacks at the edge. Uses Origin Access Control (OAC) so Amazon S3 buckets are only reachable via CloudFront.', trap: 'OAC replaces legacy Origin Access Identity (OAI) because OAC supports AWS KMS-encrypted S3 objects.' },
        { id: 'kms', x: 210, y: 155, w: 145, h: 65, color: '--c4', label: 'AWS KMS / CloudHSM', sub: 'CMK + Multi-Region', detailTitle: 'AWS Key Management Service (KMS) vs. AWS CloudHSM', detailBody: 'KMS Customer Managed Keys (CMKs) handle standard encryption, automatic rotation, and Multi-Region replication. AWS CloudHSM (Hardware Security Module) is only for single-tenant FIPS 140-3 Level 3 hardware mandates.', trap: 'CloudHSM lacks native integration with many serverless AWS services—only choose it when single-tenant HSM is explicitly required.' },
        { id: 'audit', x: 395, y: 100, w: 135, h: 75, color: '--c5', label: 'Security Hub', sub: 'Config + GuardDuty', detailTitle: 'AWS Security Hub + Amazon GuardDuty + AWS Config', detailBody: 'Aggregates threat detection (GuardDuty), compliance drift (AWS Config), and Personally Identifiable Information (PII) discovery (Amazon Macie) into a Delegated Administrator Security Account.', trap: 'Always use a Delegated Administrator account instead of running security tooling inside the Management Account.' }
      ],
      arrows: ['M 165 87 L 210 87', 'M 165 187 L 210 187', 'M 355 87 L 395 130', 'M 355 187 L 395 145'],
      tableTitle: 'Policy Evaluation & Encryption Decision Matrix',
      tableHeaders: ['Scenario', 'Correct Mechanism', 'Key Exam Rule'],
      tableRows: [
        ['Prevent member accounts from disabling CloudTrail', 'Service Control Policy (SCP)', 'Explicit Deny in SCP overrides AdministratorAccess in member accounts.'],
        ['Prevent any S3 bucket in the Org from allowing external principals', 'Resource Control Policy (RCP)', 'RCPs enforce organization-wide boundaries on resource-based policies.'],
        ['Serve KMS-encrypted S3 files via CloudFront', 'Origin Access Control (OAC) + KMS Key Policy', 'Must grant `kms:Decrypt` to `cloudfront.amazonaws.com` in the KMS key policy.'],
        ['Decrypt data across Regions using the same key ID', 'AWS KMS Multi-Region Keys', 'Avoids re-encrypting petabytes of replicated data in the DR Region.']
      ]
    },
    3: {
      title: 'Domain 3: Design Cost-Optimized Architectures (15%)',
      intro: 'Focuses on Cloud Financial Operations (FinOps): eliminating hidden data-transfer charges, choosing between Compute Savings Plans (SPs) and Reserved Instances (RIs), and automating storage tiering.',
      whatsNew: 'SAP-C03 Update: Emphasizes multi-tenant SaaS cost attribution, AWS Graviton processor price-performance migrations, and eliminating NAT Gateway / cross-AZ data-transfer waste.',
      example: 'Real-World Senior Architect Example: A data platform eliminates $3,600/month in NAT Gateway fees by adding a free Amazon S3 Gateway VPC Endpoint, shifts stateless workers to AWS Graviton (ARM64) Spot Instances, and covers baseline Fargate/EC2 usage with a 3-year Compute Savings Plan.',
      diagramTitle: 'Data Transfer & Compute Cost-Optimization Architecture',
      nodes: [
        { id: 'vpce', x: 25, y: 75, w: 150, h: 75, color: '--c1', label: 'Gateway Endpoint', sub: 'Free S3 / DynamoDB', detailTitle: 'Virtual Private Cloud (VPC) Gateway Endpoints', detailBody: 'Routes private traffic to Amazon S3 and Amazon DynamoDB at ZERO per-GB data processing cost.', trap: 'Routing S3 traffic through a Network Address Translation (NAT) Gateway costs $0.045/GB. Interface Endpoints also cost per hour + per GB. Gateway Endpoints for S3/DynamoDB are FREE.' },
        { id: 'sp', x: 215, y: 75, w: 145, h: 75, color: '--c3', label: 'Savings Plans', sub: 'Compute vs EC2', detailTitle: 'Compute Savings Plans (SPs) vs. Reserved Instances (RIs)', detailBody: 'Compute Savings Plans apply automatically across Amazon Elastic Compute Cloud (EC2), AWS Fargate, and AWS Lambda across Regions.', trap: 'Pick Compute SPs when migrating or changing instance families; pick Zonal RIs only when you need an explicit capacity reservation.' },
        { id: 's3tier', x: 395, y: 75, w: 135, h: 75, color: '--c5', label: 'S3 Intelligent-Tier', sub: 'Unknown Access', detailTitle: 'Amazon S3 Intelligent-Tiering vs. Lifecycle Policies', detailBody: 'S3 Intelligent-Tiering moves objects automatically without retrieval fees when access patterns are unpredictable.', trap: 'Predictable aging (e.g., archive after 90 days) = S3 Lifecycle Policy. Unpredictable access = S3 Intelligent-Tiering.' }
      ],
      arrows: ['M 175 112 L 215 112', 'M 360 112 L 395 112'],
      tableTitle: 'FinOps Quick-Decision Table',
      tableHeaders: ['Cost Problem', 'Optimal Fix', 'Exam Trap to Avoid'],
      tableRows: [
        ['High NAT Gateway bill from S3 transfers', 'Add S3 Gateway VPC Endpoint', 'Do not use Interface Endpoint for S3 unless on-premises needs private access over DX.'],
        ['Containerizing EC2 apps to Fargate over 6 months', 'Compute Savings Plan (SP)', 'Standard EC2 Reserved Instances do not cover AWS Fargate.'],
        ['Batch ML/analytics jobs that can be interrupted', 'EC2 Spot Instances + Mixed Instances Policy', 'Do not use On-Demand or RIs for fault-tolerant, interruptible batch jobs.'],
        ['Cross-AZ data transfer spikes in microservices', 'Use AZ-local routing / Topology Aware Routing', 'Cross-AZ traffic inside a Region costs $0.01/GB each direction.']
      ]
    },
    4: {
      title: 'Domain 4: Design for Resilience, Migration, and Business Continuity (15%)',
      intro: 'Tests your ability to match Disaster Recovery (DR) architectures to exact Recovery Time Objective (RTO) and Recovery Point Objective (RPO) requirements, and plan migrations with AWS Application Migration Service (MGN) and AWS Database Migration Service (DMS).',
      whatsNew: 'SAP-C03 Update: Combines Business Continuity, Resilience, and Workload Migration into one cohesive 15% domain focused on automated failover, global databases, and minimal-downtime cutovers.',
      example: 'Real-World Senior Architect Example: A payments platform achieves < 60-second RTO and < 2-second RPO using Amazon Route 53 Application Recovery Controller (ARC) readiness checks, Amazon Aurora Global Database, and Amazon DynamoDB Global Tables across us-east-1 and us-west-2.',
      isDRSimulator: true,
      diagramTitle: 'Interactive Disaster Recovery (DR) RTO / RPO Trade-Off Simulator',
      nodes: [
        { id: 'onprem_mig', x: 20, y: 75, w: 130, h: 75, color: '--c4', label: 'On-Premises', sub: 'MGN / DMS + SCT', detailTitle: 'Migration Sources: MGN, DMS & SCT', detailBody: 'AWS Application Migration Service (MGN) replicates Virtual Machines continuously at block level; AWS Schema Conversion Tool (SCT) + AWS Database Migration Service (DMS) migrate heterogeneous databases using Change Data Capture (CDC).', trap: 'Never use AWS DataSync for live OS VM migration—DataSync is for file/object data (NFS/SMB/S3).' },
        { id: 'r53', x: 195, y: 30, w: 155, h: 65, color: '--c1', label: 'Route 53 + ARC', sub: 'Health + Failover', detailTitle: 'Amazon Route 53 + Application Recovery Controller (ARC)', detailBody: 'Monitors endpoint health and executes deterministic DNS failover or zonal shifts across AWS Regions, avoiding split-brain routing.', trap: 'Set low DNS Time to Live (TTL, e.g., 60s) on failover records or clients will cache the failed Region.' },
        { id: 'primary', x: 195, y: 145, w: 155, h: 75, color: '--c3', label: 'Primary Region', sub: 'Aurora + DynamoDB', detailTitle: 'Primary Region Active Stack', detailBody: 'Runs production compute behind Application Load Balancers (ALBs) backed by Amazon Aurora Global Database (writer) and Amazon DynamoDB Global Tables.', trap: 'Multi-Availability Zone (AZ) protects against single-data-center outages; it does NOT protect against a Regional outage.' },
        { id: 'dr_reg', x: 395, y: 90, w: 135, h: 75, color: '--c5', label: 'Secondary Region', sub: 'Global Replication', detailTitle: 'Secondary (DR) Region Target', detailBody: 'Receives asynchronous sub-second storage replication from Aurora Global Database and multi-active replication from DynamoDB Global Tables.', trap: 'Ensure AWS KMS Multi-Region keys or destination Region CMKs are configured before failover!' }
      ],
      arrows: ['M 150 112 L 195 175', 'M 272 95 L 272 145', 'M 350 175 L 395 135', 'M 350 65 L 395 115'],
      tableTitle: 'Enterprise Migration & Resilience Matrix',
      tableHeaders: ['Workload Type', 'Primary AWS Tool', 'Key Detail'],
      tableRows: [
        ['Lift-and-shift Virtual Machines (VMs)', 'AWS Application Migration Service (MGN)', 'Block-level continuous replication for minimal cutover downtime.'],
        ['Homogeneous DB (e.g., MySQL to RDS MySQL)', 'AWS Database Migration Service (DMS)', 'Supports Change Data Capture (CDC) for near-zero downtime cutover.'],
        ['Heterogeneous DB (e.g., Oracle to Aurora PostgreSQL)', 'AWS Schema Conversion Tool (SCT) + AWS DMS', 'SCT converts schemas/stored procedures first; DMS migrates the data.'],
        ['Petabyte-scale offline transfer (>100 TB, slow WAN)', 'AWS Snowball Edge / Snowmobile', 'Physical transfer when network bandwidth cannot finish within deadline.']
      ]
    },
    5: {
      title: 'Domain 5: Design for Operational Excellence and Automation (20%)',
      intro: 'Covers multi-account Infrastructure as Code (IaC) using AWS CloudFormation StackSets and Hooks, safe deployment strategies with AWS CodeDeploy, and event-driven remediation using Amazon EventBridge and AWS Systems Manager (SSM).',
      whatsNew: 'SAP-C03 Update: Increases weight to 20%, emphasizing proactive guardrails (CloudFormation Hooks), distributed tracing (AWS X-Ray), and zero-SSH operations (SSM Session Manager).',
      example: 'Real-World Senior Architect Example: Platform teams publish reusable AWS Cloud Development Kit (CDK) constructs, enforce CloudFormation Hooks to block non-compliant templates pre-deployment, and wire AWS Config drift events through Amazon EventBridge to AWS Systems Manager (SSM) Automation runbooks.',
      diagramTitle: 'Event-Driven Compliance & IaC Automation Loop',
      nodes: [
        { id: 'cfn', x: 25, y: 75, w: 145, h: 75, color: '--c1', label: 'CloudFormation', sub: 'StackSets + Hooks', detailTitle: 'AWS CloudFormation StackSets & CloudFormation Hooks', detailBody: 'StackSets deploy IaC across dozens of accounts/Regions. CloudFormation Hooks proactively validate and block non-compliant resources BEFORE provisioning.', trap: 'AWS Config detects drift AFTER creation; CloudFormation Hooks prevent non-compliant creation BEFORE provisioning.' },
        { id: 'eb', x: 210, y: 75, w: 145, h: 75, color: '--c2', label: 'EventBridge', sub: 'Config Drift Event', detailTitle: 'Amazon EventBridge + AWS Config Rules', detailBody: 'Reacts in real time to AWS Config compliance changes or CloudTrail API events and triggers automated remediation.', trap: 'Always prefer event-driven Amazon EventBridge rules over scheduled AWS Lambda polling.' },
        { id: 'ssm', x: 390, y: 75, w: 140, h: 75, color: '--c5', label: 'Systems Manager', sub: 'SSM Automation', detailTitle: 'AWS Systems Manager (SSM) Automation & Session Manager', detailBody: 'Runs automated remediation runbooks and provides keyless, auditable shell access without Secure Shell (SSH) or bastion hosts.', trap: 'Bastion hosts with port 22 open are almost always an outdated distractor.' }
      ],
      arrows: ['M 170 112 L 210 112', 'M 355 112 L 390 112'],
      tableTitle: 'Deployment & Automation Decision Matrix',
      tableHeaders: ['Operational Goal', 'Best AWS Capability', 'Why?'],
      tableRows: [
        ['Block unencrypted EBS volumes before creation', 'AWS CloudFormation Hooks', 'Proactive pre-provisioning validation.'],
        ['Zero-downtime deployment with instant rollback', 'AWS CodeDeploy Blue/Green', 'Shifts traffic to new fleet and keeps old fleet warm for instant rollback.'],
        ['Keyless shell access to private EC2 instances', 'AWS Systems Manager (SSM) Session Manager', 'No inbound ports, no SSH keys, full CloudTrail/S3 session logging.'],
        ['Trace latency bottlenecks across Lambda + SQS + DynamoDB', 'AWS X-Ray', 'End-to-end distributed request tracing with service maps.']
      ]
    }
  },

  drStrategies: [
    { name: '1. Backup and Restore', rto: 'Hours (4–24 hrs)', rpo: 'Hours', cost: '$ (Lowest)', stack: 'AWS Backup cross-Region copy, Amazon S3 Cross-Region Replication (CRR), AWS CloudFormation templates.', when: 'Low-priority internal apps where hours of downtime are acceptable.' },
    { name: '2. Pilot Light', rto: '10s of Minutes', rpo: 'Minutes', cost: '$$ (Low-Moderate)', stack: 'Core data layer always running (Amazon Aurora Global Database / RDS Read Replica); compute scaled to 0 until failover.', when: 'Core business workloads balancing cost and fast recovery.' },
    { name: '3. Warm Standby', rto: 'Minutes (< 5 mins)', rpo: 'Seconds–Minutes', cost: '$$$ (Moderate-High)', stack: 'Scaled-down but live copy of production in DR Region; Amazon Route 53 health checks trigger auto-scaling.', when: 'Customer-facing apps needing rapid failover without full double-capacity cost.' },
    { name: '4. Multi-Site Active-Active', rto: 'Near Zero (< 1 min)', rpo: 'Near Zero (Seconds)', cost: '$$$$ (Highest)', stack: 'Full production in 2+ Regions with Route 53 latency routing, DynamoDB Global Tables, and Aurora Global Database.', when: 'Tier-0 mission-critical systems with strict zero-downtime Service Level Agreements (SLAs).' }
  ],

  glossary: [
    ['ABAC', 'Attribute-Based Access Control', 'Authorization using tags/attributes on principals and resources.'],
    ['ACM', 'AWS Certificate Manager', 'Provisions and renews Transport Layer Security (TLS) certificates.'],
    ['ALB', 'Application Load Balancer', 'Layer 7 HTTP/HTTPS load balancer with path/host routing.'],
    ['ARC', 'Application Recovery Controller', 'Route 53 feature managing multi-Region readiness checks and routing controls.'],
    ['AZ', 'Availability Zone', 'Discrete data centers with redundant power and networking inside a Region.'],
    ['BGP', 'Border Gateway Protocol', 'Dynamic routing protocol used with AWS Direct Connect and VPNs.'],
    ['CDC', 'Change Data Capture', 'Continuous replication of database changes during AWS DMS migrations.'],
    ['CDK', 'AWS Cloud Development Kit', 'Infrastructure as Code (IaC) using Python, TypeScript, Java, or Go.'],
    ['CIDR', 'Classless Inter-Domain Routing', 'IP address range notation (e.g., 10.0.0.0/16).'],
    ['CMK', 'Customer Managed Key', 'AWS KMS encryption key created and managed by the customer.'],
    ['CRR', 'Cross-Region Replication', 'Automatic asynchronous copying of Amazon S3 objects across Regions.'],
    ['CUR', 'AWS Cost and Usage Report', 'Most granular billing dataset for FinOps SQL analysis.'],
    ['DAX', 'Amazon DynamoDB Accelerator', 'In-memory cache delivering microsecond reads for DynamoDB.'],
    ['DDoS', 'Distributed Denial of Service', 'Volumetric or Layer 7 attack mitigated by AWS Shield/WAF.'],
    ['DLQ', 'Dead-Letter Queue', 'Queue storing failed messages (e.g., Amazon SQS) for debugging.'],
    ['DMS', 'AWS Database Migration Service', 'Migrates relational/NoSQL databases with minimal downtime.'],
    ['DNS', 'Domain Name System', 'Name resolution service; Route 53 Resolver handles hybrid DNS.'],
    ['DR', 'Disaster Recovery', 'Strategies to restore workloads after a major outage (RTO/RPO).'],
    ['DX', 'AWS Direct Connect', 'Dedicated private fiber connection from on-premises to AWS.'],
    ['EBS', 'Amazon Elastic Block Store', 'Block storage volumes attached to Amazon EC2 instances.'],
    ['EC2', 'Amazon Elastic Compute Cloud', 'Resizable virtual server capacity in the AWS Cloud.'],
    ['ECR', 'Amazon Elastic Container Registry', 'Managed Docker/OCI container image registry.'],
    ['ECS', 'Amazon Elastic Container Service', 'AWS-native container orchestration service.'],
    ['EFS', 'Amazon Elastic File System', 'Serverless, elastic Network File System (NFS) shared storage.'],
    ['EKS', 'Amazon Elastic Kubernetes Service', 'Managed Kubernetes control plane on AWS.'],
    ['FM', 'Foundation Model', 'Pre-trained large AI model hosted in Amazon Bedrock.'],
    ['FinOps', 'Cloud Financial Operations', 'Practice of bringing financial accountability to cloud spend.'],
    ['GenAI', 'Generative Artificial Intelligence', 'AI systems creating text, code, or images via Foundation Models.'],
    ['GWLB', 'Gateway Load Balancer', 'Layer 3/4 transparent appliance scaling using Geneve protocol.'],
    ['HA', 'High Availability', 'Design minimizing single points of failure within a Region.'],
    ['HIPAA', 'Health Insurance Portability and Accountability Act', 'US healthcare data privacy and security regulation.'],
    ['HSM', 'Hardware Security Module', 'Dedicated cryptographic hardware (AWS CloudHSM).'],
    ['IaC', 'Infrastructure as Code', 'Provisioning cloud resources declaratively (CloudFormation/CDK).'],
    ['IAM', 'Identity and Access Management', 'Core AWS authentication and authorization service.'],
    ['IGW', 'Internet Gateway', 'Horizontally scaled VPC component enabling internet access.'],
    ['IRSA', 'IAM Roles for Service Accounts', 'Legacy OIDC-based pod permissions in Amazon EKS.'],
    ['KMS', 'AWS Key Management Service', 'Managed service for creating and controlling encryption keys.'],
    ['LLM', 'Large Language Model', 'Text-generation Foundation Model accessed via Amazon Bedrock.'],
    ['MGN', 'AWS Application Migration Service', 'Lift-and-shift server migration tool replacing CloudEndure.'],
    ['MSK', 'Amazon Managed Streaming for Apache Kafka', 'Fully managed Apache Kafka service for streaming pipelines.'],
    ['NAT', 'Network Address Translation', 'Allows private subnet outbound internet access (NAT Gateway).'],
    ['NLB', 'Network Load Balancer', 'Ultra-low-latency Layer 4 TCP/UDP load balancer.'],
    ['OAC', 'Origin Access Control', 'Modern CloudFront security feature for S3 (supports KMS).'],
    ['OAI', 'Origin Access Identity', 'Legacy CloudFront S3 access feature (does NOT support KMS).'],
    ['OIDC', 'OpenID Connect', 'Identity layer on OAuth 2.0 used for federation.'],
    ['OU', 'Organizational Unit', 'Grouping of AWS accounts inside AWS Organizations.'],
    ['PCI-DSS', 'Payment Card Industry Data Security Standard', 'Security standard for organizations handling credit cards.'],
    ['PII', 'Personally Identifiable Information', 'Sensitive personal data detected by Amazon Macie / Bedrock Guardrails.'],
    ['RAG', 'Retrieval-Augmented Generation', 'Grounding LLM responses using enterprise data (Knowledge Bases).'],
    ['RAM', 'AWS Resource Access Manager', 'Shares Transit Gateways, subnets, and licenses across accounts.'],
    ['RCP', 'Resource Control Policy', 'Organization-level guardrail restricting resource-based policies.'],
    ['RDS', 'Amazon Relational Database Service', 'Managed SQL databases (PostgreSQL, MySQL, Oracle, SQL Server).'],
    ['RI', 'Reserved Instance', '1- or 3-year EC2/RDS capacity and pricing commitment.'],
    ['RPO', 'Recovery Point Objective', 'Maximum acceptable data loss measured in time.'],
    ['RTO', 'Recovery Time Objective', 'Maximum acceptable downtime after a disaster.'],
    ['S3', 'Amazon Simple Storage Service', 'Object storage with 11 nines of durability.'],
    ['SAML', 'Security Assertion Markup Language', 'XML standard for enterprise Single Sign-On federation.'],
    ['SCP', 'Service Control Policy', 'Organization-level maximum permission guardrail for accounts.'],
    ['SCT', 'AWS Schema Conversion Tool', 'Converts database schemas/code for heterogeneous migrations.'],
    ['SLA', 'Service Level Agreement', 'Formal uptime/performance commitment to customers.'],
    ['SP', 'Savings Plan', 'Flexible compute discount across EC2, Fargate, and Lambda.'],
    ['SQS', 'Amazon Simple Queue Service', 'Managed message queuing service for decoupling microservices.'],
    ['SSH', 'Secure Shell', 'Encrypted network protocol for remote server login (port 22).'],
    ['SSM', 'AWS Systems Manager', 'Operations hub (Session Manager, Patch Manager, Automation).'],
    ['TGW', 'AWS Transit Gateway', 'Regional network hub connecting VPCs and on-premises networks.'],
    ['TLS', 'Transport Layer Security', 'Cryptographic protocol securing data in transit (HTTPS).'],
    ['TTL', 'Time to Live', 'Expiration duration for DNS records or DynamoDB items.'],
    ['VIF', 'Virtual Interface', 'Logical connection over AWS Direct Connect (Public, Private, Transit).'],
    ['VM', 'Virtual Machine', 'Software emulation of a physical computer.'],
    ['VPC', 'Virtual Private Cloud', 'Isolated virtual network dedicated to your AWS account.'],
    ['VPN', 'Virtual Private Network', 'Encrypted IPsec tunnel over the public internet.'],
    ['WAF', 'AWS Web Application Firewall', 'Layer 7 HTTP/HTTPS firewall protecting CloudFront and ALBs.']
  ]
};
