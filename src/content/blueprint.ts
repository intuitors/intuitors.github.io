import type { Domain, DomainId, Skill, Task } from "../types";

const D1 = "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03-domain1.html";
const D2 = "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03-domain2.html";
const D3 = "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03-domain3.html";
const D4 = "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03-domain4.html";
const D5 = "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03-domain5.html";

function s(
  domainId: DomainId,
  taskId: string,
  id: string,
  statement: string,
  minutes: number,
  prerequisites: string[] = [],
): Skill {
  return { id, domainId, taskId, statement, minutes, prerequisites };
}

function task(domainId: DomainId, id: string, name: string, skills: Skill[]): Task {
  return { id, domainId, name, skills };
}

export const DOMAINS: Domain[] = [
  {
    id: "d1",
    number: 1,
    name: "Architecture Design and Implementation Built for the Cloud",
    weight: 0.25,
    officialUrl: D1,
    summary:
      "Design cloud-native, AI-integrated, hybrid, network, and data architectures. The decisive skill is choosing a pattern that satisfies ordering, latency, tenancy, consistency, and operational constraints at the same time.",
    tasks: [
      task("d1", "1.1", "Design architectures built for the cloud", [
        s("d1", "1.1", "1.1.1", "Design event-driven architectures that use appropriate messaging patterns such as idempotency, ordering, and delivery guarantees (for example, by using Amazon EventBridge, Amazon SQS FIFO queues and standard queues, Amazon SNS, Amazon Kinesis with partition keys).", 18),
        s("d1", "1.1", "1.1.2", "Design stateless applications that use externalized state management (for example, by using Amazon DynamoDB, Amazon S3, Amazon ElastiCache).", 14),
        s("d1", "1.1", "1.1.3", "Design serverless data processing and analysis pipelines (for example, by using Amazon Kinesis Data Streams, AWS Glue, Amazon Athena, AWS Lambda).", 16, ["1.1.1"]),
        s("d1", "1.1", "1.1.4", "Design multi-step workflows that have durable execution patterns (for example, by using AWS Step Functions, durable Lambda functions).", 16, ["1.1.1"]),
        s("d1", "1.1", "1.1.5", "Implement cross-account and cross-Region event routing patterns that use event buses and event forwarding.", 15, ["1.1.1"]),
        s("d1", "1.1", "1.1.6", "Design container orchestration for microservices by using managed services (for example, Amazon EKS, Amazon ECS, AWS Fargate).", 16),
        s("d1", "1.1", "1.1.7", "Design service mesh architectures that facilitate microservice communication and observability (for example, by using Amazon VPC Lattice, Amazon ECS Service Connect).", 15, ["1.1.6"]),
        s("d1", "1.1", "1.1.8", "Manage container images by configuring security scans and lifecycle policies (for example, by using Amazon ECR).", 12, ["1.1.6"]),
        s("d1", "1.1", "1.1.9", "Design auto scaling patterns for serverless and containerized workloads (for example, by using Lambda concurrency, Horizontal Pod Autoscaler, Cluster Autoscaler, Amazon ECS service auto scaling, AWS Application Auto Scaling).", 15, ["1.1.6"]),
        s("d1", "1.1", "1.1.10", "Design ingress patterns and optimize resources for specific usage patterns (for example, Application Load Balancer, Network Load Balancer, AWS Load Balancer Controller, Amazon API Gateway).", 16, ["1.4.2"]),
        s("d1", "1.1", "1.1.11", "Design edge architectures to meet latency requirements (for example, by using Amazon CloudFront Functions, Lambda@Edge).", 14),
        s("d1", "1.1", "1.1.12", "Design architectures that support real-time data processing by using WebSocket and publish-subscribe patterns (for example, by using API Gateway WebSocket APIs).", 14, ["1.1.1"]),
        s("d1", "1.1", "1.1.13", "Design multi-tenant architectures that use tenant isolation patterns (for example, siloed or pooled resources, Amazon Cognito tenant context, row-level security, tenant-specific encryption).", 18, ["1.1.2"]),
      ]),
      task("d1", "1.2", "Integrate AI and ML services into architectures", [
        s("d1", "1.2", "1.2.1", "Design generative AI integrations for applications, including for multi-account deployment patterns (for example, by using Amazon Bedrock).", 16),
        s("d1", "1.2", "1.2.2", "Design AI agent architectures that integrate with tools (for example, by using Amazon Bedrock AgentCore, Amazon Bedrock Knowledge Bases).", 16, ["1.2.1"]),
        s("d1", "1.2", "1.2.3", "Design ML inference architectures (for example, Amazon SageMaker AI endpoints).", 14),
        s("d1", "1.2", "1.2.4", "Design RAG architectures, including ingestion and retrieval strategies (for example, Amazon Bedrock knowledge bases that use vector stores).", 18, ["1.2.1"]),
      ]),
      task("d1", "1.3", "Design hybrid cloud integration patterns", [
        s("d1", "1.3", "1.3.1", "Design hybrid connectivity that provides redundancy and failover capabilities (for example, by using AWS Direct Connect, AWS VPN, AWS Transit Gateway).", 16, ["1.4.1"]),
        s("d1", "1.3", "1.3.2", "Design data synchronization strategies for hybrid workloads (for example, by using AWS DataSync, AWS Storage Gateway, AWS Transfer Family).", 14),
        s("d1", "1.3", "1.3.3", "Design integration patterns to modernize legacy systems by using data transformations (for example, by using API Gateway, Lambda, Amazon MQ).", 14),
        s("d1", "1.3", "1.3.4", "Design DNS solutions for hybrid environments (for example, by using Amazon Route 53 Resolver endpoints, Route 53 private hosted zones, split-horizon DNS, conditional forwarding).", 15, ["1.4.2"]),
        s("d1", "1.3", "1.3.5", "Design hybrid compute patterns (for example, by using Amazon EKS Anywhere, Amazon ECS Anywhere, AWS Outposts, AWS Local Zones).", 15, ["1.1.6"]),
      ]),
      task("d1", "1.4", "Design network architectures", [
        s("d1", "1.4", "1.4.1", "Design multi-VPC architectures that provide hybrid and multi-account connectivity (for example, VPC peering, AWS PrivateLink).", 16, ["1.4.2"]),
        s("d1", "1.4", "1.4.2", "Design VPC architectures by using subnet strategies, IP address management, and network segmentation (for example, by using Amazon VPC IP Address Manager [IPAM], public and private subnets).", 16),
        s("d1", "1.4", "1.4.3", "Design network security architectures that include traffic inspection, traffic filtering, and application layer protection (for example, by using AWS Network Firewall, AWS WAF, Gateway Load Balancers, security groups, network ACLs, VPC Flow Logs).", 18, ["1.4.2"]),
        s("d1", "1.4", "1.4.4", "Design IPv6 adoption and dual-stack migration strategies.", 12, ["1.4.2"]),
        s("d1", "1.4", "1.4.5", "Design global traffic routing strategies for multi-Region applications (for example, by using Route 53 routing policies, AWS Global Accelerator).", 15),
      ]),
      task("d1", "1.5", "Design data, storage, and database architectures", [
        s("d1", "1.5", "1.5.1", "Design data lake and lakehouse architectures (for example, by using Amazon S3, AWS Lake Formation, Amazon Redshift Spectrum, Apache Iceberg).", 16),
        s("d1", "1.5", "1.5.2", "Design real-time and batch analytics pipelines (for example, by using Amazon EMR, Amazon Redshift, Amazon Managed Streaming for Apache Kafka [Amazon MSK], Amazon AppFlow).", 16, ["1.5.1"]),
        s("d1", "1.5", "1.5.3", "Select appropriate database services based on workload requirements such as access patterns, consistency needs, and scalability (for example, Amazon RDS, Amazon Aurora, Amazon DynamoDB, Amazon Redshift).", 18),
        s("d1", "1.5", "1.5.4", "Design database scaling solutions to provide high availability (for example, by using read replicas, Amazon Aurora Global Database, Amazon DynamoDB global tables, Amazon RDS Multi-AZ deployments).", 16, ["1.5.3"]),
        s("d1", "1.5", "1.5.5", "Design storage architectures based on access patterns and performance requirements (for example, by using Amazon S3, Amazon EBS, Amazon EFS, Amazon FSx).", 15),
        s("d1", "1.5", "1.5.6", "Design data caching strategies to optimize performance (for example, by using ElastiCache, DynamoDB Accelerator [DAX]).", 14, ["1.5.3"]),
        s("d1", "1.5", "1.5.7", "Design data cataloging and cross-account data sharing patterns (for example, AWS Glue Data Catalog, Lake Formation, AWS Clean Rooms).", 14, ["1.5.1"]),
      ]),
    ],
  },
  {
    id: "d2",
    number: 2,
    name: "Security, Compliance, and Governance",
    weight: 0.25,
    officialUrl: D2,
    summary:
      "Design identity, encryption, multi-account guardrails, compliance evidence, and responsible AI controls. Most professional questions are decided by least privilege, data perimeter, or who is allowed to approve an action.",
    tasks: [
      task("d2", "2.1", "Design identity security architectures", [
        s("d2", "2.1", "2.1.1", "Implement identity federation by using standard protocols (for example, AWS IAM Identity Center, SAML 2.0, OpenID Connect, System for Cross-domain Identity Management [SCIM]).", 16),
        s("d2", "2.1", "2.1.2", "Design application authentication and authorization solutions (for example, by using Amazon Cognito user pools, identity pools, OAuth 2.0, Amazon EKS Pod Identity).", 16),
        s("d2", "2.1", "2.1.3", "Design least-privilege access controls such as cross-account access and temporary credentials (for example, by using IAM roles, IAM policies, permissions boundaries, external IDs, session policies, attribute-based access control [ABAC]).", 18),
        s("d2", "2.1", "2.1.4", "Design data perimeter controls and external access validation solutions (for example, by using AWS Identity and Access Management Access Analyzer, VPC endpoint policies, AWS Verified Access).", 16, ["2.1.3"]),
        s("d2", "2.1", "2.1.5", "Design workload identities for hybrid and multi-cloud environments (for example, by using IAM Roles Anywhere).", 14, ["2.1.3"]),
      ]),
      task("d2", "2.2", "Design solutions to implement encryption and key management strategies", [
        s("d2", "2.2", "2.2.1", "Implement encryption at rest by using customer managed keys and automatic key rotation (for example, by using AWS KMS).", 15),
        s("d2", "2.2", "2.2.2", "Implement encryption in transit by using certificate management (for example, TLS 1.3, AWS Certificate Manager [ACM], AWS Private CA).", 14),
        s("d2", "2.2", "2.2.3", "Implement dedicated hardware security modules to comply with regulations (for example, AWS CloudHSM).", 12, ["2.2.1"]),
        s("d2", "2.2", "2.2.4", "Design post-quantum cryptography strategies (for example, by using AWS KMS with Module-Lattice Digital Signature Algorithm [ML-DSA], Module-Lattice-Based Key-Encapsulation Mechanism [ML-KEM]).", 12, ["2.2.1"]),
      ]),
      task("d2", "2.3", "Design multi-account governance and compliance solutions", [
        s("d2", "2.3", "2.3.1", "Design organizational structures that include features such as guardrails, landing zones, and automated account provisioning (for example, by using AWS Organizations, OUs, AWS Control Tower, AWS Control Tower Account Factory).", 16),
        s("d2", "2.3", "2.3.2", "Implement centralized logging and configuration management solutions, including solutions for AI model invocations and responses (for example, by using AWS CloudTrail organization trails, AWS Config aggregation, AWS GuardDuty, Amazon Security Lake, AWS Security Hub, Amazon CloudWatch Logs).", 16, ["2.3.1"]),
        s("d2", "2.3", "2.3.3", "Configure cross-account resource sharing (for example, AWS Resource Access Manager [AWS RAM], AWS Transit Gateway).", 12, ["2.3.1"]),
        s("d2", "2.3", "2.3.4", "Design policy enforcement by using SCPs and RCPs.", 16, ["2.1.3", "2.3.1"]),
        s("d2", "2.3", "2.3.5", "Implement automated compliance monitoring (for example, by using AWS Config rules, AWS Security Hub CSPM).", 14, ["2.3.1"]),
        s("d2", "2.3", "2.3.6", "Configure automated vulnerability scanning and patch management (for example, by using Amazon Inspector, AWS Systems Manager Patch Manager).", 14),
      ]),
      task("d2", "2.4", "Design architectures to meet compliance requirements", [
        s("d2", "2.4", "2.4.1", "Design architectures to meet data protection requirements (for example, by implementing encryption, access controls, audit logging).", 14, ["2.2.1"]),
        s("d2", "2.4", "2.4.2", "Design solutions to meet regulatory requirements such as data sovereignty controls.", 14),
        s("d2", "2.4", "2.4.3", "Implement audit trail management for regulated workloads, including for AI services.", 14, ["2.3.2"]),
        s("d2", "2.4", "2.4.4", "Design data residency controls such as AWS Region-specific deployments and transfer restrictions.", 14, ["2.4.2"]),
        s("d2", "2.4", "2.4.5", "Implement compliance evidence collection and reporting solutions (for example, by using AWS Artifact).", 12),
        s("d2", "2.4", "2.4.6", "Implement risk assessment solutions for cloud architectures such as threat modeling and mitigation strategies.", 14),
      ]),
      task("d2", "2.5", "Design security and responsible AI controls", [
        s("d2", "2.5", "2.5.1", "Implement content filtering and compliance controls for generative AI services (for example, by using Amazon Bedrock Guardrails).", 14, ["1.2.1"]),
        s("d2", "2.5", "2.5.2", "Implement access controls for generative and agentic AI applications (for example, by using Amazon Bedrock AgentCore Identity).", 14, ["1.2.2", "2.1.2"]),
        s("d2", "2.5", "2.5.3", "Design human oversight workflows that include approval mechanisms for AI operations (for example, by using AWS Step Functions).", 14, ["1.1.4", "2.5.1"]),
      ]),
    ],
  },
  {
    id: "d3",
    number: 3,
    name: "Cost-Optimized Architecture Design",
    weight: 0.15,
    officialUrl: D3,
    summary:
      "Choose purchase models, data paths, storage classes, and allocation controls that reduce cost without breaking a stated performance, resilience, or governance requirement.",
    tasks: [
      task("d3", "3.1", "Design architectures based on AWS pricing models", [
        s("d3", "3.1", "3.1.1", "Select appropriate purchase options based on usage patterns, including commitment-based and capacity-based options (for example, provisioned capacity, Reserved Instances, AWS Savings Plans, Spot Instances, On-Demand Instances).", 16),
        s("d3", "3.1", "3.1.2", "Design cost-optimized architectures to meet workload requirements (for example, by using Graviton-based instances, AWS Step Functions Standard Workflows or Express Workflows, AWS Lambda functions).", 14),
        s("d3", "3.1", "3.1.3", "Implement rightsizing and scaling strategies based on performance metrics (for example, by using AWS Compute Optimizer, scheduled scaling, target tracking policies, AWS Fargate Spot).", 14),
        s("d3", "3.1", "3.1.4", "Optimize costs for AI/ML workloads by selecting the appropriate service tier, implementing batching strategies, and designing caching patterns (for example, by using Amazon Bedrock, Amazon SageMaker AI).", 14, ["1.2.1"]),
      ]),
      task("d3", "3.2", "Optimize data transfer and network costs", [
        s("d3", "3.2", "3.2.1", "Design content delivery architectures, origin selection strategies, caching strategies, and failover patterns (for example, by using Amazon CloudFront, Amazon CloudFront Origin Shield).", 14, ["1.1.11"]),
        s("d3", "3.2", "3.2.2", "Optimize data transfer costs by using strategies such as private connectivity, Regional traffic patterns, and inter-Availability Zone/inter-Region strategies (for example, by using VPC endpoints, NAT gateways, Availability Zone-aware architectures).", 16, ["1.4.2"]),
        s("d3", "3.2", "3.2.3", "Configure cost-aware, multi-Region data replication (for example, by using Amazon S3 Cross-Region Replication, Amazon DynamoDB global tables).", 14, ["1.5.4"]),
        s("d3", "3.2", "3.2.4", "Design cost-effective network architectures (for example, by using AWS Transit Gateway data processing charges, AWS PrivateLink pricing models).", 14, ["1.4.1"]),
        s("d3", "3.2", "3.2.5", "Optimize data transfer costs for AI/ML workloads by using strategies such as cross-Region inference routing.", 12, ["1.2.1"]),
      ]),
      task("d3", "3.3", "Design cost allocation and visibility solutions", [
        s("d3", "3.3", "3.3.1", "Design tagging strategies for cost allocation (for example, by using tags for business units, projects, and environments).", 12),
        s("d3", "3.3", "3.3.2", "Configure cost reporting and analytics solutions that use detailed billing data (for example, by using AWS Cost Explorer, AWS Cost and Usage Reports).", 14, ["3.3.1"]),
        s("d3", "3.3", "3.3.3", "Implement policy-based tagging enforcement for cost allocation (for example, by using SCPs, AWS Config rules, tag policies).", 14, ["3.3.1", "2.3.4"]),
        s("d3", "3.3", "3.3.4", "Implement chargeback and showback capabilities for cost allocation (for example, by using cost categories, split cost allocation, token usage monitoring for Amazon Bedrock).", 14, ["3.3.2"]),
        s("d3", "3.3", "3.3.5", "Configure cost monitoring and alerting solutions that include budget thresholds and anomaly detection (for example, by using AWS Budgets, AWS Cost Anomaly Detection).", 12, ["3.3.2"]),
      ]),
      task("d3", "3.4", "Optimize storage and database costs", [
        s("d3", "3.4", "3.4.1", "Implement intelligent storage tiering and lifecycle policies (for example, by using Amazon S3 Intelligent-Tiering, S3 Lifecycle policies, S3 Glacier storage classes, Amazon EFS lifecycle policies).", 14, ["1.5.5"]),
        s("d3", "3.4", "3.4.2", "Optimize block storage costs by selecting appropriate volume types and provisioning appropriate input/output operations per second (IOPS) (for example, Amazon EBS gp3 volumes, EBS gp2 volumes, Provisioned IOPS).", 12, ["1.5.5"]),
        s("d3", "3.4", "3.4.3", "Optimize database costs by selecting appropriate capacity modes and reserved capacity (for example, DynamoDB capacity modes, Amazon RDS reserved DB instances, Amazon Aurora serverless, Aurora I/O-Optimized, Database Savings Plans).", 16, ["1.5.3"]),
        s("d3", "3.4", "3.4.4", "Implement backup and disaster recovery mechanisms that use cost-optimized retention policies (for example, by using AWS Backup, Amazon Data Lifecycle Manager).", 12, ["4.3.1"]),
        s("d3", "3.4", "3.4.5", "Design cost-effective observability solutions that include features such as log filtering, metric aggregation, and retention optimization.", 12, ["5.3.1"]),
      ]),
    ],
  },
  {
    id: "d4",
    number: 4,
    name: "Resilience, Migration, and Business Continuity",
    weight: 0.15,
    officialUrl: D4,
    summary:
      "Choose migration paths and recovery designs from explicit RTO, RPO, change windows, and cost limits. Test the recovery. Protect backups from the same failure you are trying to survive, including deletion and ransomware.",
    tasks: [
      task("d4", "4.1", "Design migration strategies by using AWS frameworks", [
        s("d4", "4.1", "4.1.1", "Design discovery and portfolio assessment solutions to map dependencies and plan migration waves.", 14),
        s("d4", "4.1", "4.1.2", "Implement rehosting strategies (for example, by using AWS Transform MGN [previously known as AWS Application Migration Service], AWS Transform).", 14, ["4.1.1"]),
        s("d4", "4.1", "4.1.3", "Design database and data migration strategies (for example, by using AWS Database Migration Service, AWS DataSync).", 15, ["4.1.1"]),
        s("d4", "4.1", "4.1.4", "Design replatforming strategies that use managed services to reduce operational overhead (for example, Amazon RDS, Amazon Aurora, Amazon ECS, AWS Lambda).", 14, ["4.1.1"]),
        s("d4", "4.1", "4.1.5", "Implement refactor strategies such as microservices decomposition, serverless adoption, and incremental modernization patterns (for example, strangler fig pattern).", 16, ["4.1.4"]),
        s("d4", "4.1", "4.1.6", "Modernize legacy workloads, including mainframes, applications, and databases.", 14, ["4.1.5"]),
      ]),
      task("d4", "4.2", "Design disaster recovery architectures", [
        s("d4", "4.2", "4.2.1", "Design disaster recovery solutions to meet business requirements (for example, RTO, RPO, costs).", 16),
        s("d4", "4.2", "4.2.2", "Configure continuous replication to recover quickly from incidents (for example, by using AWS Elastic Disaster Recovery).", 14, ["4.2.1"]),
        s("d4", "4.2", "4.2.3", "Establish disaster recovery assessment and recovery procedures (for example, by using AWS Resilience Hub, AWS Systems Manager runbooks).", 14, ["4.2.1"]),
        s("d4", "4.2", "4.2.4", "Implement multi-Region disaster recovery solutions that include features such as data replication and failover (for example, by using Amazon Route 53 health checks, AWS Global Accelerator, Amazon Application Recovery Controller).", 16, ["4.2.1", "1.4.5"]),
        s("d4", "4.2", "4.2.5", "Establish disaster recovery testing and validation procedures (for example, by using AWS Resilience Hub).", 12, ["4.2.1"]),
        s("d4", "4.2", "4.2.6", "Implement multi-cluster container strategies to provide high availability and disaster recovery (for example, by using Amazon EKS, Amazon ECS).", 14, ["1.1.6", "4.2.1"]),
      ]),
      task("d4", "4.3", "Design solutions to meet business continuity and resiliency requirements", [
        s("d4", "4.3", "4.3.1", "Configure centralized backup governance and cross-account backup policies (for example, by using AWS Backup).", 14, ["2.3.1"]),
        s("d4", "4.3", "4.3.2", "Design failover tests and measure recovery times (for example, by using AWS Fault Injection Service, Amazon Route 53 health checks).", 14, ["4.2.1"]),
        s("d4", "4.3", "4.3.3", "Design technically resilient architectures that have features such as redundancy, fault tolerance, and self-healing capabilities.", 14),
        s("d4", "4.3", "4.3.4", "Protect data against ransomware and accidental deletion (for example, by using Amazon S3 Object Lock, Amazon EBS snapshot lock, AWS Backup Vault Lock).", 14, ["4.3.1"]),
        s("d4", "4.3", "4.3.5", "Implement chaos engineering with controlled failure scenarios (for example, by using AWS Fault Injection Service experiment templates, steady-state hypotheses).", 14, ["4.3.2"]),
      ]),
    ],
  },
  {
    id: "d5",
    number: 5,
    name: "Operational Excellence and Automation",
    weight: 0.2,
    officialUrl: D5,
    summary:
      "Design infrastructure as code, delivery pipelines, observability, and operational automation that can change safely and recover without widening the blast radius.",
    tasks: [
      task("d5", "5.1", "Design infrastructure as code", [
        s("d5", "5.1", "5.1.1", "Implement infrastructure as code by using declarative and imperative approaches (for example, AWS CloudFormation, AWS CDK).", 14),
        s("d5", "5.1", "5.1.2", "Design policy as code to perform proactive validation, enforcement, and drift remediation (for example, by using AWS CloudFormation Hooks, AWS CDK aspects, AWS Config rules, SCPs).", 16, ["5.1.1"]),
        s("d5", "5.1", "5.1.3", "Manage secrets in infrastructure code (for example, by using AWS Secrets Manager, AWS Systems Manager Parameter Store).", 12, ["5.1.1"]),
        s("d5", "5.1", "5.1.4", "Design multi-account and multi-Region infrastructure deployments (for example, by using CloudFormation StackSets).", 14, ["5.1.1", "2.3.1"]),
      ]),
      task("d5", "5.2", "Design CI/CD and DevSecOps pipelines", [
        s("d5", "5.2", "5.2.1", "Design CI/CD solutions to orchestrate automated build and deployment pipelines (for example, by using AWS CodePipeline, AWS CodeBuild, AWS CodeDeploy, AWS CodeCommit).", 15),
        s("d5", "5.2", "5.2.2", "Implement security scanning in pipelines to assess vulnerabilities and sign artifacts (for example, by using Amazon Inspector, Amazon ECR image scanning).", 14, ["5.2.1", "1.1.8"]),
        s("d5", "5.2", "5.2.3", "Configure multi-account and multi-Region deployment pipelines that include features such as role delegation and artifact promotion (for example, by using CodePipeline cross-account deployments).", 15, ["5.2.1"]),
        s("d5", "5.2", "5.2.4", "Evaluate AI/ML applications and validate outputs (for example, by using Amazon Bedrock Evaluations).", 12, ["1.2.1"]),
        s("d5", "5.2", "5.2.5", "Implement deployment strategies that provide rollback capabilities (for example, blue/green, canary, rolling deployments).", 14, ["5.2.1"]),
      ]),
      task("d5", "5.3", "Design observability and monitoring solutions", [
        s("d5", "5.3", "5.3.1", "Implement observability by collecting metrics, logs, and distributed tracing by using standardized instrumentation (for example, by using Amazon CloudWatch, AWS X-Ray, AWS Distro for OpenTelemetry).", 15),
        s("d5", "5.3", "5.3.2", "Implement monitoring for containerized applications (for example, by using Amazon ECS, Amazon EKS with Container Insights).", 12, ["1.1.6", "5.3.1"]),
        s("d5", "5.3", "5.3.3", "Implement multi-account log aggregation with cross-account subscriptions and centralized archives (for example, by using Amazon CloudWatch Logs subscriptions, Amazon S3 archival storage tiers).", 14, ["5.3.1", "2.3.2"]),
        s("d5", "5.3", "5.3.4", "Configure alerting solutions (for example, by using CloudWatch alarms, Amazon SNS, AWS Systems Manager).", 12, ["5.3.1"]),
        s("d5", "5.3", "5.3.5", "Monitor metrics for AI/ML workloads, including model performance, AI agent performance, inference latency, and model drift.", 12, ["1.2.3", "5.3.1"]),
        s("d5", "5.3", "5.3.6", "Design monitoring solutions for the user experience by using strategies such as synthetic transactions and real user monitoring (for example, by using Amazon CloudWatch Synthetics, Amazon CloudWatch RUM).", 12, ["5.3.1"]),
        s("d5", "5.3", "5.3.7", "Design service-level objectives (SLOs) that have measurable indicators and alerts (for example, by using CloudWatch, CloudWatch Application Signals).", 14, ["5.3.1"]),
      ]),
      task("d5", "5.4", "Design operational automation and resilient systems", [
        s("d5", "5.4", "5.4.1", "Implement health monitoring, capacity planning, and operational responses (for example, by using CloudWatch alarms, Amazon EventBridge, AWS Systems Manager, Service Quotas).", 14, ["5.3.4"]),
        s("d5", "5.4", "5.4.2", "Configure controlled remediation solutions that have safety constraints (for example, circuit breakers, rate limits, bulkhead patterns, retry patterns with exponential backoff).", 16, ["5.4.1"]),
        s("d5", "5.4", "5.4.3", "Configure auto scaling policies that are based on metrics and scheduled scaling policies (for example, target tracking scaling, predictive scaling for Auto Scaling groups).", 14, ["1.1.9"]),
        s("d5", "5.4", "5.4.4", "Design automated failure recovery solutions that use health checks and replacement strategies (for example, by using Auto Scaling health checks, Amazon ECS task replacement, AWS Lambda retry policies).", 14, ["5.4.1"]),
        s("d5", "5.4", "5.4.5", "Configure automated runbooks and incident response procedures for operational tasks such as patching, remediation, and scaling.", 14, ["5.4.1", "2.3.6"]),
      ]),
    ],
  },
];

export const ALL_SKILLS: Skill[] = DOMAINS.flatMap((domain) => domain.tasks.flatMap((item) => item.skills));

export const SKILL_BY_ID = new Map(ALL_SKILLS.map((skill) => [skill.id, skill]));

export function domainById(id: string): Domain | undefined {
  return DOMAINS.find((domain) => domain.id === id);
}

export function taskById(id: string): Task | undefined {
  for (const domain of DOMAINS) {
    const found = domain.tasks.find((item) => item.id === id);
    if (found) return found;
  }
  return undefined;
}

export const EXAM_FACTS = {
  name: "AWS Certified Solutions Architect – Professional (SAP-C03)",
  verified: "2026-11-28",
  scoredQuestions: 65,
  unscoredQuestions: 10,
  presentedQuestions: 75,
  durationMinutes: 180,
  scaledMin: 100,
  scaledMax: 1000,
  passingScaledScore: 750,
  costUsd: 300,
  delivery: "Pearson VUE testing center or online proctored exam",
  languages: [
    "English",
    "Japanese",
    "Korean",
    "Portuguese (Brazil)",
    "Simplified Chinese",
    "Spanish (Latin America)",
  ],
  validityYears: 3,
  questionTypes: ["Multiple choice: one correct response and three distractors.", "Multiple response: two or more correct responses out of five or more options. All correct responses are required for credit."],
  scoringNotes: [
    "Unanswered questions are scored as incorrect. There is no penalty for guessing.",
    "The exam uses compensatory scoring. You do not need a passing score in every domain.",
    "Results are a scaled score from 100 to 1,000. The official exam guide states a minimum passing score of 750.",
    "This app does not convert a practice percentage into an official scaled score.",
  ],
  sources: [
    {
      title: "SAP-C03 exam guide",
      url: "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/solutions-architect-professional-03.html",
    },
    {
      title: "AWS Certified Solutions Architect – Professional exam page",
      url: "https://aws.amazon.com/certification/certified-solutions-architect-professional/",
    },
    {
      title: "Comparison of SAP-C02 and SAP-C03",
      url: "https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-professional-03/sap-03-comparison.html",
    },
  ],
};

export { CONTENT_VERSION } from "./version";

/** Mock exam counts. 75 × 25/25/15/15/20 = 18.75, 18.75, 11.25, 11.25, 15. The two 0.75 remainders go to the two 25% domains. */
export const MOCK_DOMAIN_COUNTS: Record<DomainId, number> = {
  d1: 19,
  d2: 19,
  d3: 11,
  d4: 11,
  d5: 15,
};

/** 20-question blueprint mix. 25/25/15/15/20 of 20 is exact: 5/5/3/3/4. */
export const MIXED_QUIZ_COUNTS: Record<DomainId, number> = {
  d1: 5,
  d2: 5,
  d3: 3,
  d4: 3,
  d5: 4,
};
