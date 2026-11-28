import type { Comparison } from "../types";
import { DECISION_ROWS } from "./comparisonDecisions";

function withDecisions(items: Comparison[]): Comparison[] {
  return items.map((item) => {
    const extra = DECISION_ROWS[item.id] ?? [];
    const present = new Set(item.rows.map((row) => row.aspect));
    return { ...item, rows: [...item.rows, ...extra.filter((row) => !present.has(row.aspect))] };
  });
}

const guide = (title: string, url: string) => ({ title, url, verified: "2026-11-28" as const, kind: "official-service-doc" as const });

export const COMPARISONS: Comparison[] = withDecisions([
  {
    id: "messaging",
    title: "SQS vs SNS vs EventBridge vs Kinesis vs MSK",
    services: ["Amazon SQS", "Amazon SNS", "Amazon EventBridge", "Amazon Kinesis", "Amazon MSK"],
    summary: "These services all move events, but they solve different delivery problems.",
    boundary: "Use a queue when one worker pool should compete for each job. Use pub/sub when many consumers each need a copy. Use an event bus when rules must route, filter, and cross accounts. Use a stream when consumers must replay an ordered partition.",
    rows: [
      { aspect: "Primary purpose", values: ["Buffer a job for competing consumers", "Fan-out a copy to subscribers", "Route events with rules", "Ordered, replayable stream", "Managed Kafka log"] },
      { aspect: "Best fit", values: ["Decouple a slow worker", "Notify several independent systems", "Many event types and targets", "Multiple consumers reading the same ordered key", "Teams that already depend on Kafka clients"] },
      { aspect: "Ordering", values: ["FIFO per message group only", "Not a queue order guarantee", "Not a substitute for FIFO", "Per shard / partition key", "Per partition"] },
      { aspect: "Replay", values: ["Limited to retention while the message is in the queue", "No consumer replay log", "Archive and replay is a separate feature to verify", "Consumers choose a position in the retention window", "Consumers choose an offset"] },
      { aspect: "Exam wording that points here", values: ["decouple, absorb spikes, competing consumers", "fan-out, each subscriber gets a copy", "route matching events across accounts", "replay, multiple consumers, partition key", "existing Kafka producers and consumers"] },
    ],
    examWording: [
      { service: "Amazon SQS", wording: "The producer must not wait, and one of several workers should process each job." },
      { service: "Amazon SQS FIFO", wording: "Events for one order id must stay in order, and duplicates must not create a second business effect." },
      { service: "Amazon EventBridge", wording: "Dozens of event types need different targets, including another account." },
    ],
    skillIds: ["1.1.1", "1.1.5", "1.5.2"],
    sources: [guide("Amazon SQS", "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html")],
  },
  {
    id: "workflows",
    title: "Step Functions Standard vs Express vs durable Lambda",
    services: ["Step Functions Standard", "Step Functions Express", "Durable Lambda functions"],
    summary: "Pick the workflow engine from duration, rate, and how much execution history you need to see.",
    boundary: "Standard workflows suit long-running, auditable business processes, including waits and human approval. Express workflows suit high-rate, short orchestrations. Durable Lambda functions are named in the exam guide for durable execution; verify current behaviour before you treat them as a replacement for a visible state machine.",
    rows: [
      { aspect: "Best fit", values: ["Long business process, human approval, exactly the history an operator must inspect", "High-volume short orchestration such as streaming transforms", "A function-shaped durable workflow when a state machine would be extra operational surface"] },
      { aspect: "What to verify", values: ["Current Standard pricing is per state transition", "Express is priced differently and has shorter history", "Current durable Lambda capabilities and limits"] },
    ],
    examWording: [
      { service: "Standard", wording: "A person must approve a payment and the process can wait for days." },
      { service: "Express", wording: "You orchestrate a short, high-rate transform and do not need a year of execution history." },
    ],
    skillIds: ["1.1.4", "3.1.2", "2.5.3"],
    sources: [guide("Step Functions", "https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html")],
  },
  {
    id: "containers",
    title: "ECS vs EKS vs Fargate",
    services: ["Amazon ECS", "Amazon EKS", "AWS Fargate"],
    summary: "ECS and EKS are orchestrators. Fargate is a capacity provider that can sit under either, so it is not a third orchestrator.",
    boundary: "Choose EKS when you need Kubernetes APIs, portability, or existing Kubernetes tooling. Choose ECS when you want AWS-native orchestration with less cluster machinery. Choose Fargate when the team should not manage EC2 capacity. Choose EC2 launch type when you need GPU, daemon sets, or host-level control that Fargate does not provide. Verify current Fargate constraints.",
    rows: [
      { aspect: "You operate", values: ["Services and tasks", "Kubernetes objects and, unless Fargate, nodes", "Tasks or pods, not the instance OS"] },
      { aspect: "Exam trap", values: ["ECS is not 'less production-ready'", "EKS is not required just because there are microservices", "Fargate does not remove the need for an image, IAM, and networking design"] },
    ],
    examWording: [
      { service: "ECS on Fargate", wording: "Microservices, minimal cluster operations, no special host requirements." },
      { service: "EKS", wording: "The platform team already runs Kubernetes and needs its API." },
    ],
    skillIds: ["1.1.6", "1.1.9"],
    sources: [guide("Amazon ECS", "https://docs.aws.amazon.com/AmazonECS/latest/developerguide/Welcome.html")],
  },
  {
    id: "connectivity",
    title: "VPC peering vs Transit Gateway vs PrivateLink",
    services: ["VPC peering", "AWS Transit Gateway", "AWS PrivateLink"],
    summary: "Peering and Transit Gateway connect networks. PrivateLink exposes a service without merging networks.",
    boundary: "Peering is point to point and does not transit through a third VPC. Transit Gateway is the hub when many VPCs and a hybrid network must share a routing domain. PrivateLink is for consumers calling a specific service through an endpoint, with overlapping CIDRs allowed because the networks are not routed together.",
    rows: [
      { aspect: "CIDR overlap", values: ["Not supported", "Routed networks still need a non-overlapping plan", "Allowed, because it is not transitive routing"] },
      { aspect: "Best fit", values: ["A few VPCs, simple routes", "Many VPCs, shared services, hybrid", "Publish or consume one service privately"] },
    ],
    examWording: [
      { service: "PrivateLink", wording: "Overlap CIDRs, or expose only one application, not the whole VPC." },
      { service: "Transit Gateway", wording: "Dozens of VPCs and on-premises need a managed hub." },
    ],
    skillIds: ["1.4.1", "3.2.4"],
    sources: [guide("Transit Gateway", "https://docs.aws.amazon.com/vpc/latest/tgw/what-is-transit-gateway.html")],
  },
  {
    id: "hybrid-link",
    title: "Direct Connect vs Site-to-Site VPN",
    services: ["AWS Direct Connect", "AWS Site-to-Site VPN"],
    summary: "VPN is encrypted over the internet and is fast to start. Direct Connect is a dedicated connection with more predictable network behaviour and a longer setup.",
    boundary: "A professional design often uses both: Direct Connect for the steady path and VPN as the failover, with Transit Gateway terminating them. VPN alone is the right answer when the requirement is speed of setup, not a fixed throughput commitment.",
    rows: [
      { aspect: "Path", values: ["Dedicated connection into AWS", "IPsec over the internet"] },
      { aspect: "Failover lesson", values: ["Do not treat one Direct Connect as highly available", "A second VPN or a second Direct Connect is what creates redundancy"] },
    ],
    examWording: [{ service: "Both", wording: "Redundant hybrid connectivity, not the cheapest single link." }],
    skillIds: ["1.3.1"],
    sources: [guide("Direct Connect", "https://docs.aws.amazon.com/directconnect/latest/UserGuide/Welcome.html")],
  },
  {
    id: "ingress",
    title: "ALB vs NLB vs API Gateway vs CloudFront",
    services: ["Application Load Balancer", "Network Load Balancer", "Amazon API Gateway", "Amazon CloudFront"],
    summary: "Pick the ingress from the protocol, the authentication model, and whether the user is at the edge.",
    boundary: "ALB understands HTTP and can route by path and host. NLB preserves a static or zonal address and handles TCP, UDP, and TLS passthrough, including when you need a private IP target that ALB is a poor fit for. API Gateway adds request authorization, throttling, and API lifecycle. CloudFront is the edge cache and the place for geographic latency, not the origin itself.",
    rows: [
      { aspect: "Choose when", values: ["HTTP routing to containers or instances", "Extreme performance, static IP, or non-HTTP", "Managed API auth, usage plans, Lambda integration", "Cache, TLS at the edge, or lower latency for global users"] },
    ],
    examWording: [
      { service: "NLB", wording: "Private static addresses or a protocol that is not HTTP." },
      { service: "API Gateway", wording: "Authorize each method and throttle partners." },
    ],
    skillIds: ["1.1.10", "1.1.11"],
    sources: [guide("Elastic Load Balancing", "https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html")],
  },
  {
    id: "databases",
    title: "Aurora vs RDS vs DynamoDB vs Redshift",
    services: ["Amazon Aurora", "Amazon RDS", "Amazon DynamoDB", "Amazon Redshift"],
    summary: "Access pattern decides the engine. Relational joins and transactions point at RDS or Aurora. Known key-value access at high scale points at DynamoDB. Warehouse analytics points at Redshift.",
    boundary: "Aurora is the managed relational path when you want the MySQL or PostgreSQL model with Aurora's storage design. RDS is the right relational choice when you need an engine Aurora does not provide. DynamoDB is not a drop-in SQL database. Redshift is not an OLTP system of record.",
    rows: [
      { aspect: "Access pattern", values: ["SQL, joins, transactions, very large relational scale", "SQL on a supported engine you must keep", "Primary-key reads and writes, predictable huge scale", "Analytical scans and aggregations"] },
      { aspect: "Consistency story", values: ["Relational transactions", "Relational transactions", "Single-item transactions; model the keys carefully", "Analytical, not per-click OLTP"] },
    ],
    examWording: [
      { service: "DynamoDB", wording: "Known access patterns, massive scale, no complex joins." },
      { service: "Redshift", wording: "Analysts run large aggregations, not the checkout write path." },
    ],
    skillIds: ["1.5.3", "1.5.4"],
    sources: [guide("Amazon Aurora", "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/CHAP_AuroraOverview.html")],
  },
  {
    id: "storage",
    title: "S3 vs EBS vs EFS vs FSx",
    services: ["Amazon S3", "Amazon EBS", "Amazon EFS", "Amazon FSx"],
    summary: "Start from how the application opens the data.",
    boundary: "S3 is object storage for APIs, data lakes, and static content. EBS is a block volume for one instance at a time, except for explicitly multi-attach designs you should verify. EFS is a shared POSIX file system across AZs. FSx provides a specific file-system protocol such as Windows, Lustre, NetApp ONTAP, or OpenZFS when EFS is the wrong protocol.",
    rows: [
      { aspect: "Attachment", values: ["API, not a disk", "Block device on an instance", "Shared NFS", "Protocol-specific shared or high-performance file system"] },
    ],
    examWording: [
      { service: "EFS", wording: "Many Linux instances must see the same files." },
      { service: "FSx for Windows", wording: "SMB and Windows permissions are the requirement." },
    ],
    skillIds: ["1.5.5"],
    sources: [guide("Amazon S3", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html")],
  },
  {
    id: "s3-classes",
    title: "S3 storage classes and lifecycle",
    services: ["S3 Standard", "S3 Intelligent-Tiering", "S3 Standard-IA", "S3 Glacier classes"],
    summary: "Class choice follows how often you read the object and how fast you must read it back.",
    boundary: "Intelligent-Tiering is for unknown or changing access, with a monitoring cost you should compare. Lifecycle rules move data you understand. Glacier classes are for archives; retrieval time is the constraint that makes them wrong for an RTO measured in minutes. Verify current retrieval options and minimum durations before a cost design.",
    rows: [
      { aspect: "Decide using", values: ["Frequent reads", "Access pattern is unknown", "Infrequent but still immediate reads", "Archive, restore time is acceptable"] },
    ],
    examWording: [{ service: "Intelligent-Tiering", wording: "The team cannot predict which objects will be hot." }],
    skillIds: ["3.4.1"],
    sources: [guide("S3 storage classes", "https://docs.aws.amazon.com/AmazonS3/latest/userguide/storage-class-intro.html")],
  },
  {
    id: "db-ha",
    title: "Multi-AZ vs read replicas vs global tables",
    services: ["RDS Multi-AZ", "Read replicas", "Aurora Global Database", "DynamoDB global tables"],
    summary: "A read replica is a scale-out for reads. It is not automatically the same control as a synchronous standby.",
    boundary: "Multi-AZ failover protects a Regional database endpoint. Read replicas offload reads and can be promoted, with replication lag as the RPO risk. Aurora Global Database and DynamoDB global tables are multi-Region designs. Do not pick global tables only to make a single-Region app 'more available' if the requirement never leaves the Region.",
    rows: [
      { aspect: "Failure domain", values: ["Another AZ", "Read scale; promotion is a decision", "Another Region", "Another Region, active writes depend on your conflict plan"] },
    ],
    examWording: [{ service: "Multi-AZ", wording: "Survive an AZ loss. The app stays in one Region." }],
    skillIds: ["1.5.4", "4.2.1"],
    sources: [guide("RDS Multi-AZ", "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html")],
  },
  {
    id: "secrets",
    title: "Secrets Manager vs Parameter Store",
    services: ["AWS Secrets Manager", "SSM Parameter Store"],
    summary: "Both can hold sensitive configuration. The split is rotation and the secret lifecycle.",
    boundary: "Secrets Manager is the usual choice for database credentials that must rotate and for a resource policy on the secret. Parameter Store fits configuration and simpler secrets, including SecureString. Do not invent a price difference in an answer; name the operational requirement.",
    rows: [
      { aspect: "Choose it when", values: ["A credential must rotate, or a resource policy must share the secret across accounts.", "The value is configuration, or a simple encrypted parameter, and rotation is not the product decision."] },
    ],
    examWording: [{ service: "Secrets Manager", wording: "Rotate the RDS password without embedding it in the template." }],
    skillIds: ["5.1.3"],
    sources: [guide("Secrets Manager", "https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html")],
  },
  {
    id: "policy-types",
    title: "SCP vs RCP vs IAM policy vs boundary vs session policy",
    services: ["SCP", "RCP", "IAM identity policy", "Permissions boundary", "Session policy"],
    summary: "Only identity policies and resource policies grant access. The others restrict.",
    boundary: "An SCP restricts principals in an account and does not grant. An RCP restricts what can happen to resources in the organization; confirm current service coverage. A permissions boundary caps a principal. A session policy caps one assumption. If the question says 'grant the app access', an SCP alone is the wrong tool.",
    rows: [
      { aspect: "Grants access?", values: ["No", "No", "Yes, within other limits", "No", "No"] },
      { aspect: "Attached to", values: ["OU or account", "Resources in the org, for supported services", "User, group, or role", "A principal", "One session"] },
    ],
    examWording: [{ service: "SCP", wording: "Even account admins must be unable to disable the guardrail." }],
    skillIds: ["2.1.3", "2.3.4"],
    sources: [guide("Organizations", "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_introduction.html")],
  },
  {
    id: "identity-products",
    title: "Cognito vs IAM Identity Center vs workload identity",
    services: ["Amazon Cognito", "IAM Identity Center", "IAM Roles Anywhere", "EKS Pod Identity"],
    summary: "Separate human workforce identity, application end users, and machine identity.",
    boundary: "Identity Center is the workforce hub for AWS access and many business applications. Cognito user pools authenticate your application's customers. Cognito identity pools exchange an identity for temporary AWS credentials. Roles Anywhere is for workloads outside AWS that need IAM roles. EKS Pod Identity gives a pod an IAM role. Using IAM users for any of these is usually the trap.",
    rows: [
      { aspect: "Who authenticates", values: ["Your customers", "Your employees", "A server or CI system outside AWS", "A Kubernetes pod"] },
    ],
    examWording: [{ service: "Identity Center", wording: "Corporate staff need SSO into accounts. SCIM removes leavers." }],
    skillIds: ["2.1.1", "2.1.2", "2.1.5"],
    sources: [guide("IAM Identity Center", "https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html")],
  },
  {
    id: "kms-hsm",
    title: "KMS vs CloudHSM",
    services: ["AWS KMS", "AWS CloudHSM"],
    summary: "KMS is the default managed key service. CloudHSM is the dedicated-HSM exception.",
    boundary: "Choose KMS customer managed keys for envelope encryption, key policies, and rotation integrated with AWS services. Choose CloudHSM when a regulation or contract requires a dedicated HSM you control and KMS does not meet that control. CloudHSM is more operational work and is not 'more encrypted'.",
    rows: [
      { aspect: "Integration", values: ["Native with most AWS services", "You integrate through standard cryptographic APIs"] },
      { aspect: "Operations", values: ["AWS operates the HSM fleet behind the API", "You manage clusters, users, and durability of the HSM setup"] },
    ],
    examWording: [{ service: "CloudHSM", wording: "The contract explicitly requires a dedicated HSM in your account." }],
    skillIds: ["2.2.1", "2.2.3"],
    sources: [guide("AWS KMS", "https://docs.aws.amazon.com/kms/latest/developerguide/overview.html")],
  },
  {
    id: "backup",
    title: "AWS Backup vs service-native snapshots",
    services: ["AWS Backup", "EBS snapshots", "RDS snapshots", "DynamoDB backups"],
    summary: "Native snapshots are the mechanism. AWS Backup is the governance plane across accounts and services.",
    boundary: "Use native snapshots or PITR when one service needs a simple copy. Use AWS Backup when the organization needs one policy, cross-account vaults, and a lock that application teams cannot shorten. Backup is not continuous block replication; that is Elastic Disaster Recovery.",
    rows: [
      { aspect: "Central policy", values: ["Organizations backup policies, a vault, and a lock application teams should not shorten.", "One volume's snapshot, unless you build the cross-account policy.", "One database's snapshot or point-in-time restore, unless you build the cross-account policy.", "One table's backup, unless you build the cross-account policy."] },
    ],
    examWording: [{ service: "AWS Backup", wording: "One retention policy across accounts, and teams must not delete the vault." }],
    skillIds: ["4.3.1", "3.4.4"],
    sources: [guide("AWS Backup", "https://docs.aws.amazon.com/aws-backup/latest/devguide/whatisbackup.html")],
  },
  {
    id: "observability",
    title: "CloudWatch vs X-Ray vs OpenTelemetry",
    services: ["Amazon CloudWatch", "AWS X-Ray", "AWS Distro for OpenTelemetry"],
    summary: "Metrics, logs, and traces answer different questions. OpenTelemetry is how you instrument once.",
    boundary: "CloudWatch stores metrics, logs, and alarms. X-Ray and trace-capable tooling show a request across services. ADOT is a distribution of OpenTelemetry so you are not locked to one vendor's SDK. Container Insights is a CloudWatch feature for ECS and EKS, not a separate product decision.",
    rows: [
      { aspect: "Question it answers", values: ["Is the signal outside a threshold?", "Where did this request spend time?", "How do we emit telemetry in an open standard?"] },
    ],
    examWording: [{ service: "Traces", wording: "A request is slow and you must see which hop caused it." }],
    skillIds: ["5.3.1"],
    sources: [guide("Amazon CloudWatch", "https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html")],
  },
  {
    id: "purchasing",
    title: "On-Demand vs Reserved Instances vs Savings Plans vs Spot",
    services: ["On-Demand", "Reserved Instances", "Savings Plans", "Spot"],
    summary: "Commit only to the baseline you trust. Keep interruptible or unpredictable load flexible.",
    boundary: "On-Demand has no commitment. Savings Plans discount compute usage across a family of eligible resources. Reserved Instances are a capacity or billing commitment tied more closely to a specific instance shape; verify whether the question wants a capacity reservation or a discount. Spot can be interrupted and is for fault-tolerant, checkpointed work.",
    rows: [
      { aspect: "Interruption", values: ["No", "No", "No", "Yes"] },
      { aspect: "Typical fit", values: ["Spikes and unknown load", "A known instance family in one Region when capacity reservation matters", "A steady compute baseline", "Batches, CI, and stateless workers that can stop"] },
    ],
    examWording: [{ service: "Spot", wording: "The job can restart and the primary database is not on this capacity." }],
    skillIds: ["3.1.1"],
    sources: [guide("Instance purchasing options", "https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/instance-purchasing-options.html")],
  },
  {
    id: "iac",
    title: "CloudFormation vs CDK",
    services: ["AWS CloudFormation", "AWS CDK"],
    summary: "CDK is a way to write CloudFormation with a programming language. It is not a second deployment service you operate instead of stacks.",
    boundary: "Choose CloudFormation templates when reviewers want YAML or JSON and the resources are straightforward. Choose CDK when loops, types, and constructs remove duplication. Either way, the deployed unit is a stack, and StackSets remain the multi-account deployment tool.",
    rows: [
      { aspect: "What gets reviewed", values: ["The template", "The program and the synthesized template"] },
    ],
    examWording: [{ service: "CDK", wording: "Teams want typed constructs, but stacks must still be the deployment record." }],
    skillIds: ["5.1.1"],
    sources: [guide("AWS CDK", "https://docs.aws.amazon.com/cdk/v2/guide/home.html")],
  },
  {
    id: "deploy-strategies",
    title: "Rolling vs blue/green vs canary",
    services: ["Rolling", "Blue/green", "Canary"],
    summary: "The requirement that matters is how fast you can get off a bad version and how much extra capacity you will pay for.",
    boundary: "Rolling uses less extra capacity and rolls back more slowly. Blue/green keeps the old environment for a fast cutback and costs more while both exist. Canary exposes a slice of users first. Not every compute platform implements every strategy. Verify CodeDeploy's support for the platform in the question.",
    rows: [
      { aspect: "Rollback speed", values: ["Replace batches again", "Shift traffic back", "Stop the shift and drain the small slice"] },
    ],
    examWording: [{ service: "Blue/green", wording: "Immediate rollback with the previous environment still intact." }],
    skillIds: ["5.2.5"],
    sources: [guide("CodeDeploy", "https://docs.aws.amazon.com/codedeploy/latest/userguide/welcome.html")],
  },
  {
    id: "global-routing",
    title: "Route 53 vs Global Accelerator",
    services: ["Amazon Route 53", "AWS Global Accelerator"],
    summary: "Route 53 answers DNS. Global Accelerator gives static anycast entry points onto the AWS network.",
    boundary: "Use Route 53 routing policies for DNS failover, latency, geolocation, or weighted records. DNS changes are cached, so TTL affects failover time. Global Accelerator fits when clients need static addresses and a faster shift of traffic, including non-HTTP workloads. They are often combined, not substitutes in every design.",
    rows: [
      { aspect: "What the client uses", values: ["A DNS name", "Static anycast IP addresses"] },
      { aspect: "Failover speed concern", values: ["Resolver cache and TTL", "Traffic shifts without waiting on DNS TTL"] },
    ],
    examWording: [{ service: "Global Accelerator", wording: "Static IPs and failover that must not wait for DNS caches." }],
    skillIds: ["1.4.5", "4.2.4"],
    sources: [guide("Global Accelerator", "https://docs.aws.amazon.com/global-accelerator/latest/dg/what-is-global-accelerator.html")],
  },
  {
    id: "rag-controls",
    title: "Knowledge Bases vs custom RAG, and Guardrails vs application checks",
    services: ["Amazon Bedrock Knowledge Bases", "Custom RAG", "Amazon Bedrock Guardrails", "Application controls"],
    summary: "A managed knowledge base removes pipeline parts you do not want to operate. It does not remove the need to decide chunking, filters, and what happens when retrieval is empty.",
    boundary: "Choose a Bedrock knowledge base when the managed ingestion and retrieval path fits and you accept its integration model. Build the pipeline when you must control chunking, the vector store, or a retrieval step the managed flow does not provide. Guardrails filter model input and output. They do not replace authorization on tools, human approval, or a test that the retrieved document is the right tenant's data.",
    rows: [
      { aspect: "What it is for", values: ["A managed retrieve-then-generate path. It does not guarantee the answer is fresh or right.", "A pipeline you control when chunking, the index, or a retrieval step must be yours.", "Filters on the model exchange. Not a substitute for IAM on a tool.", "Authorization, a tenant check, and human approval around the action."] },
    ],
    examWording: [{ service: "Guardrails plus Step Functions", wording: "Block unsafe output and require a human before a consequential tool runs." }],
    skillIds: ["1.2.4", "2.5.1", "2.5.3"],
    sources: [guide("Amazon Bedrock", "https://docs.aws.amazon.com/bedrock/latest/userguide/what-is-bedrock.html")],
  },
]);
