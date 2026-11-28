import type { ComparisonRow } from "../types";

/**
 * Decision rows added where scaling, durability, security, or networking
 * changes the architectural choice. No prices, quotas, or invented limits.
 */
export const DECISION_ROWS: Record<string, ComparisonRow[]> = {
  messaging: [
    {
      aspect: "Scaling",
      values: [
        "Add competing consumers. One message is processed by one worker.",
        "Add subscribers. Each subscriber gets its own copy.",
        "Add rules and targets. The bus is not a competing-consumer queue.",
        "Add shards or split the partition key. A hot key does not scale by adding readers.",
        "Add partitions or brokers. Client and cluster capacity are both part of the design.",
      ],
    },
    {
      aspect: "Durability",
      values: [
        "The message stays until it is deleted or its retention ends. It is not a replay log after that.",
        "Delivery to subscribers, not a consumer log you can re-read later.",
        "An archive, when you turn it on, is a separate replay feature. The bus itself is not the system of record.",
        "Records stay for the retention window you configure. Consumers choose a position.",
        "The log stays for the topic retention you configure. Consumers choose an offset.",
      ],
    },
    {
      aspect: "Security boundary",
      values: [
        "IAM and queue policies decide who can send or receive. Encrypt the payload when the data requires it.",
        "Topic policy plus subscription confirmation. A subscriber you did not confirm should not get a copy.",
        "Event bus resource policy is what makes a cross-account rule legitimate.",
        "IAM on the stream. A consumer with Read can replay retained data.",
        "Network placement plus Kafka or IAM auth. Do not treat a cluster security group as the only control.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "AWS API. Private access is an interface endpoint, not a broker in your subnet.",
        "AWS API. Private access is an interface endpoint.",
        "AWS API. Private access is an interface endpoint. Cross-account is a policy, not a route.",
        "Data plane can stay on a VPC endpoint. It is still not a database in your subnet.",
        "Brokers live in a VPC. Clients need a network path and an auth path.",
      ],
    },
  ],
  workflows: [
    {
      aspect: "Scaling",
      values: [
        "Long-running executions. The start rate is the constraint to verify, not the length of a wait.",
        "High-rate, short orchestrations.",
        "Function concurrency is the scale unit. Verify current durable execution limits before you promise a rate.",
      ],
    },
    {
      aspect: "Durability",
      values: [
        "Execution history is the operator's record of each state.",
        "History is shorter. Do not make Express the audit log of record.",
        "Checkpoints and replay inside the function. The Lambda guide checked on 28 November 2026 describes executions up to one year, history retention you set, and replay that skips completed steps. Confirm the current page before you depend on a figure.",
      ],
    },
    {
      aspect: "Security boundary",
      values: [
        "An execution role per workflow, and a narrower role for each task that can have one.",
        "Same IAM model, less history to investigate a bad transition.",
        "The function role. Checkpoint data is execution state, so its key and retention matter.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "A state can call a task in a VPC. The state machine is not itself a subnet route.",
        "Same. A VPC task still needs its own subnets and security groups.",
        "The function can join a VPC. That does not make the durable execution a network path.",
      ],
    },
  ],
  containers: [
    {
      aspect: "Scaling",
      values: [
        "Service desired count, with a capacity provider underneath.",
        "Replica count, plus node capacity unless the pods use Fargate.",
        "Task or pod count. You do not scale by adding instances you manage.",
      ],
    },
    {
      aspect: "Durability",
      values: [
        "Tasks are replaceable. State belongs in a store outside the task.",
        "Pods are replaceable. A node disk is not the system of record.",
        "Fargate is capacity, not storage. State still belongs outside the task or pod.",
      ],
    },
    {
      aspect: "Security boundary",
      values: [
        "Task role for the application and a separate execution role for image pull and logs.",
        "Kubernetes RBAC plus a pod identity or IRSA role. A cluster-admin binding is not the workload role.",
        "Fargate removes the host, not the task or pod role.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "awsvpc places an ENI in your subnet. Security groups are the network control.",
        "Pod networking is the VPC CNI or another plugin you operate, unless Fargate places the pod.",
        "Tasks and pods still need subnets, security groups, and a path to their dependencies.",
      ],
    },
  ],
  connectivity: [
    {
      aspect: "Scaling",
      values: [
        "Each new VPC is another peering and another route. The mesh grows poorly.",
        "Attachments land on a hub. Route tables segment who can reach whom.",
        "Consumers and endpoints scale without adding routes to the provider VPC.",
      ],
    },
    {
      aspect: "Security boundary",
      values: [
        "You expose the CIDRs you route. Peering is not a service firewall.",
        "You still expose routed CIDRs. Segmentation is a route-table decision.",
        "You expose one service, not the provider's routes.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "Point to point, not transitive, and overlapping CIDRs do not peer.",
        "Transitive hub. Overlapping CIDRs still do not route.",
        "No merged routes, so overlapping CIDRs are allowed.",
      ],
    },
  ],
  "hybrid-link": [
    {
      aspect: "Scaling",
      values: [
        "Throughput is the port you ordered. Changing it is a connection change, not a slider in the app.",
        "Throughput shares the internet path. It is not a reserved port.",
      ],
    },
    {
      aspect: "Security boundary",
      values: [
        "The dedicated connection is not IPsec by itself. Encrypt above it, or use a MAC security option the current Direct Connect page lists for that port.",
        "IPsec is the path.",
      ],
    },
    {
      aspect: "Durability",
      values: [
        "One connection is one failure domain. A second connection, or a VPN, is the redundant design.",
        "One tunnel is one failure domain. A second tunnel is the redundant design.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "Private path into a virtual interface, then a gateway or Transit Gateway.",
        "Tunnels to a virtual private gateway or Transit Gateway over the internet.",
      ],
    },
  ],
  ingress: [
    {
      aspect: "Scaling",
      values: [
        "Horizontal HTTP load balancing to targets you register.",
        "Horizontal TCP, UDP, or TLS passthrough. It does not become an HTTP router.",
        "Request rate you throttle with usage plans and account quotas you must verify.",
        "Edge cache absorbs repeat reads. The origin still has to survive a cache miss.",
      ],
    },
    {
      aspect: "Security boundary",
      values: [
        "Listener rules, security groups, and optionally WAF. It does not authenticate an API key for you.",
        "Security groups and TLS. No path or host rules, and no application authorizer.",
        "IAM, a Lambda authorizer, or a JWT, plus throttling. That is the reason to choose it over a load balancer alone.",
        "TLS at the edge, signed URLs or signed cookies, and optionally WAF. The origin should not be the public door.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "Regional HTTP endpoint with targets in a VPC.",
        "Static or zonal addresses, including non-HTTP protocols.",
        "A managed API endpoint. It is not a load balancer you place in a subnet.",
        "Global edge in front of an origin.",
      ],
    },
  ],
  databases: [
    {
      aspect: "Scaling",
      values: [
        "Storage grows separately from the instances. Reads scale with replicas. Writes still land on the writer.",
        "Instance size and replicas. Writes still land on the primary.",
        "Partition throughput. A bigger instance is not the first move when the key is hot.",
        "More nodes for scan and aggregation capacity. It is not the checkout write path.",
      ],
    },
    {
      aspect: "Durability",
      values: [
        "Aurora storage is replicated across AZs in the Region. A Regional failure still needs a cross-Region design.",
        "Durability of the instance depends on the Multi-AZ choice. A single instance is not that choice.",
        "The table is a Regional service replicated across AZs. You do not operate its volumes.",
        "Snapshots and the cluster are the recovery story. It is not an OLTP standby.",
      ],
    },
    {
      aspect: "Security boundary",
      values: [
        "Database authentication, and IAM authentication where the engine supports it, inside a VPC.",
        "Database users or IAM authentication where supported, inside a VPC.",
        "IAM is the API authorization. A table policy is not the same as a SQL grant.",
        "Database users or IAM, inside a VPC.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "Runs in your VPC.",
        "Runs in your VPC.",
        "AWS API. Private access is a gateway endpoint, not an instance in a subnet.",
        "Runs in your VPC.",
      ],
    },
  ],
  storage: [
    {
      aspect: "Scaling",
      values: [
        "Request rate and storage grow without you choosing a volume size first.",
        "You choose volume size and IOPS. Those are the scale knobs.",
        "Shared file throughput. The mode is a design choice you verify for the current file system.",
        "Depends on the FSx type. Verify that type before you treat FSx as one performance number.",
      ],
    },
    {
      aspect: "Durability",
      values: [
        "Regional object durability. An instance failure does not remove the object.",
        "The volume is in one AZ. A snapshot is how a copy outlives that volume.",
        "A Regional file system when you choose the multi-AZ mode. Verify the mode.",
        "Depends on the FSx deployment. Do not assume every FSx type is multi-AZ.",
      ],
    },
    {
      aspect: "Security boundary",
      values: [
        "Bucket policy, IAM, and Block Public Access.",
        "Who can attach the volume, plus encryption. It is not a public object API.",
        "POSIX permissions on the files, and IAM for the file-system API.",
        "The protocol's own permissions, such as SMB or the specific FSx ACL model.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "Gateway or interface endpoint. Nothing is mounted.",
        "Attached to an instance in one AZ.",
        "Mount targets in your subnets.",
        "Endpoints in your VPC. The exact interface depends on the FSx type.",
      ],
    },
  ],
  "s3-classes": [
    {
      aspect: "Durability",
      values: [
        "Same Regional object store. The class is for frequent reads.",
        "Same object store. Tiering changes where the bytes sit, not which service owns them.",
        "Same object store. Infrequent access does not mean a second durability system.",
        "Same object store. Retrieval is a separate step. The class is wrong when the RTO is minutes and you have not verified a retrieval option that meets it.",
      ],
    },
    {
      aspect: "Security boundary",
      values: [
        "Bucket policy and encryption. The class does not change who can read the object.",
        "Bucket policy and encryption. The class does not change who can read the object.",
        "Bucket policy and encryption. The class does not change who can read the object.",
        "Bucket policy and encryption. The class does not change who can read the object.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "Same bucket endpoints.",
        "Same bucket endpoints.",
        "Same bucket endpoints.",
        "Same bucket endpoints. A restore does not create a new network path.",
      ],
    },
  ],
  "db-ha": [
    {
      aspect: "Scaling",
      values: [
        "Failover capacity, not extra read throughput.",
        "Extra read throughput. The writer does not get faster.",
        "Reads in another Region. Write forwarding sends secondary writes to the primary. It is not an independent writer.",
        "Multi-Region writes are part of the design. It is not a read replica.",
      ],
    },
    {
      aspect: "Durability",
      values: [
        "Synchronous standby in another AZ. RPO inside the Region is the Multi-AZ contract, not a Regional disaster contract.",
        "Asynchronous. Promotion can lose the unreplicated lag.",
        "Asynchronous cross-Region storage. RPO is the replication lag you measure.",
        "Replication to other Regions. Conflict handling is part of the design, not an afterthought.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "Stays in one Region.",
        "Can be another Region, and then it is a DR design with lag.",
        "Cross-Region by definition.",
        "Cross-Region by definition.",
      ],
    },
  ],
  secrets: [
    {
      aspect: "Security boundary",
      values: [
        "Automatic rotation and a resource policy are the reasons to choose it. The value stays out of the template.",
        "SecureString encrypts a parameter. You own rotation unless you build it.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "Private access is an interface endpoint. The endpoint does not choose the product.",
        "Private access is an interface endpoint. The endpoint does not choose the product.",
      ],
    },
  ],
  "policy-types": [
    {
      aspect: "Security scope",
      values: [
        "Principals in the attached account or OU, except the management account and service-linked roles.",
        "Supported resources in the organization, including principals outside the account where the service is covered. The service list changes.",
        "Grants for one user, group, or role.",
        "A ceiling on one principal. It does not grant.",
        "A ceiling on one session. It does not grant.",
      ],
    },
  ],
  "identity-products": [
    {
      aspect: "Security boundary",
      values: [
        "Your application's users. User pools authenticate them. Identity pools exchange an identity for temporary AWS credentials.",
        "Your workforce. Permission sets and group membership, including leavers removed by the identity source.",
        "A workload outside AWS. Certificates anchor the role. Do not ship an access key instead.",
        "One pod's role. Do not put a node's role on every pod.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "An identity endpoint the app calls. It is not a directory you run in a subnet.",
        "Sign-in and account access. It does not join a server to a domain.",
        "The outside workload calls AWS to assume a role.",
        "The association is in the cluster. No long-lived key on the pod.",
      ],
    },
  ],
  "kms-hsm": [
    {
      aspect: "Scaling",
      values: [
        "API request quotas. Verify them. You do not add HSMs.",
        "Throughput is the cluster you size. A single HSM is a capacity and availability choice.",
      ],
    },
    {
      aspect: "Durability",
      values: [
        "AWS operates key availability in the Region. You still have to prevent a key policy lockout.",
        "You design the number of HSMs and the AZs. One HSM is not a durable cluster.",
      ],
    },
    {
      aspect: "Security boundary",
      values: [
        "Key policy and grants. The private key material of an AWS-managed HSM stays with KMS.",
        "You administer HSM users. Choose it when a dedicated HSM is the requirement, not because it is 'more encrypted'.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "Regional API. Private access is an interface endpoint.",
        "HSMs are placed in your VPC.",
      ],
    },
  ],
  backup: [
    {
      aspect: "Durability",
      values: [
        "Recovery points in a vault. Cross-Region and cross-account copies are configuration, not the default.",
        "A snapshot outlives the volume. The volume itself remains one AZ.",
        "A snapshot or a PITR window outlives the instance. It is not a synchronous standby.",
        "PITR or an on-demand backup outlives the table. It is not a global table.",
      ],
    },
    {
      aspect: "Security boundary",
      values: [
        "Vault policies and a vault lock, separate from the resource's own IAM.",
        "Who can copy or share the snapshot, and which key encrypts it.",
        "Who can copy or restore the snapshot, and which key encrypts it.",
        "Backup permissions are separate from the table's data-plane permissions.",
      ],
    },
  ],
  observability: [
    {
      aspect: "Scaling",
      values: [
        "Metric and log volume. High-cardinality dimensions become a cost and a noise problem.",
        "Trace sampling. Tracing every request is a design you must be able to pay for and store.",
        "The SDK emits telemetry. The backend you choose still has to accept the volume.",
      ],
    },
    {
      aspect: "Security boundary",
      values: [
        "Logs and metrics can contain customer data. Retention, encryption, and who can read the log group are the control.",
        "Traces can contain payloads and identifiers. Sampling and redaction belong in the design.",
        "The collector is not an authorization boundary. IAM on the destination still applies.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "Agents and tasks need a path to the CloudWatch endpoints, or an endpoint in the VPC.",
        "The application emits spans to the daemon or endpoint you place.",
        "The collector runs where you put it, often beside the workload, and forwards out.",
      ],
    },
  ],
  purchasing: [
    {
      aspect: "Scaling",
      values: [
        "No commitment. Use it for the uncertain portion.",
        "A commitment tied more closely to an instance shape. Verify whether the question wants a discount or reserved capacity.",
        "A spend commitment across eligible compute. It follows usage as you change families, within the plan you bought.",
        "Spare capacity. It is not a baseline you can promise to keep.",
      ],
    },
    {
      aspect: "Durability of capacity",
      values: [
        "No capacity is held for you.",
        "A zonal Reserved Instance is the purchasing option associated with capacity in one AZ. A regional Reserved Instance is a billing discount. Confirm the current purchasing page before you treat one as the other.",
        "A billing discount. It does not reserve an AZ's capacity.",
        "Can disappear. Checkpoint the work.",
      ],
    },
  ],
  "deploy-strategies": [
    {
      aspect: "Scaling",
      values: [
        "Little extra capacity. The old and new versions share the fleet while batches move.",
        "You pay for two environments until you shut the idle one down.",
        "A small slice of extra traffic, then a wider shift if the slice is healthy.",
      ],
    },
    {
      aspect: "Durability of the previous version",
      values: [
        "The previous task definition or revision is still in the registry, but the running fleet has moved on in batches.",
        "The previous environment stays intact until you delete it.",
        "The previous version still serves everyone who is not on the slice.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "The same listener keeps serving. Targets change underneath.",
        "Traffic shifts between two target groups or two environments.",
        "A weighted shift. The listener and the weights are the control.",
      ],
    },
  ],
  "global-routing": [
    {
      aspect: "Scaling",
      values: [
        "DNS answers. The records do not carry the traffic.",
        "Anycast entry points onto the AWS network, in front of Regional endpoints.",
      ],
    },
    {
      aspect: "Security boundary",
      values: [
        "DNS is not authentication. A health check is not an authorization policy.",
        "Static addresses help allow-lists. They do not authenticate the caller.",
      ],
    },
    {
      aspect: "Networking",
      values: [
        "Resolvers cache the answer. TTL is part of the failover time.",
        "Traffic moves without waiting for DNS caches. Non-HTTP listeners fit here.",
      ],
    },
  ],
  "rag-controls": [
    {
      aspect: "Scaling",
      values: [
        "Managed ingestion and retrieval. Verify current corpus limits before you promise a size.",
        "You scale the index and the embedding jobs.",
        "Applied to the model call. It does not scale the tool.",
        "Your own tier. Independent of the model filter.",
      ],
    },
    {
      aspect: "Security boundary",
      values: [
        "The retriever must only see documents the caller may read. A shared knowledge base is not a tenant boundary.",
        "You put the tenant filter in the query. A shared index without it leaks.",
        "Filters topics, words, and sensitive data on the model exchange. It does not authorize a tool.",
        "IAM, a human approval, and a tenant check. A passing guardrail does not make a consequential action safe.",
      ],
    },
    {
      aspect: "Freshness",
      values: [
        "Ingestion lag is a design input. A grounded answer can still be stale.",
        "You choose the sync. Stale chunks are still your defect.",
        "Not a data store.",
        "Not a data store.",
      ],
    },
  ],
};
