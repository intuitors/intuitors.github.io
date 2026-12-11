window.SAP_QUESTIONS = [
  // ===================== DOMAIN 1: CLOUD ARCHITECTURE & MODERN PATTERNS (19 QUESTIONS) =====================
  {
    id: 'q1', domain: 1, multi: false,
    stem: 'A financial enterprise is building an internal Generative Artificial Intelligence (GenAI) assistant using Amazon Bedrock. Company policies in Amazon Simple Storage Service (S3) must be queried via Retrieval-Augmented Generation (RAG), prompts must never traverse the public internet, and Personally Identifiable Information (PII) must be automatically redacted. Which architecture meets these requirements with the LEAST operational overhead?',
    options: [
      'Train a custom Large Language Model (LLM) on Amazon SageMaker inside a Virtual Private Cloud (VPC) and deploy a custom Python redaction proxy.',
      'Create an Interface VPC Endpoint (AWS PrivateLink) for Amazon Bedrock, configure Knowledge Bases for Amazon Bedrock pointing to Amazon S3, and attach Amazon Bedrock Guardrails.',
      'Route Amazon Bedrock API calls through a Network Address Translation (NAT) Gateway and run an AWS Lambda function to scrub PII.',
      'Host an open-source Foundation Model (FM) on Amazon Elastic Compute Cloud (EC2) GPU instances and index documents in Amazon OpenSearch Service.'
    ],
    correct: [1],
    explanation: 'Knowledge Bases for Amazon Bedrock provide managed Retrieval-Augmented Generation (RAG) over Amazon S3, Interface VPC Endpoints (AWS PrivateLink) keep traffic private, and Amazon Bedrock Guardrails natively redact Personally Identifiable Information (PII).',
    trap: 'SAP-C03 favors managed Amazon Bedrock capabilities over custom Amazon SageMaker training or EC2 GPU hosting.'
  },
  {
    id: 'q2', domain: 1, multi: false,
    stem: 'A Senior Architect manages 40 Amazon Elastic Kubernetes Service (EKS) clusters across multiple AWS accounts. Pods need fine-grained AWS Identity and Access Management (IAM) permissions without managing OpenID Connect (OIDC) providers per cluster. Which solution minimizes operational overhead?',
    options: [
      'Attach a broad IAM role to every Amazon Elastic Compute Cloud (EC2) worker node.',
      'Configure IAM Roles for Service Accounts (IRSA) by registering an OIDC provider on all 40 clusters.',
      'Enable Amazon EKS Pod Identity on each cluster and associate IAM roles directly with Kubernetes Service Accounts.',
      'Store long-lived IAM Access Keys in Kubernetes Secrets.'
    ],
    correct: [2],
    explanation: 'Amazon EKS Pod Identity (a key SAP-C03 update) removes the need to create and manage per-cluster OpenID Connect (OIDC) identity providers, simplifying multi-cluster IAM role mapping.',
    trap: 'IRSA requires OIDC configuration per cluster; EKS Pod Identity is the modern low-overhead choice.'
  },
  {
    id: 'q3', domain: 1, multi: true,
    stem: 'An organization uses AWS Transit Gateway (TGW) to connect 25 spoke Virtual Private Clouds (VPCs) to an on-premises data center over AWS Direct Connect (DX). All east-west traffic between VPCs must be inspected by a stateful third-party firewall appliance with symmetric routing. Which TWO actions are required?',
    options: [
      'Deploy the firewall appliances behind a Gateway Load Balancer (GWLB) in a dedicated Inspection VPC.',
      'Enable Appliance Mode on the AWS Transit Gateway (TGW) attachment for the Inspection VPC.',
      'Configure VPC Peering between all 25 spoke VPCs.',
      'Use an Application Load Balancer (ALB) in front of the stateful firewall appliances.',
      'Route all traffic through an Internet Gateway (IGW).'
    ],
    correct: [0, 1],
    explanation: 'Gateway Load Balancer (GWLB) transparently scales virtual appliances, and enabling Appliance Mode on the TGW attachment keeps return traffic in the same Availability Zone (AZ) for stateful inspection.',
    trap: 'Without Appliance Mode, asymmetric cross-AZ routing drops stateful firewall packets.'
  },
  {
    id: 'q4', domain: 1, multi: false,
    stem: 'An enterprise has a hybrid network connected via AWS Direct Connect (DX). Applications inside an Amazon Virtual Private Cloud (VPC) must resolve internal on-premises Domain Name System (DNS) names (`corp.internal`), and on-premises servers must resolve Amazon Route 53 Private Hosted Zone names (`aws.internal`). Which architecture is MOST operationally efficient?',
    options: [
      'Deploy self-managed BIND DNS servers on Amazon Elastic Compute Cloud (EC2) instances in every VPC.',
      'Configure Amazon Route 53 Resolver Inbound and Outbound Endpoints in a central Shared Services VPC with forwarding rules shared via AWS Resource Access Manager (RAM).',
      'Use static host files managed by AWS Systems Manager.',
      'Enable DNS Hostnames on the VPC and use a Public Hosted Zone.'
    ],
    correct: [1],
    explanation: 'Amazon Route 53 Resolver Inbound Endpoints accept DNS queries from on-premises, Outbound Endpoints forward queries to on-premises DNS, and forwarding rules share cleanly across accounts via AWS Resource Access Manager (RAM).',
    trap: 'Do not deploy self-managed DNS servers on EC2 when Route 53 Resolver handles hybrid DNS natively.'
  },
  {
    id: 'q5', domain: 1, multi: false,
    stem: 'A SaaS provider runs an internal Application Programming Interface (API) inside its Virtual Private Cloud (VPC) and wants 200 enterprise customers to consume it privately from their own AWS VPCs, even though several customers have overlapping Classless Inter-Domain Routing (CIDR) blocks (`10.0.0.0/16`). Which connectivity option should the provider use?',
    options: [
      'AWS Transit Gateway (TGW) connecting all 200 customer VPCs.',
      'VPC Peering from the provider VPC to each customer VPC.',
      'AWS PrivateLink powered by a Network Load Balancer (NLB) and VPC Endpoint Services.',
      'AWS Site-to-Site Virtual Private Network (VPN) tunnels to each customer.'
    ],
    correct: [2],
    explanation: 'AWS PrivateLink (using a Network Load Balancer [NLB] and VPC Endpoint Services) exposes an internal service privately via Interface Endpoints without requiring unique non-overlapping CIDR blocks.',
    trap: 'Both VPC Peering and Transit Gateway fail when connecting VPCs with overlapping CIDR ranges.'
  },
  {
    id: 'q6', domain: 1, multi: false,
    stem: 'An enterprise is connecting its on-premises data center to 15 Virtual Private Clouds (VPCs) across two AWS Regions using AWS Direct Connect (DX) and AWS Transit Gateway (TGW). Which Direct Connect Virtual Interface (VIF) type should be configured on the DX Gateway?',
    options: [
      'Public Virtual Interface (Public VIF)',
      'Private Virtual Interface (Private VIF) directly to each VPC',
      'Transit Virtual Interface (Transit VIF)',
      'Hosted Public Virtual Interface'
    ],
    correct: [2],
    explanation: 'A Transit Virtual Interface (Transit VIF) connects AWS Direct Connect (DX) via a Direct Connect Gateway to one or more AWS Transit Gateways (TGWs), scaling cleanly across dozens of VPCs and Regions.',
    trap: 'A Private VIF connects to a Virtual Private Gateway (VGW) of a single VPC—not a Transit Gateway.'
  },
  {
    id: 'q7', domain: 1, multi: false,
    stem: 'An e-commerce company experiences sudden 20x traffic spikes during flash sales. Its AWS Lambda functions write order events to Amazon Relational Database Service (RDS) for PostgreSQL, exhausting database connection limits and causing timeouts. What is the MOST scalable, low-overhead fix?',
    options: [
      'Increase the AWS Lambda reserved concurrency to 10,000.',
      'Insert Amazon Simple Queue Service (SQS) or Amazon RDS Proxy between AWS Lambda and Amazon RDS.',
      'Replace Amazon RDS with Amazon Redshift for Online Transaction Processing (OLTP).',
      'Move AWS Lambda inside a public subnet.'
    ],
    correct: [1],
    explanation: 'Amazon RDS Proxy pools and shares database connections for serverless AWS Lambda spikes, and/or Amazon Simple Queue Service (SQS) buffers burst writes.',
    trap: 'Raising Lambda concurrency without connection pooling makes database connection exhaustion worse.'
  },
  {
    id: 'q8', domain: 1, multi: false,
    stem: 'A multi-agent Generative Artificial Intelligence (GenAI) workflow built on Amazon Bedrock needs to look up real-time customer order status from an internal microservices Application Programming Interface (API) before drafting a reply. Which managed Amazon Bedrock capability orchestrates multi-step API calls?',
    options: [
      'Amazon Bedrock Model Evaluation',
      'Agents for Amazon Bedrock paired with AWS Lambda action groups',
      'Amazon Bedrock Provisioned Throughput',
      'Amazon Comprehend custom entity recognition'
    ],
    correct: [1],
    explanation: 'Agents for Amazon Bedrock plan multi-step tasks and invoke external APIs or databases securely via AWS Lambda action groups using OpenAPI schemas.',
    trap: 'Knowledge Bases handle static RAG document retrieval; Agents handle multi-step tool/API execution.'
  },
  {
    id: 'q9', domain: 1, multi: false,
    stem: 'A platform team uses AWS Organizations with 60 accounts. They want to share a central AWS Transit Gateway (TGW) and specific private subnets from a Network Account to workload accounts without duplicating network infrastructure. Which service enables this?',
    options: [
      'AWS Control Tower Account Factory only',
      'AWS Resource Access Manager (RAM)',
      'AWS Service Catalog',
      'AWS CloudFormation StackSets'
    ],
    correct: [1],
    explanation: 'AWS Resource Access Manager (RAM) securely shares resources such as AWS Transit Gateways, VPC subnets, and Route 53 Resolver rules across accounts inside AWS Organizations.',
    trap: 'Do not confuse sharing existing live network resources (RAM) with provisioning templates across accounts (StackSets).'
  },
  {
    id: 'q10', domain: 1, multi: false,
    stem: 'A high-frequency telemetry platform ingests 500,000 events per second from Internet-facing clients, requires Apache Kafka API compatibility, and needs zero-management broker scaling. Which service should the architect select?',
    options: [
      'Amazon Simple Notification Service (SNS)',
      'Amazon Managed Streaming for Apache Kafka (MSK) Serverless',
      'Self-managed Apache Kafka on Amazon EC2 instances',
      'Amazon Simple Queue Service (SQS) First-In, First-Out (FIFO) queue'
    ],
    correct: [1],
    explanation: 'Amazon Managed Streaming for Apache Kafka (MSK) Serverless provides full Apache Kafka protocol compatibility with automatic capacity scaling and zero cluster sizing management.',
    trap: 'SQS FIFO has throughput limits and does not expose Apache Kafka consumer-group semantics.'
  },
  {
    id: 'q11', domain: 1, multi: false,
    stem: 'A media company delivers 4K video-on-demand globally from Amazon Simple Storage Service (S3) via Amazon CloudFront. Viewers in certain regions experience high latency because requests miss cache and hit the single S3 origin. Which TWO features improve cache-hit ratio and origin shielding?',
    options: [
      'Enable Amazon CloudFront Origin Shield in the Region closest to the S3 bucket.',
      'Normalize or minimize unnecessary query strings and HTTP headers in the CloudFront Cache Policy.',
      'Replace Amazon CloudFront with an Application Load Balancer (ALB).',
      'Disable Time to Live (TTL) caching on all CloudFront behaviors.',
      'Store video segments in Amazon Elastic Block Store (EBS).'
    ],
    correct: [0, 1],
    explanation: 'Origin Shield adds a centralized caching layer reducing origin load, and stripping unused query strings/headers in the Cache Policy prevents cache fragmentation.',
    trap: 'Forwarding all headers and query strings destroys CloudFront cache-hit ratios.'
  },
  {
    id: 'q12', domain: 1, multi: false,
    stem: 'An enterprise runs latency-sensitive financial trading APIs that require static Anycast IP addresses and automatic TCP/UDP traffic routing to the closest healthy AWS Region over the AWS global backbone. Which service satisfies this?',
    options: [
      'Amazon Route 53 Geolocation routing with Elastic IP addresses',
      'AWS Global Accelerator',
      'Amazon CloudFront with WebSocket support',
      'Network Load Balancer (NLB) in a single Region'
    ],
    correct: [1],
    explanation: 'AWS Global Accelerator provides two static Anycast IP addresses and routes TCP/UDP traffic over the AWS global edge network directly to the nearest healthy Regional endpoint with instant failover (no DNS caching delay).',
    trap: 'CloudFront is for HTTP/HTTPS caching; Global Accelerator is for Anycast static IPs and non-HTTP/low-latency TCP/UDP.'
  },
  {
    id: 'q13', domain: 1, multi: false,
    stem: 'A team deploys microservices using AWS Lambda. One function loads a 1.5 GB Machine Learning (ML) inference library and suffers 8-second cold starts during traffic bursts. Which optimization reduces cold-start latency with minimal code rewrite?',
    options: [
      'Increase the AWS Lambda timeout to 15 minutes.',
      'Use AWS Lambda SnapStart (for Java/Python/.NET) or Provisioned Concurrency with container images cached in Amazon Elastic Container Registry (ECR).',
      'Decrease AWS Lambda memory to 128 MB.',
      'Trigger the function via Amazon EventBridge every 5 minutes without changing concurrency.'
    ],
    correct: [1],
    explanation: 'Provisioned Concurrency keeps execution environments initialized ahead of bursts (and SnapStart snapshots initialized memory for supported runtimes). Increasing memory also allocates proportionally more CPU.',
    trap: 'EventBridge pinging only warms 1 instance—not concurrent burst instances.'
  },
  {
    id: 'q14', domain: 1, multi: false,
    stem: 'An HPC (High-Performance Computing) genomics workload requires a POSIX-compliant shared file system capable of hundreds of gigabytes per second of throughput and sub-millisecond latencies directly integrated with an Amazon Simple Storage Service (S3) data lake. Which storage service should the architect choose?',
    options: [
      'Amazon Elastic Block Store (EBS) io2 Block Express',
      'Amazon FSx for Lustre',
      'Amazon Elastic File System (EFS) One Zone',
      'Amazon S3 mounted via FUSE on EC2'
    ],
    correct: [1],
    explanation: 'Amazon FSx for Lustre delivers sub-millisecond, high-throughput POSIX storage for High-Performance Computing (HPC) and integrates natively with Amazon S3 repositories.',
    trap: 'EBS is block storage for a single instance (or limited Multi-Attach); EFS cannot match FSx for Lustre HPC throughput.'
  },
  {
    id: 'q15', domain: 1, multi: false,
    stem: 'A multi-tenant application uses Amazon DynamoDB. Tenant isolation is strict, and queries frequently filter by `tenant_id` and sort by `created_at`, plus a secondary access pattern looks up items by `invoice_number`. What is the MOST efficient DynamoDB schema design?',
    options: [
      'Create a separate DynamoDB table for every tenant.',
      'Use a single table with `tenant_id` as the Partition Key, `created_at` as the Sort Key, and a Global Secondary Index (GSI) on `invoice_number`.',
      'Store all items in Amazon S3 and run Amazon Athena for real-time sub-10ms lookups.',
      'Use `created_at` as the Partition Key and `Scan` operations for every tenant.'
    ],
    correct: [1],
    explanation: 'Using `tenant_id` as the Partition Key distributes tenant data and avoids hot partitions (when combined with sufficient tenant cardinality), while a Global Secondary Index (GSI) supports alternate lookup keys like `invoice_number`.',
    trap: 'Never use `Scan` or timestamp-only Partition Keys in high-throughput DynamoDB designs.'
  },
  {
    id: 'q16', domain: 1, multi: false,
    stem: 'An architect designs an asynchronous order-processing pipeline where one `OrderPlaced` event must simultaneously trigger three independent downstream consumers: Inventory (Amazon ECS), Billing (AWS Lambda), and Analytics (Amazon Kinesis Data Firehose), with filtering so Billing only receives orders over $100. Which pattern is BEST?',
    options: [
      'Have the producer invoke all three services synchronously over HTTPS.',
      'Publish the event to Amazon Simple Notification Service (SNS) with subscription filter policies or Amazon EventBridge routing to Amazon SQS queues and targets.',
      'Write the event to an Amazon EBS volume shared across all three consumers.',
      'Use a single Amazon SQS queue polled by all three different consumers.'
    ],
    correct: [1],
    explanation: 'Fan-out via Amazon SNS (with subscription filter policies) or Amazon EventBridge decouples producers from consumers and delivers filtered events independently to SQS queues, Lambda, and Firehose.',
    trap: 'A single SQS queue delivers each message to only ONE consumer—it cannot fan out to three distinct services.'
  },
  {
    id: 'q17', domain: 1, multi: false,
    stem: 'A legacy Windows .NET application requires a shared Server Message Block (SMB) file system supporting Microsoft Active Directory integration, NTFS permissions, and Multi-Availability Zone (AZ) failover. Which service fits?',
    options: [
      'Amazon Elastic File System (EFS)',
      'Amazon FSx for Windows File Server',
      'Amazon Simple Storage Service (S3) File Gateway',
      'Amazon EBS Multi-Attach'
    ],
    correct: [1],
    explanation: 'Amazon FSx for Windows File Server provides native Server Message Block (SMB), Active Directory integration, NTFS ACLs, and Multi-AZ high availability.',
    trap: 'Amazon EFS supports Network File System (NFS) for Linux—not Windows SMB/NTFS.'
  },
  {
    id: 'q18', domain: 1, multi: false,
    stem: 'A company uses Amazon Elastic Container Service (ECS) on AWS Fargate behind an Application Load Balancer (ALB). A new microservice uses gRPC over HTTP/2 and needs end-to-end HTTP/2 routing without EC2 host management. What should the architect configure?',
    options: [
      'Configure an ALB with HTTPS listener and gRPC target group protocol version pointing to ECS Fargate tasks.',
      'Switch to Classic Load Balancer.',
      'Run HAProxy manually on Amazon EC2 instances.',
      'Use Amazon S3 static website hosting.'
    ],
    correct: [0],
    explanation: 'Application Load Balancer (ALB) natively supports HTTP/2 and gRPC target routing directly to AWS Fargate tasks via IP target mode.',
    trap: 'Classic Load Balancer is deprecated and lacks native gRPC support.'
  },
  {
    id: 'q19', domain: 1, multi: false,
    stem: 'An enterprise runs a global web application with Amazon CloudFront in front of an Application Load Balancer (ALB). During a regional marketing event, users submit personalization headers (`X-User-Tier`) that should be evaluated at the edge to rewrite request paths with sub-millisecond execution and lowest cost. Which edge compute option fits BEST?',
    options: [
      'CloudFront Functions',
      'AWS Lambda@Edge',
      'Amazon EC2 in every AWS Region',
      'AWS Fargate tasks'
    ],
    correct: [0],
    explanation: 'CloudFront Functions run lightweight JavaScript at all edge locations in sub-millisecond time at ~1/6th the cost of Lambda@Edge—ideal for header inspection and URL rewrites.',
    trap: 'Use Lambda@Edge only when you need network calls, larger memory, or origin-response body manipulation.'
  },

  // ===================== DOMAIN 2: SECURITY, COMPLIANCE & GOVERNANCE (19 QUESTIONS) =====================
  {
    id: 'q20', domain: 2, multi: false,
    stem: 'A developer in a member account of AWS Organizations has `AdministratorAccess` attached to their AWS Identity and Access Management (IAM) role, but an Organizational Unit (OU) Service Control Policy (SCP) explicitly denies `s3:DeleteBucket`. What happens when the developer attempts to delete an Amazon Simple Storage Service (S3) bucket?',
    options: [
      'The action succeeds because AdministratorAccess grants full permissions.',
      'The action is denied because an explicit deny in an SCP overrides any IAM allow.',
      'The action succeeds only if the S3 bucket policy allows the developer.',
      'The action is denied only if the developer is in the Management Account.'
    ],
    correct: [1],
    explanation: 'In AWS IAM policy evaluation, an Explicit Deny at any layer (including Service Control Policies [SCPs]) ALWAYS overrides an Allow in member accounts.',
    trap: 'SCPs act as guardrails and cannot be overridden by AdministratorAccess in member accounts.'
  },
  {
    id: 'q21', domain: 2, multi: false,
    stem: 'An architect must serve private static assets from an Amazon Simple Storage Service (S3) bucket encrypted with an AWS Key Management Service (KMS) Customer Managed Key (CMK) through Amazon CloudFront. Direct S3 URLs must be blocked. Which configuration works securely?',
    options: [
      'Configure CloudFront Origin Access Control (OAC), update the S3 bucket policy for CloudFront, and grant `kms:Decrypt` to CloudFront in the KMS key policy.',
      'Configure legacy Origin Access Identity (OAI) and enable S3 Server-Side Encryption with KMS.',
      'Make the S3 bucket public and restrict access using AWS Web Application Firewall (WAF).',
      'Place a Network Load Balancer (NLB) in front of the S3 bucket.'
    ],
    correct: [0],
    explanation: 'Origin Access Control (OAC) supports AWS KMS Customer Managed Keys (CMKs), whereas legacy Origin Access Identity (OAI) does not.',
    trap: 'Legacy OAI fails with KMS CMK-encrypted S3 objects—always choose OAC.'
  },
  {
    id: 'q22', domain: 2, multi: false,
    stem: 'A healthcare company must store cryptographic keys in single-tenant dedicated hardware validated to FIPS 140-3 Level 3, retaining exclusive control over the hardware key store. Which service satisfies this requirement?',
    options: [
      'AWS Key Management Service (KMS) with AWS-managed keys',
      'AWS CloudHSM (Hardware Security Module)',
      'AWS Secrets Manager with automatic rotation',
      'AWS Systems Manager Parameter Store SecureString'
    ],
    correct: [1],
    explanation: 'AWS CloudHSM provides dedicated, single-tenant Hardware Security Modules (HSMs) validated to FIPS 140-3 Level 3.',
    trap: 'Standard AWS KMS uses multi-tenant HSMs; pick CloudHSM only when single-tenant hardware is explicitly mandated.'
  },
  {
    id: 'q23', domain: 2, multi: false,
    stem: 'A security architect wants to ensure that NO Amazon S3 bucket anywhere in an AWS Organization can ever be accessed by an external AWS account outside the Organization, even if a developer misconfigures a bucket policy. Which governance control enforces this across all member accounts?',
    options: [
      'An IAM Permissions Boundary attached to all developers.',
      'A Resource Control Policy (RCP) in AWS Organizations denying external `aws:PrincipalOrgID` access on S3 resources.',
      'An Amazon Macie classification job.',
      'An AWS CloudTrail organization trail.'
    ],
    correct: [1],
    explanation: 'Resource Control Policies (RCPs) in AWS Organizations enforce organization-wide maximum permissions on resources (such as S3 buckets) regardless of who calls them.',
    trap: 'SCPs govern IAM principals inside your Organization; RCPs govern access to your resources from any principal.'
  },
  {
    id: 'q24', domain: 2, multi: false,
    stem: 'A company with 80 AWS accounts wants all engineers to sign in using their corporate Okta Identity Provider (IdP) via Security Assertion Markup Language (SAML) 2.0 and receive temporary permissions aligned to their project tags without managing IAM users in every account. What should the architect deploy?',
    options: [
      'Create IAM users in every member account with synchronized passwords.',
      'Enable AWS IAM Identity Center (formerly AWS Single Sign-On [SSO]) integrated with Okta and configure Permission Sets using Attribute-Based Access Control (ABAC).',
      'Create a single shared root user credential for each Organizational Unit (OU).',
      'Deploy an Amazon Cognito User Pool for AWS Management Console access.'
    ],
    correct: [1],
    explanation: 'AWS IAM Identity Center integrates centrally with SAML 2.0 IdPs like Okta and propagates Attribute-Based Access Control (ABAC) session tags across all AWS Organizations accounts.',
    trap: 'Amazon Cognito is for end-user application authentication, not workforce AWS Console/CLI access.'
  },
  {
    id: 'q25', domain: 2, multi: false,
    stem: 'A DevSecOps team allows product teams to create their own IAM roles for microservices, but wants to guarantee that NO role created by a product team can ever escalate its own privileges or modify AWS CloudTrail—even if the team attaches `AdministratorAccess`. Which IAM feature enforces this?',
    options: [
      'IAM Permissions Boundaries required via an IAM policy condition (`iam:PermissionsBoundary`) on role creation',
      'IAM Access Analyzer only',
      'Amazon Inspector',
      'AWS Shield Standard'
    ],
    correct: [0],
    explanation: 'An IAM Permissions Boundary sets the maximum effective permissions a role can have, and forcing developers to attach that boundary when creating roles prevents privilege escalation.',
    trap: 'Access Analyzer detects overly permissive policies after the fact; Permissions Boundaries cap them up front.'
  },
  {
    id: 'q26', domain: 2, multi: false,
    stem: 'A global web application sits behind Amazon CloudFront and an Application Load Balancer (ALB). Attackers are bypassing CloudFront by sending HTTP floods directly to the ALB public IP address. Which TWO controls close this bypass?',
    options: [
      'Add a secret custom HTTP header in CloudFront Origin Custom Headers and configure an ALB listener rule to forward only requests matching that header.',
      'Restrict the ALB Security Group inbound rules to the CloudFront AWS-managed Prefix List (`com.amazonaws.global.cloudfront.origin-facing`).',
      'Enable AWS Shield Standard on the VPC Subnet.',
      'Move the ALB into a private subnet with no Internet Gateway (IGW) and no CloudFront VPC Origin.',
      'Turn off HTTPS on the ALB.'
    ],
    correct: [0, 1],
    explanation: 'Restricting the ALB Security Group to the CloudFront managed prefix list blocks direct IP traffic at the network layer, and a custom secret header (rotated via AWS Secrets Manager) prevents other CloudFront distributions from hitting your ALB.',
    trap: 'Security Group prefix list alone still allows another attacker-owned CloudFront distribution to hit your ALB unless you also check a custom header or use CloudFront VPC Origins.'
  },
  {
    id: 'q27', domain: 2, multi: false,
    stem: 'A multi-Region application replicates terabytes of encrypted snapshots from `us-east-1` to `eu-west-1`. The security team requires using the exact same Key ID across Regions so applications do not need key-mapping logic during failover. Which AWS KMS feature should be used?',
    options: [
      'AWS KMS Multi-Region Keys',
      'AWS-managed keys (`aws/ebs`)',
      'AWS KMS Asymmetric RSA keys only',
      'Client-side encryption with hardcoded keys'
    ],
    correct: [0],
    explanation: 'AWS KMS Multi-Region Keys share the same key ID and key material across Regions, allowing data encrypted in one Region to be decrypted in another without re-encryption.',
    trap: 'Standard KMS Customer Managed Keys are strictly single-Region.'
  },
  {
    id: 'q28', domain: 2, multi: true,
    stem: 'A regulated enterprise uses AWS Organizations. The Security Team wants centralized threat detection across all accounts, centralized compliance aggregation, and tamper-proof audit logs stored in a dedicated Log Archive account. Which TWO configurations follow AWS best practices?',
    options: [
      'Designate a dedicated Security Tooling account as the Delegated Administrator for Amazon GuardDuty and AWS Security Hub.',
      'Enable an Organization Trail in AWS CloudTrail delivering logs to an encrypted Amazon S3 bucket in the Log Archive account with S3 Object Lock.',
      'Run all GuardDuty and Security Hub consoles inside the Organizations Management Account.',
      'Allow member account administrators to disable CloudTrail locally.',
      'Store all CloudTrail logs inside each member account indefinitely.'
    ],
    correct: [0, 1],
    explanation: 'Delegating security administration to a Security Tooling account keeps the Management Account minimal, and an Organization Trail with S3 Object Lock in a Log Archive account guarantees immutable audit logs.',
    trap: 'Never centralize operational workloads or day-to-day security consoles inside the Management Account.'
  },
  {
    id: 'q29', domain: 2, multi: false,
    stem: 'A company stores sensitive customer records in Amazon S3 and needs to automatically discover whether any buckets unexpectedly contain credit card numbers, Social Security Numbers, or unencrypted Personally Identifiable Information (PII). Which AWS service provides automated PII discovery?',
    options: [
      'Amazon Macie',
      'Amazon GuardDuty',
      'AWS Shield Advanced',
      'AWS Artifact'
    ],
    correct: [0],
    explanation: 'Amazon Macie uses Machine Learning and pattern matching to discover and classify sensitive data such as PII and financial data in Amazon S3.',
    trap: 'GuardDuty detects malicious threat activity; Macie discovers sensitive data inside S3.'
  },
  {
    id: 'q30', domain: 2, multi: false,
    stem: 'A public-facing Application Programming Interface (API) on Amazon API Gateway is experiencing Layer 7 SQL injection attempts and credential-stuffing bots. Which service should be attached directly to API Gateway to mitigate these attacks?',
    options: [
      'Network Access Control Lists (NACLs)',
      'AWS Web Application Firewall (WAF) with AWS Managed Rules and rate-based rules',
      'AWS Network Firewall',
      'VPC Flow Logs'
    ],
    correct: [1],
    explanation: 'AWS Web Application Firewall (WAF) integrates natively with Amazon API Gateway, CloudFront, and ALB to block Layer 7 SQL injection, XSS, and high-rate bot floods.',
    trap: 'NACLs only filter Layer 3/4 IP/port traffic and cannot inspect HTTP payloads or SQL injection.'
  },
  {
    id: 'q31', domain: 2, multi: false,
    stem: 'An enterprise must enforce uniform AWS Web Application Firewall (WAF) and AWS Shield Advanced policies automatically across 50 accounts as soon as new Application Load Balancers (ALBs) or CloudFront distributions are created. Which service centralizes this governance?',
    options: [
      'AWS Firewall Manager',
      'AWS Network Firewall only',
      'AWS Systems Manager Patch Manager',
      'Amazon Inspector'
    ],
    correct: [0],
    explanation: 'AWS Firewall Manager centrally configures and automatically applies AWS WAF, Shield Advanced, Security Groups, and AWS Network Firewall policies across all accounts in AWS Organizations.',
    trap: 'AWS WAF defines the rules; AWS Firewall Manager enforces them automatically across an entire Organization.'
  },
  {
    id: 'q32', domain: 2, multi: false,
    stem: 'An organization wants to enforce that all internal HTTPS traffic to an Application Load Balancer (ALB) supports modern Transport Layer Security (TLS 1.3) and post-quantum hybrid key exchange where supported, while renewing certificates automatically. Which service manages these certificates?',
    options: [
      'AWS Certificate Manager (ACM)',
      'AWS KMS',
      'AWS Secrets Manager',
      'Amazon Route 53'
    ],
    correct: [0],
    explanation: 'AWS Certificate Manager (ACM) provisions, deploys, and automatically renews public and private TLS certificates on ALBs and CloudFront with zero manual rotation.',
    trap: 'Do not store public TLS certificates for ALBs manually in Secrets Manager when ACM integrates directly.'
  },
  {
    id: 'q33', domain: 2, multi: false,
    stem: 'A workload on Amazon EC2 instances needs to access an Amazon Relational Database Service (RDS) for MySQL database. The security policy prohibits storing static database passwords in environment variables or configuration files and mandates automatic password rotation every 30 days. What is the BEST solution?',
    options: [
      'Store the password in AWS Secrets Manager with 30-day automatic rotation enabled.',
      'Store the password in Amazon S3 with Server-Side Encryption.',
      'Use an EC2 User Data script to hardcode the password.',
      'Use AWS Systems Manager Parameter Store Standard tier (which has built-in RDS rotation).'
    ],
    correct: [0],
    explanation: 'AWS Secrets Manager provides native, zero-code automatic credential rotation for Amazon RDS databases using Lambda rotation functions.',
    trap: 'SSM Parameter Store does NOT have built-in automatic RDS password rotation.'
  },
  {
    id: 'q34', domain: 2, multi: false,
    stem: 'An organization must share an internal compliance report (SOC 2 and ISO 27001 certifications for AWS infrastructure) with its external auditors. Where can the architect download official AWS compliance reports?',
    options: [
      'AWS Artifact',
      'AWS Trusted Advisor',
      'AWS Security Hub',
      'AWS Config'
    ],
    correct: [0],
    explanation: 'AWS Artifact is the self-service portal for on-demand access to AWS security and compliance reports (SOC, PCI, ISO) and online agreements (BAA).',
    trap: 'Trusted Advisor checks your account configuration; AWS Artifact provides AWS third-party audit reports.'
  },
  {
    id: 'q35', domain: 2, multi: false,
    stem: 'An engineer needs to inspect outbound HTTPS traffic from private subnets to external SaaS domains and block connections to any domain not on an explicit allowlist using Server Name Indication (SNI) filtering. Which service provides stateful FQDN filtering inside a VPC?',
    options: [
      'Security Groups',
      'Network Access Control Lists (NACLs)',
      'AWS Network Firewall',
      'Internet Gateway (IGW)'
    ],
    correct: [2],
    explanation: 'AWS Network Firewall supports stateful Layer 7 inspection including Fully Qualified Domain Name (FQDN) and SNI allowlisting/denylisting.',
    trap: 'Security Groups and NACLs only filter by IP/CIDR and port—they cannot filter by domain name.'
  },
  {
    id: 'q36', domain: 2, multi: false,
    stem: 'A developer creates an Amazon S3 bucket policy allowing Account B (`111122223333`) to read objects. Account B has an IAM role with NO S3 permissions attached yet. When a user assumes that IAM role in Account B, can they read from the bucket in Account A?',
    options: [
      'Yes, because the resource-based S3 bucket policy grants access.',
      'No, because for cross-account access, BOTH Account A’s resource policy AND Account B’s IAM identity policy must allow the action.',
      'Yes, as long as both accounts are in different AWS Organizations.',
      'No, cross-account S3 access is never possible without VPC Peering.'
    ],
    correct: [1],
    explanation: 'For cross-account access, the IAM principal in the calling account must have an identity-based allow AND the resource policy in the target account must allow that principal (unless using IAM Identity Center/same-account logic).',
    trap: 'Within the SAME account, either identity OR resource policy is enough; ACROSS accounts, BOTH must allow.'
  },
  {
    id: 'q37', domain: 2, multi: false,
    stem: 'A security team wants to prevent any Amazon EC2 instance from accessing the legacy Instance Metadata Service Version 1 (IMDSv1) to mitigate Server-Side Request Forgery (SSRF) risks across an entire AWS Organization. Which combination enforces IMDSv2?',
    options: [
      'Attach a Service Control Policy (SCP) denying `ec2:RunInstances` unless `ec2:MetadataHttpTokens` equals `required`.',
      'Block port 80 in the VPC Network ACL.',
      'Disable Elastic Network Interfaces (ENIs) on all instances.',
      'Remove all Security Groups from the instances.'
    ],
    correct: [0],
    explanation: 'Using an Organization Service Control Policy (SCP) with the condition `ec2:MetadataHttpTokens: required` guarantees every newly launched EC2 instance enforces session-oriented IMDSv2.',
    trap: 'Blocking port 80 in a NACL does not block link-local `169.254.169.254` metadata traffic inside the host.'
  },
  {
    id: 'q38', domain: 2, multi: false,
    stem: 'An organization wants to enforce PCI-DSS (Payment Card Industry Data Security Standard) compliance by strictly isolating cardholder data workloads from general corporate workloads while keeping audit logging centralized. Which account structure is RECOMMENDED?',
    options: [
      'Place all production, dev, and PCI-DSS workloads in one AWS account separated by VPCs.',
      'Place PCI-DSS workloads in a dedicated Organizational Unit (OU) and separate AWS accounts with strict Service Control Policies (SCPs) and AWS Control Tower.',
      'Run PCI-DSS workloads inside the AWS Organizations Management Account.',
      'Use IAM groups inside a single account to separate PCI-DSS resources.'
    ],
    correct: [1],
    explanation: 'Dedicated AWS accounts inside a governed PCI-DSS Organizational Unit (OU) provide the strongest security, blast-radius, and audit-scope isolation.',
    trap: 'A single account with multiple VPCs shares account-level IAM/API limits and complicates PCI-DSS audit boundaries.'
  },

  // ===================== DOMAIN 3: COST OPTIMIZATION (11 QUESTIONS) =====================
  {
    id: 'q39', domain: 3, multi: false,
    stem: 'A data-analytics workload in private subnets transfers 80 TB/month to and from Amazon Simple Storage Service (S3). The monthly AWS bill shows high Network Address Translation (NAT) Gateway data processing charges. What is the MOST cost-effective fix?',
    options: [
      'Move instances into public subnets with Elastic IP addresses.',
      'Create an Amazon S3 Gateway VPC Endpoint and update private subnet route tables.',
      'Create an Interface VPC Endpoint (AWS PrivateLink) for Amazon S3.',
      'Purchase a Compute Savings Plan for the NAT Gateway.'
    ],
    correct: [1],
    explanation: 'A Virtual Private Cloud (VPC) Gateway Endpoint for Amazon S3 (and DynamoDB) is completely FREE, eliminating NAT Gateway data processing charges ($0.045/GB).',
    trap: 'Interface Endpoints charge hourly + per-GB fees; Gateway Endpoints for S3 and DynamoDB are free.'
  },
  {
    id: 'q40', domain: 3, multi: false,
    stem: 'A Senior Architect is containerizing a steady-state workload from Amazon EC2 instances to AWS Fargate over the next 6 months and wants maximum compute discounts immediately without losing flexibility during migration. Which purchasing option is BEST?',
    options: [
      'Standard EC2 Reserved Instances (RIs)',
      'Compute Savings Plans (SPs)',
      'EC2 Spot Instances',
      'Dedicated Hosts'
    ],
    correct: [1],
    explanation: 'Compute Savings Plans (SPs) automatically apply across Amazon EC2, AWS Fargate, and AWS Lambda across Regions and instance families.',
    trap: 'Standard EC2 Reserved Instances do not cover AWS Fargate.'
  },
  {
    id: 'q41', domain: 3, multi: false,
    stem: 'An application stores 500 TB of medical research images in Amazon S3. Access patterns are highly unpredictable—some old images are suddenly accessed heavily while new ones are rarely touched. Which S3 storage class minimizes cost with ZERO retrieval fees?',
    options: [
      'Amazon S3 Standard-Infrequent Access (Standard-IA)',
      'Amazon S3 Glacier Flexible Retrieval',
      'Amazon S3 Intelligent-Tiering',
      'Amazon S3 One Zone-IA'
    ],
    correct: [2],
    explanation: 'Amazon S3 Intelligent-Tiering automatically moves objects between access tiers based on changing access patterns with zero retrieval fees.',
    trap: 'Standard-IA and Glacier charge per-GB retrieval fees, which spike costs when access is unpredictable.'
  },
  {
    id: 'q42', domain: 3, multi: false,
    stem: 'A FinOps (Cloud Financial Operations) team needs line-item hourly cost and usage data broken down by AWS resource IDs and cost-allocation tags to query with SQL in Amazon Athena. Which data source should they enable?',
    options: [
      'AWS Budgets',
      'AWS Cost and Usage Report (CUR) delivered to Amazon S3',
      'AWS Trusted Advisor',
      'Amazon CloudWatch Billing Metrics'
    ],
    correct: [1],
    explanation: 'The AWS Cost and Usage Report (CUR) provides the most granular resource-level billing dataset and integrates directly with Amazon Athena.',
    trap: 'AWS Budgets and Cost Explorer do not export raw SQL-queryable hourly resource-level line items.'
  },
  {
    id: 'q43', domain: 3, multi: false,
    stem: 'A batch video-transcoding pipeline runs on Amazon EC2 using stateless workers that checkpoint progress to Amazon S3 every 60 seconds. Workloads can tolerate occasional interruptions. Which compute strategy delivers up to 90% cost savings?',
    options: [
      'Amazon EC2 Auto Scaling Group using Spot Instances across multiple instance types and Availability Zones with Capacity Optimized allocation strategy',
      'Amazon EC2 Dedicated Instances',
      'On-Demand EC2 instances in a single Availability Zone',
      '3-Year All Upfront Zonal Reserved Instances'
    ],
    correct: [0],
    explanation: 'Using EC2 Spot Instances diversified across multiple instance families/AZs with the Capacity Optimized allocation strategy achieves maximum savings with minimal interruption risk.',
    trap: 'Never lock stateless, interruptible batch jobs into 3-year RIs or Dedicated Instances.'
  },
  {
    id: 'q44', domain: 3, multi: false,
    stem: 'An enterprise runs 200 Linux containerized microservices on Amazon EKS using x86 (`m6i`) nodes. Performance testing shows the applications compile cleanly for ARM64. How can the architect immediately improve price-performance by up to 40%?',
    options: [
      'Migrate EKS node groups to AWS Graviton-based instances (e.g., `m7g`) using multi-architecture container images.',
      'Upgrade all nodes to `m6i.metal` bare-metal instances.',
      'Move all pods to AWS Lambda.',
      'Disable Kubernetes horizontal pod autoscaling.'
    ],
    correct: [0],
    explanation: 'AWS Graviton (ARM64) processors offer up to 40% better price-performance over comparable x86 instances for Linux containers and managed services (RDS, ElastiCache, Fargate).',
    trap: 'Multi-arch container images in Amazon ECR allow seamless rollouts to Graviton nodes.'
  },
  {
    id: 'q45', domain: 3, multi: false,
    stem: 'A company stores 100 TB of regulatory audit logs in Amazon S3 that are written once, read rarely during the first 30 days, and then must be retained for 7 years with 12-hour restore tolerance. Which S3 Lifecycle rule minimizes total cost?',
    options: [
      'Keep everything in S3 Standard for 7 years.',
      'Transition from S3 Standard to S3 Glacier Deep Archive after 30 days and expire after 7 years.',
      'Transition to S3 One Zone-IA indefinitely.',
      'Enable S3 Cross-Region Replication to 3 Regions.'
    ],
    correct: [1],
    explanation: 'Because the access schedule is strictly predictable and 12-hour retrieval after 30 days is acceptable, S3 Glacier Deep Archive provides the lowest possible storage cost (~$0.00099/GB/month).',
    trap: 'Do not use S3 One Zone-IA for critical 7-year regulatory archives.'
  },
  {
    id: 'q46', domain: 3, multi: false,
    stem: 'An organization wants automated right-sizing recommendations for over-provisioned Amazon EC2 instances, Amazon EBS volumes, and AWS Lambda memory settings based on historical Amazon CloudWatch utilization metrics. Which service provides ML-driven sizing recommendations?',
    options: [
      'AWS Compute Optimizer',
      'AWS Cost Anomaly Detection',
      'AWS License Manager',
      'AWS Service Catalog'
    ],
    correct: [0],
    explanation: 'AWS Compute Optimizer analyzes CloudWatch metrics to recommend optimal EC2 instance types, EBS volume configurations, ECS Fargate sizes, and Lambda memory.',
    trap: 'Cost Anomaly Detection alerts on unexpected spend spikes—it does not recommend resource right-sizing.'
  },
  {
    id: 'q47', domain: 3, multi: false,
    stem: 'A microservices architecture experiences high monthly inter-Availability Zone (AZ) data transfer charges ($0.01/GB each way) because an Application Load Balancer (ALB) evenly distributes traffic across pods in AZ-A, AZ-B, and AZ-C, which then call chatty internal services in other AZs. How can the architect reduce cross-AZ charges without sacrificing High Availability (HA)?',
    options: [
      'Delete 2 Availability Zones and run everything in 1 AZ.',
      'Enable Cross-Zone Load Balancing off on Target Groups (where applicable) and enable Kubernetes Topology Aware Routing so traffic stays within the same AZ when healthy.',
      'Route all internal traffic through a NAT Gateway.',
      'Replace internal VPC routing with public Internet Gateways.'
    ],
    correct: [1],
    explanation: 'Keeping traffic AZ-local via Topology Aware Routing / AZ-aware service discovery eliminates unnecessary cross-AZ data transfer fees while keeping multi-AZ fault tolerance.',
    trap: 'Never collapse to a single Availability Zone in production—that violates High Availability.'
  },
  {
    id: 'q48', domain: 3, multi: false,
    stem: 'An enterprise migrated 400 Amazon EBS volumes from `gp2` to `gp3`. Why does `gp3` reduce cost while improving performance predictability?',
    options: [
      '`gp3` decouples IOPS and throughput provisioning from storage capacity and costs ~20% less per GB than `gp2`.',
      '`gp3` is free for the first 100 TB.',
      '`gp3` stores data inside Amazon S3 instead of block storage.',
      '`gp3` automatically replicates across 3 AWS Regions.'
    ],
    correct: [0],
    explanation: '`gp3` provides a baseline of 3,000 Input/Output Operations Per Second (IOPS) and 125 MB/s regardless of volume size and is ~20% cheaper per GB than `gp2`, removing the need to over-provision disk size just for IOPS.',
    trap: 'With `gp2`, you had to buy larger disks just to get higher baseline IOPS.'
  },
  {
    id: 'q49', domain: 3, multi: false,
    stem: 'A company uses Amazon DynamoDB for a gaming leaderboard that experiences predictable high read traffic every evening (8 PM – 11 PM) and near-zero traffic during the day. Which DynamoDB capacity mode and optimization reduces cost?',
    options: [
      'Provisioned Capacity with DynamoDB Auto Scaling (or Scheduled Scaling) paired with Reserved Capacity for baseline.',
      'Leave DynamoDB Provisioned Capacity fixed at peak 24/7.',
      'Switch to Amazon Redshift.',
      'Store leaderboard scores in AWS CloudTrail.'
    ],
    correct: [0],
    explanation: 'When traffic patterns are predictable, Provisioned Capacity with Auto Scaling / Scheduled Scaling is significantly cheaper than On-Demand Capacity.',
    trap: 'Use DynamoDB On-Demand when traffic is unpredictable/spiky; use Provisioned + Auto Scaling when predictable.'
  },

  // ===================== DOMAIN 4: RESILIENCE, MIGRATION & BUSINESS CONTINUITY (11 QUESTIONS) =====================
  {
    id: 'q50', domain: 4, multi: false,
    stem: 'A global e-commerce platform requires a Recovery Time Objective (RTO) under 2 minutes and a Recovery Point Objective (RPO) under 5 seconds across two AWS Regions for its relational database, with minimal operational overhead. Which solution meets these targets?',
    options: [
      'Amazon RDS for PostgreSQL Multi-Availability Zone (AZ) in one Region.',
      'Amazon Aurora Global Database with a secondary Region cluster and automated failover.',
      'Nightly AWS Backup snapshots copied to a secondary Region.',
      'Self-managed PostgreSQL on Amazon EC2 with log shipping.'
    ],
    correct: [1],
    explanation: 'Amazon Aurora Global Database replicates storage across Regions in < 1 second (RPO < 5s) and promotes a secondary Region in ~1 minute (RTO < 2m).',
    trap: 'Multi-AZ is High Availability (HA) within one Region, NOT cross-Region Disaster Recovery (DR).'
  },
  {
    id: 'q51', domain: 4, multi: false,
    stem: 'An enterprise must migrate a 12 TB on-premises Oracle database to Amazon Aurora PostgreSQL with minimal downtime. Which combination of AWS tools should the architect use?',
    options: [
      'AWS Application Migration Service (MGN) only.',
      'AWS Schema Conversion Tool (SCT) followed by AWS Database Migration Service (DMS) with Change Data Capture (CDC).',
      'AWS Snowball Edge for continuous database replication.',
      'AWS DataSync to copy Oracle datafiles into Amazon Aurora.'
    ],
    correct: [1],
    explanation: 'Heterogeneous migrations (Oracle to Aurora PostgreSQL) require AWS Schema Conversion Tool (SCT) for schema/PL-SQL conversion and AWS DMS with Change Data Capture (CDC) for minimal-downtime replication.',
    trap: 'DMS alone cannot convert complex Oracle schemas and stored procedures to PostgreSQL.'
  },
  {
    id: 'q52', domain: 4, multi: false,
    stem: 'A company must migrate 150 VMware Virtual Machines (VMs) from an on-premises data center to Amazon EC2 with minimal cutover downtime and automated conversion to AWS-native instances. Which service is purpose-built for this?',
    options: [
      'AWS Application Migration Service (MGN)',
      'AWS DataSync',
      'AWS Storage Gateway',
      'AWS Transfer Family'
    ],
    correct: [0],
    explanation: 'AWS Application Migration Service (MGN) performs continuous block-level replication and non-disruptive cutover testing to Amazon EC2.',
    trap: 'AWS DataSync transfers files/objects (NFS/SMB/S3)—it does not migrate live OS Virtual Machines.'
  },
  {
    id: 'q53', domain: 4, multi: false,
    stem: 'A mission-critical SaaS application requires a Recovery Time Objective (RTO) of 3 minutes and must run a scaled-down, live copy of its compute and database tiers in a secondary Region at all times to keep costs lower than Active-Active. Which DR strategy is this?',
    options: [
      'Backup and Restore',
      'Pilot Light',
      'Warm Standby',
      'Multi-Site Active-Active'
    ],
    correct: [2],
    explanation: 'Warm Standby runs a scaled-down but fully functional environment in the DR Region, achieving minutes-level RTO at lower cost than full Active-Active.',
    trap: 'Pilot Light keeps compute turned off (10s of minutes RTO); Warm Standby keeps scaled-down compute running.'
  },
  {
    id: 'q54', domain: 4, multi: false,
    stem: 'An organization wants a unified, automated disaster recovery service for 80 on-premises and Amazon EC2 servers that continuously replicates block storage to a low-cost staging area in AWS and launches full instances only during a drill or disaster, achieving RPOs of seconds and RTOs of minutes. Which service fits?',
    options: [
      'AWS Elastic Disaster Recovery (DRS)',
      'AWS Snowball Edge',
      'AWS Backup Vault Lock alone',
      'AWS Storage Gateway Tape Gateway'
    ],
    correct: [0],
    explanation: 'AWS Elastic Disaster Recovery (DRS) continuously replicates servers into low-cost staging EBS volumes and spins up full recovery EC2 instances in minutes during failover.',
    trap: 'AWS Backup is snapshot-based (hours RPO/RTO); AWS DRS provides continuous replication (seconds RPO, minutes RTO).'
  },
  {
    id: 'q55', domain: 4, multi: false,
    stem: 'A global retail platform uses Amazon DynamoDB and requires active-active multi-Region writes so users in North America and Europe both experience single-digit millisecond local read/write latency and automatic conflict resolution. Which feature delivers this?',
    options: [
      'Amazon DynamoDB Global Tables',
      'Amazon DynamoDB Accelerator (DAX) across Regions',
      'DynamoDB On-Demand Backups copied via Lambda',
      'Amazon ElastiCache for Redis'
    ],
    correct: [0],
    explanation: 'Amazon DynamoDB Global Tables provide fully managed, multi-Region, multi-active replication with last-writer-wins conflict resolution.',
    trap: 'DAX is a single-Region in-memory cache—it does not replicate writes across Regions.'
  },
  {
    id: 'q56', domain: 4, multi: false,
    stem: 'A company needs to transfer 400 TB of on-premises Network File System (NFS) archives to Amazon S3 within 2 weeks, but only has a 100 Mbps internet connection (~1 TB/day maximum). Which migration approach finishes within the 2-week deadline?',
    options: [
      'Order multiple AWS Snowball Edge Storage Optimized devices, copy data locally, and ship them back to AWS.',
      'Run AWS DataSync over the 100 Mbps internet link.',
      'Use `aws s3 cp` from a single laptop.',
      'Enable AWS Direct Connect (takes months for fiber provisioning).'
    ],
    correct: [0],
    explanation: 'At 100 Mbps, 400 TB would take > 370 days over the wire. AWS Snowball Edge physical transfer completes well within the 2-week window.',
    trap: 'Always do the quick bandwidth math on migration questions!'
  },
  {
    id: 'q57', domain: 4, multi: false,
    stem: 'A financial institution uses AWS Backup across 30 accounts and must ensure that even a compromised administrator account CANNOT delete or alter backups for 7 years (WORM compliance). Which feature guarantees immutability?',
    options: [
      'AWS Backup Vault Lock in Compliance Mode',
      'IAM ReadOnlyAccess policy on the backup vault',
      'Amazon CloudWatch Alarms on vault deletion',
      'AWS Config rules'
    ],
    correct: [0],
    explanation: 'AWS Backup Vault Lock in Compliance Mode enforces Write-Once-Read-Many (WORM) immutability so not even the root user or AWS support can delete backups before the retention period expires.',
    trap: 'IAM policies or CloudWatch alarms cannot prevent a compromised privileged admin from deleting unprotected backups.'
  },
  {
    id: 'q58', domain: 4, multi: false,
    stem: 'An architect configures Amazon Route 53 DNS Failover between `us-east-1` and `us-west-2` for a web application. During a failover test, users continue hitting the dead `us-east-1` endpoint for 24 hours. What is the MOST likely misconfiguration?',
    options: [
      'The Route 53 record Time to Live (TTL) was set to 86,400 seconds (24 hours) instead of 60 seconds.',
      'The Application Load Balancer was deployed in two Availability Zones.',
      'HTTPS was enabled on the listener.',
      'Amazon S3 Versioning was enabled.'
    ],
    correct: [0],
    explanation: 'DNS resolvers cache records for the configured Time to Live (TTL). For fast DNS failover, keep the TTL low (e.g., 30–60 seconds).',
    trap: 'High DNS TTL values silently defeat Route 53 health-check failover!'
  },
  {
    id: 'q59', domain: 4, multi: false,
    stem: 'During a Regional outage simulation, an architect wants deterministic, real-time health checks and a single control plane to shift traffic away from an unhealthy Region without relying on database or DNS propagation race conditions. Which Route 53 capability is built for this?',
    options: [
      'Amazon Route 53 Application Recovery Controller (ARC) Readiness Checks and Routing Controls',
      'Amazon Route 53 Weighted Routing adjusted manually',
      'AWS CloudFormation Stack deletion',
      'Amazon CloudFront Origin Access Control'
    ],
    correct: [0],
    explanation: 'Amazon Route 53 Application Recovery Controller (ARC) continuously audits cross-Region readiness and uses highly available routing control clusters (data-plane clusters) to fail over safely.',
    trap: 'Standard control-plane APIs in an impaired Region may be unavailable during a failover—ARC routing controls run on a redundant multi-Region data plane.'
  },
  {
    id: 'q60', domain: 4, multi: false,
    stem: 'A legacy monolithic application is being refactored to microservices using the Strangler Fig pattern. An Application Load Balancer (ALB) sits in front of the monolith. How should the architect incrementally route `/api/v2/orders/*` to a new Amazon ECS service without breaking existing endpoints?',
    options: [
      'Add a path-based listener rule on the ALB routing `/api/v2/orders/*` to the new ECS Target Group while leaving the default rule pointed at the monolith.',
      'Rewrite the entire monolith at once in a 12-month freeze.',
      'Deploy a separate domain name for every microservice.',
      'Use a Network Load Balancer (NLB) path-routing rule.'
    ],
    correct: [0],
    explanation: 'Path-based routing on an Application Load Balancer (ALB) is the canonical AWS Strangler Fig pattern for incremental microservice extraction.',
    trap: 'Network Load Balancers (NLBs) operate at Layer 4 and cannot inspect URL paths like `/api/v2/orders/*`.'
  },

  // ===================== DOMAIN 5: OPERATIONAL EXCELLENCE & AUTOMATION (15 QUESTIONS) =====================
  {
    id: 'q61', domain: 5, multi: false,
    stem: 'A security team wants to prevent developers from deploying unencrypted Amazon EBS volumes or public Amazon S3 buckets via AWS CloudFormation BEFORE the resources are provisioned. Which feature provides this proactive prevention?',
    options: [
      'AWS Config Rules with AWS Systems Manager Automation remediation',
      'AWS CloudFormation Hooks',
      'Amazon GuardDuty malware protection',
      'AWS CloudTrail Insights'
    ],
    correct: [1],
    explanation: 'AWS CloudFormation Hooks run proactively during stack creation/update and block non-compliant resources BEFORE they are provisioned.',
    trap: 'AWS Config reacts after deployment; CloudFormation Hooks block before deployment.'
  },
  {
    id: 'q62', domain: 5, multi: false,
    stem: 'An operations team needs auditable, interactive shell access to Amazon EC2 instances in private subnets without opening inbound port 22 (Secure Shell [SSH]) or maintaining bastion hosts. Which AWS Systems Manager (SSM) capability solves this?',
    options: [
      'AWS Systems Manager Patch Manager',
      'AWS Systems Manager Session Manager',
      'AWS Systems Manager Parameter Store',
      'AWS Systems Manager Inventory'
    ],
    correct: [1],
    explanation: 'AWS Systems Manager (SSM) Session Manager provides keyless, auditable shell access over HTTPS without inbound ports or bastion hosts.',
    trap: 'SSH bastion hosts are almost always an outdated distractor.'
  },
  {
    id: 'q63', domain: 5, multi: false,
    stem: 'Whenever an engineer opens port 22 to `0.0.0.0/0` on an Amazon EC2 Security Group in any account, the security team wants it automatically revoked within seconds with minimal custom infrastructure. Which pattern is BEST?',
    options: [
      'Run an hourly cron job on an EC2 instance scanning all Security Groups.',
      'Use an AWS Config Managed Rule (`restricted-ssh`) paired with Amazon EventBridge and an AWS Systems Manager (SSM) Automation runbook.',
      'Inspect VPC Flow Logs in Amazon Athena every night.',
      'Enable Amazon Inspector continuous scanning.'
    ],
    correct: [1],
    explanation: 'AWS Config detects the non-compliant Security Group immediately and triggers an Amazon EventBridge / SSM Automation remediation runbook in seconds.',
    trap: 'Scheduled polling or nightly log queries violate real-time remediation requirements.'
  },
  {
    id: 'q64', domain: 5, multi: false,
    stem: 'A DevOps team deploys a containerized microservice on Amazon Elastic Container Service (ECS) behind an Application Load Balancer (ALB). They need to shift 10% of production traffic to the new version for 15 minutes and automatically roll back if HTTP 5xx errors spike. Which deployment strategy should they configure?',
    options: [
      'AWS CodeDeploy ECS Canary deployment (`CodeDeployDefault.ECSCanary10Percent15Minutes`) with Amazon CloudWatch Alarm rollback',
      'AWS CodeDeploy All-at-Once deployment',
      'Manual DNS weight updates in Amazon Route 53',
      'AWS CloudFormation StackSet update'
    ],
    correct: [0],
    explanation: 'AWS CodeDeploy supports native ECS Blue/Green and Canary traffic shifting on the ALB with automatic CloudWatch Alarm-triggered rollback.',
    trap: 'All-at-Once shifts 100% immediately; Canary validates a small percentage first.'
  },
  {
    id: 'q65', domain: 5, multi: false,
    stem: 'A platform engineering team manages 100 AWS accounts in AWS Organizations and must automatically deploy a baseline IAM role and AWS Config recorder to every existing account and every newly created account in two Regions. Which Infrastructure as Code (IaC) capability automates this?',
    options: [
      'Run `aws cloudformation create-stack` manually in each account.',
      'AWS CloudFormation StackSets with Service-Managed Permissions and Automatic Deployment enabled on the Organization Organizational Units (OUs).',
      'AWS Elastic Beanstalk environments per account.',
      'Amazon EC2 User Data scripts.'
    ],
    correct: [1],
    explanation: 'CloudFormation StackSets with Service-Managed Permissions and Automatic Deployment automatically provision and clean up stacks as accounts join or leave Organizational Units (OUs).',
    trap: 'Self-managed StackSets require manual IAM execution roles in every account; Service-Managed StackSets integrate natively with AWS Organizations.'
  },
  {
    id: 'q66', domain: 5, multi: false,
    stem: 'A distributed serverless application spanning Amazon API Gateway, AWS Lambda, Amazon SQS, and Amazon DynamoDB experiences intermittent 3-second latency spikes. The architect needs end-to-end request tracing and a visual service map showing exactly which downstream call is slow. Which service should be enabled?',
    options: [
      'AWS X-Ray (with active tracing enabled across API Gateway, Lambda, and AWS SDK)',
      'AWS CloudTrail data events only',
      'VPC Flow Logs',
      'AWS Trusted Advisor'
    ],
    correct: [0],
    explanation: 'AWS X-Ray traces requests end-to-end across distributed microservices and generates a service map pinpointing latency bottlenecks.',
    trap: 'CloudTrail audits API control/data plane calls for security—it does not trace application request latency.'
  },
  {
    id: 'q67', domain: 5, multi: false,
    stem: 'An operations team wants to centralize logs from 2,000 Amazon EC2 instances and AWS Lambda functions across 20 accounts and run ad-hoc regex aggregations over JSON logs without provisioning an Amazon OpenSearch cluster. Which native capability fits?',
    options: [
      'Amazon CloudWatch Logs Insights',
      'Download logs manually to Amazon S3 and grep them on EC2.',
      'AWS Systems Manager Inventory',
      'AWS Shield Advanced'
    ],
    correct: [0],
    explanation: 'Amazon CloudWatch Logs Insights is serverless, scales across huge log volumes, and supports interactive JSON parsing and aggregations.',
    trap: 'Avoid provisioning and sizing an OpenSearch cluster when CloudWatch Logs Insights meets ad-hoc log querying needs.'
  },
  {
    id: 'q68', domain: 5, multi: false,
    stem: 'A team uses AWS CloudFormation to manage production infrastructure. An engineer manually modified a Security Group in the AWS Console during an incident. How can the platform team detect the out-of-band manual change before the next deployment overwrites it?',
    options: [
      'Run AWS CloudFormation Drift Detection on the stack.',
      'Delete and recreate the stack immediately.',
      'Check Amazon Route 53 query logs.',
      'Enable Amazon Inspector.'
    ],
    correct: [0],
    explanation: 'AWS CloudFormation Drift Detection compares the current live state of stack resources against the expected template configuration.',
    trap: 'Always detect drift before blind stack updates during incident post-mortems.'
  },
  {
    id: 'q69', domain: 5, multi: false,
    stem: 'A CI/CD (Continuous Integration and Continuous Delivery) pipeline builds Docker container images and pushes them to Amazon Elastic Container Registry (ECR). The security team requires automated vulnerability scanning (CVEs) on every image push and blocking deployment of images with CRITICAL vulnerabilities. What should be configured?',
    options: [
      'Enable Amazon ECR Enhanced Scanning (powered by Amazon Inspector) and check findings in AWS CodePipeline before the deploy stage.',
      'Run `chmod 777` inside the Dockerfile.',
      'Store images in Amazon S3 without scanning.',
      'Scan EC2 instances monthly with a manual script.'
    ],
    correct: [0],
    explanation: 'Amazon ECR Enhanced Scanning integrates with Amazon Inspector for continuous OS and programming-language package vulnerability scanning on push.',
    trap: 'Basic scanning only checks OS packages on push; Enhanced Scanning continuously scans OS + language packages.'
  },
  {
    id: 'q70', domain: 5, multi: false,
    stem: 'An enterprise builds standardized, reusable AWS infrastructure patterns (e.g., pre-approved VPCs and ECS clusters) in TypeScript so application developers can instantiate compliant architectures with strong typing and unit tests before synthesizing CloudFormation templates. Which tool should they adopt?',
    options: [
      'AWS Cloud Development Kit (CDK) with L3 Constructs published internally',
      'Raw shell scripts calling AWS CLI',
      'Manual AWS Management Console clicks',
      'AWS OpsWorks Stacks'
    ],
    correct: [0],
    explanation: 'AWS Cloud Development Kit (CDK) lets platform teams build tested, reusable Level-3 (L3) Constructs in TypeScript/Python/Java/Go that synthesize into deterministic CloudFormation.',
    trap: 'AWS OpsWorks is deprecated/legacy—never choose it on SAP-C03.'
  },
  {
    id: 'q71', domain: 5, multi: false,
    stem: 'An organization runs 500 Windows and Linux EC2 instances across private subnets and must schedule automated OS security patching during Sunday 2:00 AM maintenance windows with compliance reporting. Which tool provides this with zero third-party agents?',
    options: [
      'AWS Systems Manager (SSM) Patch Manager with Maintenance Windows',
      'Manual SSH into each server on Sunday',
      'AWS CloudFormation StackSets',
      'Amazon EventBridge Scheduler without SSM'
    ],
    correct: [0],
    explanation: 'AWS Systems Manager (SSM) Patch Manager automates OS patching across Linux and Windows fleets during Maintenance Windows and reports patch compliance.',
    trap: 'CloudFormation manages infrastructure lifecycle, not in-guest OS package patching.'
  },
  {
    id: 'q72', domain: 5, multi: false,
    stem: 'A workload uses an AWS CloudFormation template containing a database and an application tier. A developer accidentally deletes the CloudFormation stack, threatening to drop the production Amazon RDS database. Which TWO CloudFormation safeguards prevent accidental deletion?',
    options: [
      'Set `DeletionPolicy: Retain` (or `Snapshot`) on the Amazon RDS resource in the template.',
      'Enable Termination Protection on the CloudFormation stack.',
      'Set `UpdateReplacePolicy: Delete`.',
      'Disable CloudWatch Logs.',
      'Run the stack inside a public subnet.'
    ],
    correct: [0, 1],
    explanation: 'Stack Termination Protection prevents accidental stack deletion, and `DeletionPolicy: Retain` (or `Snapshot`) ensures the underlying RDS database is preserved even if the stack is deleted.',
    trap: 'Without `DeletionPolicy: Retain/Snapshot`, deleting a stack deletes its RDS instance by default.'
  },
  {
    id: 'q73', domain: 5, multi: false,
    stem: 'An architect needs to aggregate Amazon CloudWatch metrics and dashboards from 25 workload accounts into a single central Monitoring Account so SREs (Site Reliability Engineers) can view cross-account health without switching roles. Which feature enables this natively?',
    options: [
      'Amazon CloudWatch Cross-Account Observability',
      'Exporting all metrics as CSVs to email every hour',
      'Creating IAM users in all 25 accounts',
      'Using AWS Snowball'
    ],
    correct: [0],
    explanation: 'Amazon CloudWatch Cross-Account Observability links source accounts to a central Monitoring Account for unified dashboards, alarms, Logs Insights, and X-Ray traces.',
    trap: 'Do not build custom Lambda metric-copying pipelines when native Cross-Account Observability exists.'
  },
  {
    id: 'q74', domain: 5, multi: false,
    stem: 'A multi-account AWS Organization uses a self-service portal so product teams can launch ONLY pre-approved, security-reviewed architectures (such as an encrypted RDS + VPC bundle) without granting developers direct IAM permissions to create arbitrary VPCs or IAM roles. Which service provides this?',
    options: [
      'AWS Service Catalog with Launch Constraints',
      'AWS Trusted Advisor',
      'AWS Compute Optimizer',
      'Amazon WorkSpaces'
    ],
    correct: [0],
    explanation: 'AWS Service Catalog publishes curated CloudFormation Portfolios with Launch Constraints (an IAM role used to deploy on the user’s behalf), allowing self-service without broad developer IAM privileges.',
    trap: 'Launch Constraints are the key mechanism letting developers deploy approved products without direct create permissions.'
  },
  {
    id: 'q75', domain: 5, multi: false,
    stem: 'An operations team wants to reduce alert fatigue by suppressing redundant Amazon CloudWatch alarms when an entire underlying service or upstream database goes down—triggering only ONE high-level incident notification when both the API error alarm AND database CPU alarm fire together. Which CloudWatch feature solves this?',
    options: [
      'Amazon CloudWatch Composite Alarms',
      'Increase metric polling frequency to 1 second',
      'Create 10 additional Amazon SNS topics',
      'Disable all CloudWatch Alarms'
    ],
    correct: [0],
    explanation: 'Amazon CloudWatch Composite Alarms combine multiple metric alarms using Boolean logic (`AND` / `OR`) so only a single actionable alert fires for correlated failures.',
    trap: 'Increasing polling frequency increases noise and cost rather than correlating alarms.'
  }
];
