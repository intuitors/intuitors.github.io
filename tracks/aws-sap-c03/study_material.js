window.SAP_STUDY_MATERIAL = {
  1: [
    {
      id: 'd1_t1',
      title: '1.1 Multi-Account Strategy & Governance Foundations',
      summary: 'Why single-account architectures fail at enterprise scale and how AWS Organizations, Organizational Units (OUs), AWS Control Tower, and AWS Resource Access Manager (RAM) work together.',
      explanation: `
        <p>In enterprise cloud architecture, separating workloads into dedicated <strong>Amazon Web Services (AWS) accounts</strong> is the primary mechanism for isolating security blast radius, billing, and service quotas (Application Programming Interface [API] rate limits). <strong>AWS Organizations</strong> groups accounts into hierarchical <strong>Organizational Units (OUs)</strong> such as <em>Security</em>, <em>Infrastructure/Network</em>, <em>Workloads (Prod/Non-Prod)</em>, and <em>Sandbox</em>.</p>
        <p><strong>AWS Control Tower</strong> automates the creation of a secure multi-account landing zone using pre-packaged preventive and detective guardrails, plus Account Factory for standardized provisioning. To avoid running operational tooling inside the sensitive Organizations Management Account, always designate member accounts as <strong>Delegated Administrators</strong> (for example, delegating security services to a Security Tooling account). Finally, use <strong>AWS Resource Access Manager (RAM)</strong> to share live resources—such as subnets, <strong>AWS Transit Gateway (TGW)</strong> hubs, and <strong>Amazon Route 53 Resolver</strong> rules—across accounts without duplicating infrastructure.</p>
      `,
      example: 'A global retailer creates a Shared Network Account that owns one AWS Transit Gateway (TGW) and central Virtual Private Cloud (VPC) subnets, then shares them via AWS Resource Access Manager (RAM) to 40 product accounts. Meanwhile, AWS Control Tower automatically provisions every new account with centralized logging enabled.',
      trap: 'Never deploy application workloads or security consoles inside the Organizations Management Account—Service Control Policies (SCPs) do NOT apply to the Management Account.'
    },
    {
      id: 'd1_t2',
      title: '1.2 Enterprise & Hybrid Networking (TGW, GWLB, PrivateLink, DX & DNS)',
      summary: 'Choosing between VPC Peering, AWS Transit Gateway (TGW), AWS PrivateLink, Gateway Load Balancer (GWLB), AWS Direct Connect (DX), and Amazon Route 53 Resolver.',
      explanation: `
        <p><strong>Virtual Private Cloud (VPC) Peering</strong> is non-transitive and creates an unmanageable mesh when connecting more than a handful of VPCs. <strong>AWS Transit Gateway (TGW)</strong> solves this by acting as a regional hub-and-spoke router interconnecting hundreds of VPCs and on-premises links. When centralized deep packet inspection is required, route spoke VPC traffic through an <strong>Inspection VPC</strong> running third-party firewalls or <strong>AWS Network Firewall</strong> behind a <strong>Gateway Load Balancer (GWLB)</strong>—and always enable <strong>Appliance Mode</strong> on the TGW attachment so return traffic stays in the same <strong>Availability Zone (AZ)</strong> for stateful inspection.</p>
        <p>If two VPCs have overlapping <strong>Classless Inter-Domain Routing (CIDR)</strong> IP ranges (common in mergers or Software-as-a-Service [SaaS] integrations), neither VPC Peering nor TGW works; instead, expose the service via <strong>AWS PrivateLink</strong> (an <strong>Interface VPC Endpoint</strong> backed by a <strong>Network Load Balancer [NLB]</strong>).</p>
        <p>For hybrid connectivity, <strong>AWS Direct Connect (DX)</strong> provides dedicated private fiber using <strong>Border Gateway Protocol (BGP)</strong>. Use a <strong>Private Virtual Interface (Private VIF)</strong> to connect to one VPC, a <strong>Public VIF</strong> to reach public AWS endpoints (like Amazon Simple Storage Service [S3]), and a <strong>Transit VIF</strong> via a Direct Connect Gateway to reach AWS Transit Gateways across Regions. For resilient hybrid <strong>Domain Name System (DNS)</strong> resolution, deploy <strong>Amazon Route 53 Resolver Inbound Endpoints</strong> (on-premises resolving AWS Private Hosted Zones) and <strong>Outbound Endpoints</strong> (AWS resolving internal corporate DNS).</p>
      `,
      example: 'A bank connects two data centers over redundant AWS Direct Connect (DX) links with Site-to-Site Virtual Private Network (VPN) backup. A Transit Virtual Interface (Transit VIF) terminates on a central AWS Transit Gateway (TGW), and Route 53 Resolver Outbound Endpoints forward <code>.corp.local</code> DNS queries to on-premises Active Directory DNS servers.',
      trap: 'A single AWS Direct Connect (DX) connection is NOT fault-tolerant. For production resilience, use dual DX connections across two DX locations or DX + Site-to-Site VPN failover.'
    },
    {
      id: 'd1_t3',
      title: '1.3 Modern Compute, Containers & Serverless (ECS, EKS Pod Identity & Lambda)',
      summary: 'Container orchestration trade-offs, Amazon Elastic Kubernetes Service (EKS) Pod Identity vs. IRSA, AWS Fargate, and AWS Lambda cold-start & database pooling.',
      explanation: `
        <p>Choose <strong>Amazon Elastic Container Service (ECS)</strong> when teams want simple, AWS-native orchestration with zero control-plane fees; choose <strong>Amazon Elastic Kubernetes Service (EKS)</strong> when Kubernetes ecosystem portability or custom Kubernetes operators are required. Both integrate with <strong>AWS Fargate</strong> for serverless container compute (eliminating <strong>Amazon Elastic Compute Cloud [EC2]</strong> node patching).</p>
        <p>A major <strong>SAP-C03</strong> update is <strong>Amazon EKS Pod Identity</strong>, which maps Kubernetes Service Accounts directly to <strong>AWS Identity and Access Management (IAM)</strong> roles across clusters without creating and maintaining an <strong>OpenID Connect (OIDC)</strong> identity provider per cluster (unlike legacy <strong>IAM Roles for Service Accounts [IRSA]</strong>).</p>
        <p>For <strong>AWS Lambda</strong>, sudden traffic bursts calling relational databases (such as <strong>Amazon Relational Database Service [RDS]</strong>) can exhaust connection limits; place <strong>Amazon RDS Proxy</strong> in front of the database to pool connections, or buffer writes with <strong>Amazon Simple Queue Service (SQS)</strong>. To eliminate cold-start latency for large runtimes, use <strong>Provisioned Concurrency</strong> or <strong>AWS Lambda SnapStart</strong>.</p>
      `,
      example: 'A platform team running 45 Amazon EKS clusters switches from IRSA to Amazon EKS Pod Identity so developers receive least-privilege IAM permissions per pod without managing 45 separate OIDC providers.',
      trap: 'Increasing AWS Lambda concurrency during a traffic spike without Amazon RDS Proxy will crash a relational database by exhausting max connections.'
    },
    {
      id: 'd1_t4',
      title: '1.4 Generative Artificial Intelligence (GenAI) with Amazon Bedrock (New in SAP-C03)',
      summary: 'Architecting enterprise Retrieval-Augmented Generation (RAG), Guardrails, Agents, and private VPC connectivity without training custom models.',
      explanation: `
        <p><strong>SAP-C03</strong> tests how to securely integrate <strong>Generative Artificial Intelligence (GenAI)</strong> into enterprise architectures using <strong>Amazon Bedrock</strong> (serverless access to <strong>Foundation Models [FMs]</strong> and <strong>Large Language Models [LLMs]</strong>)—<em>not</em> low-level model training math.</p>
        <ul>
          <li><strong>Knowledge Bases for Amazon Bedrock:</strong> Fully managed <strong>Retrieval-Augmented Generation (RAG)</strong> pipeline that chunks documents stored in <strong>Amazon Simple Storage Service (S3)</strong>, stores embeddings in a vector database (such as Amazon OpenSearch Serverless), and grounds LLM answers in verified enterprise data.</li>
          <li><strong>Amazon Bedrock Guardrails:</strong> Enforces content filtering, denied topics, and automatic redaction of <strong>Personally Identifiable Information (PII)</strong> across prompts and responses.</li>
          <li><strong>Agents for Amazon Bedrock:</strong> Orchestrates multi-step reasoning and executes real-time actions by invoking internal APIs through <strong>AWS Lambda</strong> action groups.</li>
          <li><strong>Private Connectivity:</strong> Create an <strong>Interface VPC Endpoint (AWS PrivateLink)</strong> for Amazon Bedrock so sensitive prompts and proprietary data never traverse the public internet.</li>
        </ul>
      `,
      example: 'A legal tech team stores contracts in Amazon S3, indexes them with Knowledge Bases for Amazon Bedrock, attaches Amazon Bedrock Guardrails to mask client PII, and routes all API calls over AWS PrivateLink.',
      trap: 'When an exam question asks to ground an LLM on company PDFs with minimal operational overhead, ALWAYS choose Knowledge Bases for Amazon Bedrock—never custom model fine-tuning on Amazon SageMaker or EC2 GPU clusters.'
    },
    {
      id: 'd1_t5',
      title: '1.5 Storage, Databases & Event-Driven Decoupling',
      summary: 'Selecting the right storage engine (S3, EBS, EFS, FSx), Amazon DynamoDB key design, and messaging patterns (SQS, SNS, EventBridge, MSK).',
      explanation: `
        <p>Match storage to access protocol: <strong>Amazon Simple Storage Service (S3)</strong> for object storage; <strong>Amazon Elastic Block Store (EBS)</strong> for low-latency single-instance block storage; <strong>Amazon Elastic File System (EFS)</strong> for elastic Linux <strong>Network File System (NFS)</strong> shared storage; <strong>Amazon FSx for Windows File Server</strong> for <strong>Server Message Block (SMB)</strong> and Active Directory NTFS permissions; and <strong>Amazon FSx for Lustre</strong> for <strong>High-Performance Computing (HPC)</strong> workloads integrated with Amazon S3.</p>
        <p>For <strong>Amazon DynamoDB</strong>, choose high-cardinality Partition Keys (avoiding hot partitions) and use <strong>Global Secondary Indexes (GSIs)</strong> for alternate query patterns. For asynchronous decoupling: use <strong>Amazon Simple Queue Service (SQS)</strong> for point-to-point buffering with <strong>Dead-Letter Queues (DLQs)</strong>; <strong>Amazon Simple Notification Service (SNS)</strong> for 1-to-many fan-out with message filtering; <strong>Amazon EventBridge</strong> for schema-based event routing across AWS services and SaaS; and <strong>Amazon Managed Streaming for Apache Kafka (MSK)</strong> when Apache Kafka protocol compatibility is required.</p>
      `,
      example: 'An order service publishes <code>OrderCreated</code> to Amazon SNS, which uses subscription filter policies to route high-value orders (&gt; $1,000) to a Fraud SQS queue while sending all orders to an Analytics Amazon Kinesis Data Firehose stream.',
      trap: 'A single Amazon SQS queue delivers each message to only ONE consumer—if three different downstream systems must all process every event independently, use SNS fan-out to three separate SQS queues.'
    }
  ],

  2: [
    {
      id: 'd2_t1',
      title: '2.1 Multi-Layer Policy Evaluation, SCPs & Resource Control Policies (RCPs)',
      summary: 'Understanding AWS Identity and Access Management (IAM) evaluation precedence across SCPs, RCPs, Permissions Boundaries, Identity Policies, and Resource Policies.',
      explanation: `
        <p>In <strong>AWS Organizations</strong>, an action is allowed only if <strong>every</strong> applicable policy layer permits it and <strong>no</strong> layer issues an Explicit Deny:</p>
        <ol>
          <li><strong>Service Control Policies (SCPs):</strong> Set the maximum permissions for IAM principals (users/roles) inside member accounts. They do <em>not</em> grant permissions by themselves and do <em>not</em> apply to the Management Account.</li>
          <li><strong>Resource Control Policies (RCPs):</strong> An organization-level guardrail (featured in <strong>SAP-C03</strong>) that sets the maximum permissions on <em>resources</em> (such as Amazon S3 buckets, SQS queues, or <strong>AWS Key Management Service [KMS]</strong> keys) across all member accounts—preventing external cross-account access even if a developer writes a permissive resource policy.</li>
          <li><strong>Permissions Boundaries:</strong> Cap the maximum permissions an IAM role can exercise, allowing developers to create roles safely without privilege escalation.</li>
          <li><strong>Cross-Account Rule:</strong> Within the <em>same</em> account, either an Identity Policy OR a Resource Policy allow suffices. <em>Across</em> accounts, BOTH the caller's Identity Policy AND the target's Resource Policy must explicitly allow the action.</li>
        </ol>
      `,
      example: 'To guarantee no Amazon S3 bucket in 100 member accounts can ever be shared with an outside AWS account, attach a Resource Control Policy (RCP) requiring <code>aws:PrincipalOrgID</code> to match your Organization ID.',
      trap: 'Even if a developer role in a member account has <code>AdministratorAccess</code>, an Explicit Deny in an SCP or RCP overrides it completely.'
    },
    {
      id: 'd2_t2',
      title: '2.2 Enterprise Identity Federation & Attribute-Based Access Control (ABAC)',
      summary: 'Centralizing workforce and workload access using AWS IAM Identity Center, SAML 2.0, OIDC, and ABAC session tags.',
      explanation: `
        <p>Enterprise architectures never manage static <strong>AWS Identity and Access Management (IAM)</strong> users or long-lived access keys in workload accounts. Instead, deploy <strong>AWS IAM Identity Center</strong> (formerly AWS Single Sign-On [SSO]) integrated with your corporate <strong>Identity Provider (IdP)</strong> (such as Okta or Microsoft Entra ID) using <strong>Security Assertion Markup Language (SAML) 2.0</strong>.</p>
        <p>For scalable permissions across hundreds of projects, adopt <strong>Attribute-Based Access Control (ABAC)</strong>: pass corporate attributes (such as <code>Project=Alpha</code>, <code>Department=Finance</code>) as <strong>AWS Security Token Service (STS)</strong> session tags and write a single IAM Permission Set comparing <code>aws:PrincipalTag/Project</code> against <code>aws:ResourceTag/Project</code>. For external CI/CD pipelines (like GitHub Actions), use <strong>OpenID Connect (OIDC)</strong> federation to issue short-lived STS tokens instead of storing IAM secret keys.</p>
      `,
      example: 'Instead of maintaining 50 separate IAM policies for 50 teams, an architect uses one ABAC policy in IAM Identity Center matching <code>${aws:PrincipalTag/CostCenter}</code> to <code>${aws:ResourceTag/CostCenter}</code>.',
      trap: 'Amazon Cognito is for external customer/mobile app authentication—use AWS IAM Identity Center for internal employee/engineer access to AWS accounts.'
    },
    {
      id: 'd2_t3',
      title: '2.3 Cryptography, KMS Multi-Region Keys, CloudHSM & Secrets Manager',
      summary: 'Choosing between AWS Key Management Service (KMS), AWS CloudHSM, AWS Certificate Manager (ACM), and AWS Secrets Manager.',
      explanation: `
        <p><strong>AWS Key Management Service (KMS)</strong> uses FIPS 140-3 validated multi-tenant <strong>Hardware Security Modules (HSMs)</strong> and integrates natively with almost every AWS service. Prefer <strong>Customer Managed Keys (CMKs)</strong> when you need custom key policies, cross-account sharing, or immediate disabling. For multi-Region Disaster Recovery, use <strong>AWS KMS Multi-Region Keys</strong> so replicated encrypted data shares the same key ID and can be decrypted in the secondary Region without re-encryption.</p>
        <p>Choose <strong>AWS CloudHSM</strong> <em>only</em> when compliance explicitly mandates single-tenant dedicated hardware where your organization retains exclusive control over the HSM appliance. For <strong>Transport Layer Security (TLS)</strong> certificates on Application Load Balancers (ALBs) and Amazon CloudFront, use <strong>AWS Certificate Manager (ACM)</strong> for zero-touch automatic renewal. For database passwords requiring automated 30-day rotation, use <strong>AWS Secrets Manager</strong> (which includes native Lambda rotation for Amazon RDS).</p>
      `,
      example: 'A global banking app encrypts Amazon Aurora backups with a KMS Multi-Region Key in <code>us-east-1</code> and replicates the key to <code>eu-west-1</code> so failover requires zero re-encryption.',
      trap: 'AWS Systems Manager (SSM) Parameter Store SecureString encrypts secrets cheaply, but unlike AWS Secrets Manager it does NOT have built-in automatic RDS credential rotation.'
    },
    {
      id: 'd2_t4',
      title: '2.4 Edge, Perimeter & VPC Network Defense',
      summary: 'Protecting web apps with CloudFront Origin Access Control (OAC), AWS WAF, AWS Shield Advanced, AWS Network Firewall, and AWS Firewall Manager.',
      explanation: `
        <p>At the edge, combine <strong>Amazon CloudFront</strong>, <strong>AWS Web Application Firewall (WAF)</strong> (Layer 7 SQL injection, cross-site scripting, and rate-limiting rules), and <strong>AWS Shield Advanced</strong> (Layers 3/4/7 <strong>Distributed Denial of Service [DDoS]</strong> protection plus 24/7 DDoS Response Team access and cost protection). When serving private Amazon S3 objects encrypted with KMS Customer Managed Keys through CloudFront, always use <strong>Origin Access Control (OAC)</strong>—and remember to grant <code>kms:Decrypt</code> to the CloudFront service principal in the KMS key policy.</p>
        <p>To prevent attackers from bypassing CloudFront to hit an <strong>Application Load Balancer (ALB)</strong> directly, restrict the ALB Security Group to the CloudFront managed Prefix List (or use CloudFront VPC Origins) and validate a rotated custom secret header. Inside the VPC, use <strong>Security Groups</strong> (stateful instance/ENI firewalls), <strong>Network Access Control Lists (NACLs)</strong> (stateless subnet rules), and <strong>AWS Network Firewall</strong> for Layer 7 domain-name (FQDN/SNI) outbound filtering. Use <strong>AWS Firewall Manager</strong> to enforce WAF, Shield, and Security Group policies automatically across all AWS Organizations accounts. Finally, enforce <strong>Instance Metadata Service Version 2 (IMDSv2)</strong> via SCP to stop Server-Side Request Forgery (SSRF) credential theft.</p>
      `,
      example: 'A SaaS company blocks direct IP floods to its ALBs by restricting Security Groups to the CloudFront Prefix List, rotating an <code>X-Origin-Verify</code> header via Secrets Manager, and governing WAF rules across 30 accounts with AWS Firewall Manager.',
      trap: 'Legacy CloudFront Origin Access Identity (OAI) does NOT work with KMS-encrypted S3 objects—always select Origin Access Control (OAC).'
    },
    {
      id: 'd2_t5',
      title: '2.5 Continuous Auditing, Threat Detection & Regulatory Isolation',
      summary: 'Centralizing logs and findings with AWS CloudTrail, Amazon GuardDuty, AWS Security Hub, AWS Config, Amazon Macie, and AWS Artifact.',
      explanation: `
        <p>Enable an <strong>AWS CloudTrail Organization Trail</strong> delivering immutable logs (protected by <strong>Amazon S3 Object Lock</strong>) into a dedicated Log Archive account. Delegate <strong>Amazon GuardDuty</strong> (ML-driven threat detection), <strong>AWS Security Hub</strong> (centralized compliance aggregation), and <strong>AWS Config</strong> (resource configuration history & Conformance Packs) to a Security Tooling account.</p>
        <p>Use <strong>Amazon Macie</strong> to continuously scan Amazon S3 buckets for unencrypted or exposed <strong>Personally Identifiable Information (PII)</strong>. When auditors ask for AWS's own third-party compliance certifications (SOC 2, ISO 27001, <strong>Payment Card Industry Data Security Standard [PCI-DSS]</strong>, or <strong>Health Insurance Portability and Accountability Act [HIPAA]</strong> Business Associate Agreements), download them from <strong>AWS Artifact</strong>.</p>
      `,
      example: 'A healthcare startup isolates HIPAA workloads in a dedicated OU with strict SCPs, runs Amazon Macie on S3 data lakes to alert on exposed patient identifiers, and downloads its AWS Business Associate Agreement from AWS Artifact.',
      trap: 'AWS Artifact provides AWS compliance reports for auditors; AWS Trusted Advisor checks your own account best practices.'
    }
  ],

  3: [
    {
      id: 'd3_t1',
      title: '3.1 Compute Pricing & Commitment Models (Savings Plans, RIs, Spot & Graviton)',
      summary: 'Maximizing compute discounts across Amazon EC2, AWS Fargate, and AWS Lambda without locking into rigid architectures.',
      explanation: `
        <p>Understand the exact trade-offs between commitment models:</p>
        <ul>
          <li><strong>Compute Savings Plans (SPs):</strong> Offer up to 66% discount and automatically apply across <strong>Amazon Elastic Compute Cloud (EC2)</strong>, <strong>AWS Fargate</strong>, and <strong>AWS Lambda</strong> regardless of Region or instance family—ideal when modernizing or migrating workloads.</li>
          <li><strong>EC2 Instance Savings Plans / Standard Reserved Instances (RIs):</strong> Offer slightly higher discounts (up to 72%) but lock you to an instance family and Region (Standard Zonal RIs also reserve physical capacity in a specific Availability Zone).</li>
          <li><strong>EC2 Spot Instances:</strong> Deliver up to 90% savings using spare AWS capacity with a 2-minute interruption notice—ideal for stateless web tiers, CI/CD runners, and fault-tolerant batch jobs using the <em>Capacity Optimized</em> allocation strategy.</li>
          <li><strong>AWS Graviton (ARM64):</strong> Provides up to 40% better price-performance than x86 across EC2, ECS/EKS, Lambda, RDS, and ElastiCache.</li>
        </ul>
      `,
      example: 'A company migrating EC2 microservices to AWS Fargate over 6 months buys a 1-year Compute Savings Plan immediately so the discount follows the workload seamlessly from EC2 to Fargate.',
      trap: 'Never recommend Standard EC2 Reserved Instances when the scenario mentions migrating to AWS Fargate or AWS Lambda—Standard RIs only cover EC2.'
    },
    {
      id: 'd3_t2',
      title: '3.2 Eliminating Hidden Data-Transfer & Network Costs',
      summary: 'Stopping Network Address Translation (NAT) Gateway fees, cross-Availability Zone (AZ) charges, and unnecessary internet egress.',
      explanation: `
        <p>Senior Architects lose thousands of dollars monthly to overlooked data-transfer paths:</p>
        <ul>
          <li><strong>NAT Gateway Trap:</strong> Routing private subnet traffic to <strong>Amazon Simple Storage Service (S3)</strong> or <strong>Amazon DynamoDB</strong> through a <strong>Network Address Translation (NAT) Gateway</strong> incurs \$0.045/GB in processing fees. Adding a <strong>VPC Gateway Endpoint</strong> routes S3/DynamoDB traffic over the private AWS backbone for <strong>\$0.00</strong>.</li>
          <li><strong>Interface VPC Endpoints (AWS PrivateLink):</strong> Cost ~\$0.01/hour per AZ plus ~\$0.01/GB—cheaper than NAT Gateways for other AWS services, and required if on-premises systems must access S3 privately over AWS Direct Connect.</li>
          <li><strong>Cross-AZ Traffic:</strong> Traffic crossing between Availability Zones inside a Region costs \$0.01/GB in each direction; keep chatty microservice calls AZ-local using Kubernetes Topology Aware Routing.</li>
        </ul>
      `,
      example: 'An analytics cluster pulling 100 TB/month from Amazon S3 through a NAT Gateway saves \$4,500/month instantly by adding a free S3 Gateway VPC Endpoint to its private route tables.',
      trap: 'If a question only asks to eliminate NAT Gateway charges for S3 or DynamoDB inside a VPC, pick a Gateway Endpoint (free)—NOT an Interface Endpoint (paid).'
    },
    {
      id: 'd3_t3',
      title: '3.3 Storage & Database Cost Optimization',
      summary: 'Choosing Amazon S3 Intelligent-Tiering vs. Lifecycle rules, Amazon EBS gp3, and Amazon DynamoDB capacity modes.',
      explanation: `
        <p>Match storage classes to predictability: use <strong>Amazon S3 Intelligent-Tiering</strong> when object access patterns are unknown or change unexpectedly (it automatically optimizes tiers with zero retrieval fees). Use <strong>S3 Lifecycle Policies</strong> transitioning to <strong>S3 Glacier Instant Retrieval</strong>, <strong>Flexible Retrieval</strong>, or <strong>Deep Archive</strong> when retention schedules are strictly predictable (e.g., 7-year compliance logs).</p>
        <p>For block storage, migrate <strong>Amazon Elastic Block Store (EBS)</strong> <code>gp2</code> volumes to <code>gp3</code>: <code>gp3</code> costs ~20% less per GB and decouples <strong>Input/Output Operations Per Second (IOPS)</strong> and throughput from disk size. For <strong>Amazon DynamoDB</strong>, use <em>On-Demand</em> for unpredictable spiky traffic and <em>Provisioned Capacity with Auto Scaling</em> (plus Reserved Capacity) for steady or predictable daily peaks.</p>
      `,
      example: 'A media platform cuts EBS spend by 30% by converting oversized 2 TB <code>gp2</code> volumes (previously sized just for 6,000 IOPS) into 500 GB <code>gp3</code> volumes provisioned with 6,000 IOPS.',
      trap: 'Putting unpredictably accessed files into S3 Standard-IA or Glacier causes massive surprise retrieval fees—use S3 Intelligent-Tiering instead.'
    },
    {
      id: 'd3_t4',
      title: '3.4 Cloud Financial Operations (FinOps) & Right-Sizing Tooling',
      summary: 'Using AWS Cost and Usage Report (CUR), Amazon Athena, AWS Compute Optimizer, AWS Budgets, and AWS Cost Anomaly Detection.',
      explanation: `
        <p><strong>AWS Cost and Usage Report (CUR)</strong> delivers the most granular hourly, resource-ID-level billing dataset to Amazon S3 for SQL analysis in <strong>Amazon Athena</strong> and visualization in <strong>Amazon QuickSight</strong>. Pair this with <strong>AWS Cost Allocation Tags</strong> (activated in Billing) to attribute multi-account or multi-tenant spend.</p>
        <p>For automated optimization, <strong>AWS Compute Optimizer</strong> uses Machine Learning over Amazon CloudWatch metrics to recommend right-sizing for EC2, EBS, Fargate, and Lambda. Use <strong>AWS Budgets</strong> for fixed threshold alerts/automated actions, and <strong>AWS Cost Anomaly Detection</strong> to catch unexpected ML-detected spend spikes early.</p>
      `,
      example: 'A FinOps team exports the AWS Cost and Usage Report (CUR) in Parquet format to S3 and runs Amazon Athena queries joined with Kubernetes namespace tags to charge back EKS costs accurately.',
      trap: 'Cost Explorer only retains limited granularity; when SQL-level resource-ID analysis is requested, always choose AWS Cost and Usage Report (CUR) + Amazon Athena.'
    }
  ],

  4: [
    {
      id: 'd4_t1',
      title: '4.1 High Availability (HA) vs. Disaster Recovery (DR) & RTO/RPO Matrix',
      summary: 'Designing for Recovery Time Objective (RTO) and Recovery Point Objective (RPO) across all four AWS DR tiers.',
      explanation: `
        <p>First distinguish <strong>High Availability (HA)</strong> (surviving single-server or single-Availability Zone [AZ] failures inside one Region) from <strong>Disaster Recovery (DR)</strong> (recovering from a catastrophic Regional outage). DR is governed by two metrics: <strong>Recovery Time Objective (RTO)</strong> (maximum acceptable downtime) and <strong>Recovery Point Objective (RPO)</strong> (maximum acceptable data loss measured in time).</p>
        <ul>
          <li><strong>Backup and Restore (RTO: Hours, RPO: Hours, Cost: $):</strong> Cross-Region snapshots via <strong>AWS Backup</strong> + <strong>Amazon S3 Cross-Region Replication (CRR)</strong> + Infrastructure as Code (IaC) templates.</li>
          <li><strong>Pilot Light (RTO: 10s of Minutes, RPO: Minutes, Cost: $$):</strong> Core data replication runs continuously (e.g., RDS Read Replica), while compute stays scaled to zero until failover.</li>
          <li><strong>Warm Standby (RTO: Minutes, RPO: Seconds–Minutes, Cost: $$$):</strong> A scaled-down but live full stack runs continuously in the DR Region and scales up on failover.</li>
          <li><strong>Multi-Site Active-Active (RTO: Near Zero, RPO: Near Zero, Cost: $$$$):</strong> Full production capacity runs in multiple Regions simultaneously.</li>
        </ul>
      `,
      example: 'A Tier-1 banking portal with an RTO of 15 minutes and budget constraints selects Pilot Light: Amazon Aurora Global Database keeps data warm in <code>us-west-2</code> while Auto Scaling Groups launch EC2 compute only on failover.',
      trap: 'Deploying Amazon RDS Multi-AZ provides High Availability within ONE Region—it does NOT provide cross-Region Disaster Recovery!'
    },
    {
      id: 'd4_t2',
      title: '4.2 Resilient Global Databases & Deterministic Failover',
      summary: 'Amazon Aurora Global Database, Amazon DynamoDB Global Tables, Amazon Route 53 Application Recovery Controller (ARC), and AWS Global Accelerator.',
      explanation: `
        <p>For relational workloads needing sub-second cross-Region replication and ~1-minute Regional promotion, use <strong>Amazon Aurora Global Database</strong>. For active-active multi-Region NoSQL writes with single-digit millisecond local latency, use <strong>Amazon DynamoDB Global Tables</strong> (note: <strong>DynamoDB Accelerator [DAX]</strong> is single-Region only). To eliminate DNS caching delays during Regional failover, lower <strong>Amazon Route 53</strong> Time to Live (TTL) to 30–60 seconds, or use <strong>AWS Global Accelerator</strong> (static Anycast IPs shift traffic in seconds without DNS propagation).</p>
        <p>For mission-critical Tier-0 systems, deploy <strong>Amazon Route 53 Application Recovery Controller (ARC)</strong>: its Readiness Checks verify DR capacity continuously, and its Routing Controls run on a resilient multi-Region data plane so you can flip traffic even if the primary Region's control plane is impaired.</p>
      `,
      example: 'A global SaaS uses Route 53 ARC Routing Controls paired with Aurora Global Database and DynamoDB Global Tables to achieve deterministic < 60-second Regional failover.',
      trap: 'High DNS TTL values (e.g., 24 hours) silently break Route 53 health-check failover because clients keep hitting cached dead IPs.'
    },
    {
      id: 'd4_t3',
      title: '4.3 Server, File & Offline Large-Scale Migrations',
      summary: 'Using AWS Application Migration Service (MGN), AWS Elastic Disaster Recovery (DRS), AWS DataSync, and AWS Snowball Edge.',
      explanation: `
        <p>Always match the migration tool to the asset type and network bandwidth:</p>
        <ul>
          <li><strong>AWS Application Migration Service (MGN):</strong> Lift-and-shift replication for on-premises VMware, Hyper-V, or physical servers using continuous block-level replication and non-disruptive cutover tests.</li>
          <li><strong>AWS Elastic Disaster Recovery (DRS):</strong> Continuous block-level DR to low-cost staging EBS volumes, spinning up full EC2 instances in minutes during outages.</li>
          <li><strong>AWS DataSync:</strong> High-speed online transfer for NFS/SMB file shares and S3/EFS/FSx synchronization over Direct Connect or internet links.</li>
          <li><strong>AWS Snow Family (Snowball Edge / Snowmobile):</strong> Physical offline transfer when bandwidth math proves online transfer will miss the deadline (e.g., 400 TB over 100 Mbps takes > 1 year online!).</li>
        </ul>
      `,
      example: 'To migrate 300 TB of medical archives over a saturated 100 Mbps WAN link in 10 days, an architect ships four AWS Snowball Edge Storage Optimized devices and follows up with AWS DataSync for final delta syncs.',
      trap: 'AWS DataSync migrates files and objects—never choose DataSync to migrate live operating-system Virtual Machines (use AWS MGN).'
    },
    {
      id: 'd4_t4',
      title: '4.4 Database Migrations & Application Modernization',
      summary: 'Homogeneous vs. heterogeneous migrations with AWS DMS + AWS SCT, plus Strangler Fig incremental refactoring.',
      explanation: `
        <p>For database migrations, ask one question first: <em>Is the source engine the same as the target engine?</em></p>
        <ul>
          <li><strong>Homogeneous (e.g., PostgreSQL to RDS PostgreSQL):</strong> Use native engine dump/restore or <strong>AWS Database Migration Service (DMS)</strong> with <strong>Change Data Capture (CDC)</strong> for minimal-downtime cutover.</li>
          <li><strong>Heterogeneous (e.g., Oracle or SQL Server to Amazon Aurora PostgreSQL):</strong> First run <strong>AWS Schema Conversion Tool (SCT)</strong> to convert schemas, views, and PL/SQL stored procedures, then run <strong>AWS DMS with CDC</strong> to replicate data continuously until cutover.</li>
        </ul>
        <p>For application modernization, apply the <strong>Strangler Fig pattern</strong>: place an <strong>Application Load Balancer (ALB)</strong> in front of the legacy monolith and incrementally peel off URL paths (such as <code>/api/v2/payments/*</code>) to new Amazon ECS or AWS Lambda microservices.</p>
      `,
      example: 'A retail enterprise migrates a 10 TB Oracle database to Aurora PostgreSQL using AWS SCT for schema translation and AWS DMS CDC over Direct Connect, achieving a 15-minute weekend cutover.',
      trap: 'AWS DMS alone does not convert complex Oracle/SQL Server stored procedures—you MUST pair AWS SCT + AWS DMS for heterogeneous migrations.'
    }
  ],

  5: [
    {
      id: 'd5_t1',
      title: '5.1 Infrastructure as Code (IaC) at Enterprise Scale',
      summary: 'AWS CloudFormation StackSets, CloudFormation Hooks, Drift Detection, AWS CDK, and AWS Service Catalog.',
      explanation: `
        <p>Manage multi-account, multi-Region infrastructure with <strong>AWS CloudFormation StackSets</strong> using <em>Service-Managed Permissions</em> and <em>Automatic Deployment</em>—automatically provisioning stacks whenever new accounts join an Organizational Unit (OU). Protect stateful resources like Amazon RDS databases using stack <strong>Termination Protection</strong> and <code>DeletionPolicy: Retain</code> (or <code>Snapshot</code>). Detect out-of-band console edits with <strong>CloudFormation Drift Detection</strong>.</p>
        <p>A critical <strong>SAP-C03</strong> capability is <strong>AWS CloudFormation Hooks</strong>, which run proactively during stack operations to block non-compliant templates (such as unencrypted EBS volumes) <em>before</em> resources are created. For developer productivity, use <strong>AWS Cloud Development Kit (CDK)</strong> Level-3 (L3) Constructs, and publish approved self-service templates via <strong>AWS Service Catalog</strong> with <strong>Launch Constraints</strong> so developers can deploy vetted stacks without broad IAM create permissions.</p>
      `,
      example: 'A platform team enables a CloudFormation Hook blocking any template with public S3 buckets, and exposes approved RDS + VPC patterns through AWS Service Catalog with an IAM Launch Constraint.',
      trap: 'AWS Config detects non-compliance AFTER a resource is created; AWS CloudFormation Hooks prevent non-compliance BEFORE provisioning.'
    },
    {
      id: 'd5_t2',
      title: '5.2 CI/CD Pipelines & Zero-Downtime Deployment Safety',
      summary: 'AWS CodePipeline, Amazon ECR Enhanced Scanning, and AWS CodeDeploy Blue/Green & Canary rollbacks.',
      explanation: `
        <p>Automate software delivery with <strong>AWS CodePipeline</strong> and <strong>AWS CodeBuild</strong>. When building container images, push to <strong>Amazon Elastic Container Registry (ECR)</strong> with <strong>Enhanced Scanning</strong> (powered by <strong>Amazon Inspector</strong>) enabled so both operating-system and programming-language dependencies are scanned continuously for vulnerabilities before deployment.</p>
        <p>Use <strong>AWS CodeDeploy</strong> to eliminate risky all-at-once cutovers: <strong>Canary deployments</strong> (e.g., <code>ECSCanary10Percent15Minutes</code>) shift a small percentage of traffic first and monitor <strong>Amazon CloudWatch Alarms</strong> for HTTP 5xx spikes, rolling back automatically if thresholds breach. <strong>Blue/Green deployments</strong> stand up a brand-new target group behind an Application Load Balancer (ALB) and keep the old fleet warm for instant rollback.</p>
      `,
      example: 'An ECS service shifts 10% of production traffic to the green task set for 15 minutes; when a CloudWatch Alarm detects 5xx errors > 1%, CodeDeploy automatically shifts 100% traffic back to blue.',
      trap: 'All-at-Once deployments maximize blast radius and cause downtime—always select Canary, Linear, or Blue/Green with CloudWatch Alarm rollback.'
    },
    {
      id: 'd5_t3',
      title: '5.3 Centralized Observability, Tracing & Alert Hygiene',
      summary: 'Amazon CloudWatch Cross-Account Observability, Logs Insights, Composite Alarms, and AWS X-Ray.',
      explanation: `
        <p>In multi-account environments, enable <strong>Amazon CloudWatch Cross-Account Observability</strong> so a central Monitoring Account can query metrics, dashboards, logs, and traces across dozens of workload accounts seamlessly. Use <strong>Amazon CloudWatch Logs Insights</strong> for fast, serverless JSON/regex queries across terabytes of logs without operating an OpenSearch cluster.</p>
        <p>To eliminate alert storms when upstream failures trigger multiple downstream symptoms, combine alarms with <strong>Amazon CloudWatch Composite Alarms</strong> (<code>AND</code> / <code>OR</code> Boolean logic). Finally, enable <strong>AWS X-Ray</strong> across API Gateway, AWS Lambda, Amazon SQS, and AWS SDK calls to visualize distributed service maps and pinpoint exact latency bottlenecks.</p>
      `,
      example: 'A Site Reliability Engineering (SRE) team creates a CloudWatch Composite Alarm that only pages on-call engineers when BOTH the ALB 5xx alarm AND the Aurora database CPU alarm trigger simultaneously.',
      trap: 'AWS CloudTrail records API control/audit calls—it does NOT trace application latency across Lambda and DynamoDB (that is AWS X-Ray).'
    },
    {
      id: 'd5_t4',
      title: '5.4 Event-Driven Operations & Zero-SSH Systems Manager (SSM)',
      summary: 'Replacing cron scripts and bastion hosts with Amazon EventBridge, AWS Config auto-remediation, and AWS Systems Manager (SSM).',
      explanation: `
        <p>Modern AWS operations replace polling scripts and Secure Shell (SSH) bastions with event-driven automation:</p>
        <ul>
          <li><strong>AWS Systems Manager (SSM) Session Manager:</strong> Provides auditable browser/CLI shell access to private EC2 instances over HTTPS—zero inbound Security Group ports, zero SSH keys, zero bastion hosts, with full session logging to S3/CloudWatch.</li>
          <li><strong>SSM Patch Manager &amp; Maintenance Windows:</strong> Automates Linux and Windows OS patching on schedule with compliance dashboards.</li>
          <li><strong>Amazon EventBridge + AWS Config + SSM Automation:</strong> Detects real-time compliance drift (such as someone opening port 22 to <code>0.0.0.0/0</code>) and invokes an SSM Automation runbook to remediate the Security Group within seconds.</li>
        </ul>
      `,
      example: 'When a developer accidentally opens SSH port 22 on a Security Group, the AWS Config <code>restricted-ssh</code> rule fires a non-compliance event to Amazon EventBridge, which triggers an SSM Automation document to revoke the rule immediately.',
      trap: 'Any answer recommending opening port 22 on a bastion host or running an hourly cron job to check compliance is an outdated distractor on SAP-C03.'
    }
  ]
};

window.SAP_PLAIN_WORDS = {
  d1_t1: 'Think of a big company moving from one giant open-plan room to an office building with locked suites. Each team gets its own suite (an AWS account), suites sit on floors by department (Organizational Units [OUs]), building management sets building-wide safety rules (AWS Control Tower), and shared conference rooms on the ground floor are lent out to every suite (AWS Resource Access Manager [RAM]).',
  d1_t2: 'Instead of building private roads between every pair of houses (Virtual Private Cloud [VPC] Peering), you build one central roundabout (AWS Transit Gateway [TGW]) with a single security checkpoint (Gateway Load Balancer [GWLB]). When two houses happen to share the exact same street numbers (overlapping Classless Inter-Domain Routing [CIDR] ranges), you give one a private delivery drop-box (AWS PrivateLink) instead of connecting their roads.',
  d1_t3: 'Running servers yourself is like owning a fleet of delivery vans you must service every month. Containers on AWS Fargate are like renting vans with drivers included. With Amazon Elastic Kubernetes Service (EKS) Pod Identity, each passenger carries their own building pass directly instead of needing a separate badge office (OpenID Connect [OIDC] provider) on every floor.',
  d1_t4: 'A Large Language Model (LLM) is a brilliant generalist consultant who has never read your company handbook. Knowledge Bases for Amazon Bedrock is the filing-cabinet search system (Retrieval-Augmented Generation [RAG]) that hands the consultant the exact three company pages before they answer; Guardrails is the compliance officer who blacks out customer names; and PrivateLink is a sealed hallway so papers never leave the building.',
  d1_t5: 'Picking storage is picking the right container: a shipping crate (Amazon Simple Storage Service [S3]), a fast local desk drawer (Amazon Elastic Block Store [EBS]), a shared team filing cabinet (Amazon Elastic File System [EFS]), or a Windows-specific shared drive (Amazon FSx for Windows). Messaging is post-office routing: Amazon Simple Queue Service (SQS) hands a letter to one clerk, while Amazon Simple Notification Service (SNS) photocopies it to three departments at once.',
  d2_t1: 'Permissions in AWS work like airport security checkpoints: even if your boarding pass (Identity and Access Management [IAM] policy) says first class, if building security (Service Control Policies [SCPs]) locks a gate, you cannot walk through. Resource Control Policies (RCPs) lock the vault door itself from the outside so nobody from another building can enter even if a clerk accidentally propped it open.',
  d2_t2: 'Instead of issuing a separate house key at every branch office (IAM users in every account), employees badge in once at headquarters (corporate Identity Provider [IdP] via AWS IAM Identity Center) and get temporary visitor wristbands showing their department tag (Attribute-Based Access Control [ABAC]) that work across all branches.',
  d2_t3: 'AWS Key Management Service (KMS) is a bank vault managed by AWS with shared hardware security boxes; AWS CloudHSM is renting your own private, bolted-down safe inside the vault when auditors demand sole physical custody. AWS Secrets Manager is an automated locksmith who changes the database lock every 30 days without waking anyone up.',
  d2_t4: 'Amazon CloudFront with AWS Web Application Firewall (WAF) and AWS Shield Advanced is the armored perimeter gatehouse inspecting every visitor before they ever reach your lobby (Application Load Balancer [ALB]). Origin Access Control (OAC) ensures the back warehouse (Amazon S3) only opens its door to the gatehouse—even when boxes inside are locked with KMS keys.',
  d2_t5: 'AWS CloudTrail is the tamper-proof CCTV recording every door opened across all buildings into one archive room (Log Archive account). Amazon GuardDuty is the night watchman spotting suspicious footsteps, Amazon Macie scans boxes for leaked passports (Personally Identifiable Information [PII]), and AWS Artifact holds the building safety certificates to hand auditors.',
  d3_t1: 'On-Demand is paying walk-up hotel rates; Reserved Instances (RIs) are booking one specific room for a year; Compute Savings Plans (SPs) are a flexible hotel chain pass that works in any city or room size (Amazon EC2, AWS Fargate, or AWS Lambda); and Spot Instances are deeply discounted last-minute standby seats you can give up on 2 minutes’ notice.',
  d3_t2: 'Sending Amazon S3 data through a Network Address Translation (NAT) Gateway is like mailing an internal office memo through an expensive outside courier. A VPC Gateway Endpoint is an internal pneumatic tube inside your building that moves unlimited S3 and DynamoDB traffic for free.',
  d3_t3: 'Amazon S3 Lifecycle is a calendar rule ("move winter coats to attic storage after 90 days"). S3 Intelligent-Tiering is a smart closet that automatically slides coats forward when you suddenly wear them in July, without charging a retrieval fee. Upgrading EBS from gp2 to gp3 is buying fast tires separately instead of buying a bigger truck just to go faster.',
  d3_t4: 'AWS Cost and Usage Report (CUR) is the itemized bank statement listing every single coffee and taxi receipt by employee tag, queryable with SQL in Amazon Athena. AWS Compute Optimizer is the efficiency coach pointing out which delivery trucks are running half-empty.',
  d4_t1: 'High Availability (HA) is having a spare tire in your trunk (surviving a flat inside one Region). Disaster Recovery (DR) is having a second car parked in another city. Backup & Restore is buying a car after a flood (hours); Pilot Light keeps the engine idling; Warm Standby keeps a small car running; Active-Active drives two cars in parallel (seconds).',
  d4_t2: 'Amazon Aurora Global Database and DynamoDB Global Tables keep synchronized copies of your ledger in two cities simultaneously. Low Route 53 Time to Live (TTL) ensures drivers check the detour sign every minute instead of following yesterday’s map, while Route 53 Application Recovery Controller (ARC) gives traffic police a direct radio switch.',
  d4_t3: 'Moving 400 terabytes over a slow internet wire is like pouring a swimming pool through a garden hose—it takes a year. AWS Snowball Edge is driving tanker trucks (physical storage appliances) straight to the destination, while AWS Application Migration Service (MGN) mirrors live servers continuously for a quick switch-over.',
  d4_t4: 'Moving between identical kitchens (PostgreSQL to RDS PostgreSQL) only needs movers (AWS Database Migration Service [DMS]). Moving from an Oracle kitchen to a PostgreSQL kitchen first needs a translator to rewrite every recipe (AWS Schema Conversion Tool [SCT]) before DMS carries the ingredients over live.',
  d5_t1: 'AWS Config is a building inspector who writes you a ticket after you build an unpermitted shed. AWS CloudFormation Hooks is the permit desk that refuses to issue the blueprint before the first brick is laid. StackSets roll out identical approved blueprints across every branch office automatically.',
  d5_t2: 'Never swap every airplane engine mid-flight at once (All-at-Once). Canary deployment tests one engine on 10% power for 15 minutes (CodeDeploy) with an automatic dashboard sensor (Amazon CloudWatch Alarm) ready to revert instantly if anything shakes.',
  d5_t3: 'CloudWatch Cross-Account Observability puts every branch’s security cameras onto one wall in headquarters. Composite Alarms stop 50 sirens from ringing when one power line goes down, and AWS X-Ray puts a GPS tracker on a single parcel so you see which warehouse delayed it.',
  d5_t4: 'Instead of keeping an unlocked side door (SSH port 22 bastion host) for mechanics, AWS Systems Manager (SSM) Session Manager logs every repair through a central audited intercom. And when someone props a door open, EventBridge + SSM Automation closes it automatically in seconds.'
};
