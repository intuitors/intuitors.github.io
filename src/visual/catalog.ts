export interface VisualSource {
  title: string;
  url: string;
  verified: string;
  note: string;
}

export interface VisualServiceLink {
  id: string;
  name: string;
}

export interface VisualEntry {
  id: string;
  title: string;
  summary: string;
  practice: string;
  skillIds: string[];
  services: VisualServiceLink[];
  sources: VisualSource[];
  lastVerified: string;
  illustrative: boolean;
  href: string;
  examFocus: string;
  callout: string;
}

const VERIFIED = "2026-11-28";

export const VISUALS: VisualEntry[] = [
  {
    id: "landing-zone",
    title: "Multi-account landing zone",
    summary: "An illustrative organization: management account, example security and workload accounts, Identity Center, centralized logging, a shared network, and an SCP boundary.",
    practice: "Select a component, switch the identity, logging, network, and policy lenses, and read the trust boundary that each arrow names.",
    skillIds: ["2.3.1", "2.3.2", "2.3.3", "2.3.4", "2.1.1", "2.1.3"],
    services: [
      { id: "control-tower", name: "AWS Control Tower" },
      { id: "organizations", name: "AWS Organizations" },
      { id: "identity-center", name: "IAM Identity Center" },
      { id: "cloudtrail", name: "AWS CloudTrail" },
      { id: "ram", name: "AWS RAM" },
      { id: "tgw", name: "AWS Transit Gateway" },
      { id: "guardduty", name: "Amazon GuardDuty" },
      { id: "config", name: "AWS Config" },
      { id: "security-hub", name: "AWS Security Hub" },
    ],
    sources: [
      {
        title: "What is AWS Control Tower?",
        url: "https://docs.aws.amazon.com/controltower/latest/userguide/what-is-control-tower.html",
        verified: VERIFIED,
        note: "Fetched for this prototype. Orchestration of Organizations, Service Catalog, and IAM Identity Center; landing zone, controls, and Account Factory. The page does not freeze one mandatory account list.",
      },
      {
        title: "Service control policies",
        url: "https://docs.aws.amazon.com/organizations/latest/userguide/orgs_manage_policies_scps.html",
        verified: VERIFIED,
        note: "Re-checked on 28 November 2026. SCPs do not grant access, do not affect the management account, and do not affect service-linked roles. The Organizations introduction was not re-opened in this pass. This prototype does not paste an RCP service list.",
      },
    ],
    lastVerified: VERIFIED,
    illustrative: true,
    href: "/studio/landing-zone",
    examFocus: "An SCP is a maximum. It does not grant access, it does not replace Identity Center, and it does not store the logs.",
    callout: "Illustrative reference architecture, not a mandatory Control Tower layout. Account names such as the log account and the audit account are teaching examples.",
  },
  {
    id: "transit-gateway",
    title: "Transit Gateway and hybrid connectivity",
    summary: "VPC attachments, separate Transit Gateway route tables, Direct Connect as a primary path, and Site-to-Site VPN as a designed alternate.",
    practice: "Select a path, inspect the route tables, and withdraw the Direct Connect advertisement to see when the VPN alternate becomes preferred.",
    skillIds: ["1.3.1", "2.3.3", "3.2.4", "1.4.3"],
    services: [
      { id: "tgw", name: "AWS Transit Gateway" },
      { id: "dx", name: "AWS Direct Connect" },
      { id: "vpn", name: "AWS Site-to-Site VPN" },
      { id: "vpc", name: "Amazon VPC" },
      { id: "ram", name: "AWS RAM" },
    ],
    sources: [
      {
        title: "How transit gateways work",
        url: "https://docs.aws.amazon.com/vpc/latest/tgw/how-transit-gateways-work.html",
        verified: VERIFIED,
        note: "Re-checked on 28 November 2026, including association, propagation, the same-CIDR order, ECMP limits, the backup-route sentence, appliance mode, and network-function attachments. No price and no MED number are copied. The diagram states the Direct Connect versus VPN subset, not the whole order.",
      },
    ],
    lastVerified: VERIFIED,
    illustrative: true,
    href: "/studio/transit-gateway",
    examFocus: "No route means no path. Transit Gateway does not automatically isolate attachments or fail over to a VPN you did not design.",
    callout: "Illustrative network. Failover in the simulation is routing behaviour of a designed alternate, not an automatic Transit Gateway feature.",
  },
  {
    id: "disaster-recovery",
    title: "Multi-Region disaster recovery",
    summary: "Backup and restore, pilot light, warm standby, and multi-site active/active, compared by footprint and by qualitative recovery needs.",
    practice: "Change recovery time, recovery point, cost, and complexity, then step through detection, data, traffic redirection, and validation.",
    skillIds: ["4.2.1", "4.2.2", "4.2.3", "4.2.4", "4.2.5"],
    services: [
      { id: "backup", name: "AWS Backup" },
      { id: "drs", name: "AWS Elastic Disaster Recovery" },
      { id: "route53", name: "Amazon Route 53" },
      { id: "arc", name: "Amazon Application Recovery Controller" },
      { id: "global-accelerator", name: "AWS Global Accelerator" },
      { id: "resilience-hub", name: "AWS Resilience Hub" },
      { id: "aurora", name: "Amazon Aurora" },
    ],
    sources: [
      {
        title: "Disaster recovery options in the cloud",
        url: "https://docs.aws.amazon.com/whitepapers/latest/disaster-recovery-workloads-on-aws/disaster-recovery-options-in-the-cloud.html",
        verified: VERIFIED,
        note: "Re-read on 28 November 2026 through the end of the page. Four strategies. Hot standby is active/passive at full capacity, not a fifth pattern. Pilot light cannot serve until extra action. Warm standby can serve at reduced capacity. No universal RTO, RPO, price, or Aurora promotion time is copied.",
      },
    ],
    lastVerified: VERIFIED,
    illustrative: true,
    href: "/studio/disaster-recovery",
    examFocus: "Match the pattern to the recovery time, recovery point, and cost the stem actually accepts. The most resilient pattern is not the default answer.",
    callout: "Illustrative comparison. Actual RTO and RPO depend on the workload, replication, automation, testing, and configuration. Nothing here is a guaranteed time or a price.",
  },
  {
    id: "event-patterns",
    title: "Event-driven patterns",
    summary: "Event routing, a queue backlog, and pub/sub fan-out, with filtering, a dead-letter queue, and failure isolation shown only where the service provides them.",
    practice: "Switch patterns, step or play the flow, and turn on a failed consumer to see what holds the work.",
    skillIds: ["1.1.1", "5.4.1"],
    services: [
      { id: "eventbridge", name: "Amazon EventBridge" },
      { id: "sqs", name: "Amazon SQS" },
      { id: "sns", name: "Amazon SNS" },
      { id: "lambda", name: "AWS Lambda" },
    ],
    sources: [
      {
        title: "Amazon EventBridge user guide",
        url: "https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html",
        verified: VERIFIED,
        note: "Re-fetched on 28 November 2026. The animated path is the classic rule-and-target bus. The page also describes a newer custom event bus, pipes, and a scheduler. No retention period or retry count is copied. An archive is not the SQS backlog.",
      },
      {
        title: "Amazon SQS developer guide",
        url: "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html",
        verified: VERIFIED,
        note: "Welcome page and FIFO delivery-logic page re-fetched on 28 November 2026. A visibility timeout hides a message until delete or expiry. Standard queues are at-least-once. FIFO order is per message group. No receive count is invented here.",
      },
      {
        title: "Amazon SNS developer guide",
        url: "https://docs.aws.amazon.com/sns/latest/dg/welcome.html",
        verified: VERIFIED,
        note: "Welcome page re-fetched on 28 November 2026. Fan-out delivers a copy to each subscription, including SQS and Lambda. FIFO topics exist for ordering with message groups. The topic is not the competing-consumer backlog.",
      },
      {
        title: "AWS Lambda developer guide",
        url: "https://docs.aws.amazon.com/lambda/latest/dg/welcome.html",
        verified: VERIFIED,
        note: "Welcome and asynchronous invocation pages re-fetched on 28 November 2026. This picture uses an event function. No retry count is copied.",
      },
    ],
    lastVerified: VERIFIED,
    illustrative: true,
    href: "/studio/event-patterns",
    examFocus: "A bus routes. A queue holds a competing backlog. A notification fan-out copies the event to subscribers. Compute does not store the work.",
    callout: "Illustrative flows. An EventBridge archive is a replay feature this studio does not simulate. It is not the competing-consumer backlog.",
  },
  {
    id: "database-tree",
    title: "Database decision tree",
    summary: "One question at a time across operational, analytical, search, and cache jobs, ending in a shortlist with assumptions and alternatives.",
    practice: "Answer, go back, restart, and read when the requirements are too thin or contradict each other.",
    skillIds: ["1.5.3", "1.5.4", "1.5.6", "1.5.2", "1.1.2"],
    services: [
      { id: "rds", name: "Amazon RDS" },
      { id: "aurora", name: "Amazon Aurora" },
      { id: "dynamodb", name: "Amazon DynamoDB" },
      { id: "elasticache", name: "Amazon ElastiCache" },
      { id: "dax", name: "DynamoDB Accelerator" },
      { id: "redshift", name: "Amazon Redshift" },
      { id: "opensearch", name: "Amazon OpenSearch Service" },
    ],
    sources: [
      {
        title: "Using Amazon Aurora Global Database",
        url: "https://docs.aws.amazon.com/AmazonRDS/latest/AuroraUserGuide/aurora-global-database.html",
        verified: VERIFIED,
        note: "Re-fetched on 28 November 2026, with the Aurora overview. Only the primary cluster performs writes. Secondary clusters are read-only. Write forwarding sends writes to the primary. No promotion time, latency, or storage quota is copied.",
      },
      {
        title: "Amazon RDS user guide",
        url: "https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html",
        verified: VERIFIED,
        note: "Re-fetched on 28 November 2026. Multi-AZ is an Availability Zone design. A cross-Region read replica is a different Region. No failover time is copied.",
      },
      {
        title: "Amazon DynamoDB developer guide",
        url: "https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/Introduction.html",
        verified: VERIFIED,
        note: "Re-fetched on 28 November 2026. Transactions exist. Global tables are multi-active. DAX is the DynamoDB accelerator. No transaction size, latency number, or free-tier quota is copied.",
      },
      {
        title: "What is Amazon ElastiCache?",
        url: "https://docs.aws.amazon.com/AmazonElastiCache/latest/dg/WhatIs.html",
        verified: VERIFIED,
        note: "Re-fetched on 28 November 2026. The older elasticache/latest URL did not resolve. In-memory cache for Valkey, Memcached, and Redis OSS. Valkey durability can persist cache data. This tree still does not treat the cache as the system of record.",
      },
      {
        title: "Amazon Redshift getting started",
        url: "https://docs.aws.amazon.com/redshift/latest/dg/welcome.html",
        verified: VERIFIED,
        note: "Re-fetched on 28 November 2026. Redshift is the data-warehouse shortlist, not the OLTP primary. No capacity number is copied.",
      },
      {
        title: "What is Amazon OpenSearch Service?",
        url: "https://docs.aws.amazon.com/opensearch-service/latest/developerguide/what-is.html",
        verified: VERIFIED,
        note: "Re-fetched on 28 November 2026. OpenSearch Service is the search shortlist, not the system of record. Node and storage figures on the page are not copied.",
      },
    ],
    lastVerified: VERIFIED,
    illustrative: false,
    href: "/studio/database-tree",
    examFocus: "Start from the access pattern and the transaction, not from the service you remember last. A cache and a warehouse are not the OLTP system of record.",
    callout: "A teaching shortlist, not a substitute for workload analysis. If the answers conflict or stay vague, the tree says so instead of forcing a service.",
  },
];

const BY_ID = new Map(VISUALS.map((entry) => [entry.id, entry]));

export function visualById(id: string): VisualEntry | undefined {
  return BY_ID.get(id);
}

export function visualsForSkill(skillId: string): VisualEntry[] {
  return VISUALS.filter((entry) => entry.skillIds.includes(skillId));
}

export function visualsForService(serviceId: string): VisualEntry[] {
  return VISUALS.filter((entry) => entry.services.some((service) => service.id === serviceId));
}

export function visualsForSkills(skillIds: readonly string[]): VisualEntry[] {
  const wanted = new Set(skillIds);
  return VISUALS.filter((entry) => entry.skillIds.some((id) => wanted.has(id)));
}
