export type DbJob = "operational" | "analytical" | "search" | "cache";
export type DbModel = "relational" | "key" | "mixed";
export type DbTransaction = "multi" | "single" | "eventual";
export type DbScale = "steady" | "spiky" | "unknown";
export type DbLatency = "ordinary" | "memory" | "unknown";
export type DbGeo = "one" | "read" | "write";
export type DbCache = "none" | "general" | "dax";

export interface DbAnswers {
  job?: DbJob;
  model?: DbModel;
  transaction?: DbTransaction;
  scale?: DbScale;
  latency?: DbLatency;
  geo?: DbGeo;
  cache?: DbCache;
}

export type DbKey = keyof DbAnswers;

export interface DbQuestion {
  key: DbKey;
  prompt: string;
  why: string;
  options: { id: string; label: string }[];
}

export interface DbResult {
  status: "recommendation" | "insufficient" | "conflict";
  title: string;
  summary: string;
  assumptions: string[];
  alternatives: string[];
  wouldChange: string[];
  serviceIds: string[];
}

const JOB: DbQuestion = {
  key: "job",
  prompt: "What is the primary job of this store?",
  why: "A warehouse, a search index, a cache, and an operational database fail different stems. The job comes before the product name.",
  options: [
    { id: "operational", label: "Operational reads and writes for the application" },
    { id: "analytical", label: "Analytical queries across a large history" },
    { id: "search", label: "Search or exploration of logs and documents" },
    { id: "cache", label: "A cache in front of some other system of record" },
  ],
};

const MODEL: DbQuestion = {
  key: "model",
  prompt: "How does the application find the data?",
  why: "Joins and constraints point at a relational engine. Access by a known key points at a key-value or document store. A mixed answer is not enough to choose.",
  options: [
    { id: "relational", label: "Tables, joins, and constraints" },
    { id: "key", label: "A known key, or a document looked up by that key" },
    { id: "mixed", label: "Both, and I cannot say which one dominates" },
  ],
};

const TRANSACTION: DbQuestion = {
  key: "transaction",
  prompt: "What has to succeed or fail together?",
  why: "Several records in one commit is a different requirement from a single item. Eventual consistency does not remove a relational constraint you still need.",
  options: [
    { id: "multi", label: "Several records must commit or roll back together" },
    { id: "single", label: "One item at a time is enough" },
    { id: "eventual", label: "A short lag between copies is acceptable" },
  ],
};

const SCALE: DbQuestion = {
  key: "scale",
  prompt: "What does the throughput look like?",
  why: "Spiky or very large throughput changes how you scale reads and how you avoid a single hot writer. Unknown throughput means the shortlist must stay conditional.",
  options: [
    { id: "steady", label: "Steady and moderate" },
    { id: "spiky", label: "Spiky, or large enough that a single writer worries you" },
    { id: "unknown", label: "Unknown" },
  ],
};

const LATENCY: DbQuestion = {
  key: "latency",
  prompt: "What latency does the stem actually require?",
  why: "In-memory latency is a cache conversation. It does not turn the cache into the durable store. Ordinary application latency leaves the database as the direct dependency.",
  options: [
    { id: "ordinary", label: "Ordinary application latency is enough" },
    { id: "memory", label: "The hot path needs an in-memory cache" },
    { id: "unknown", label: "Unknown" },
  ],
};

const GEO: DbQuestion = {
  key: "geo",
  prompt: "Where does the data need to be?",
  why: "One Region, read replicas in other Regions, and writes in more than one Region are different designs. A global read replica is not permission to write everywhere.",
  options: [
    { id: "one", label: "One Region" },
    { id: "read", label: "Reads in other Regions, writes in one" },
    { id: "write", label: "Writes in more than one Region" },
  ],
};

const CACHE: DbQuestion = {
  key: "cache",
  prompt: "Do you want a cache in front of the system of record?",
  why: "ElastiCache is a general cache. DAX is a DynamoDB accelerator. Neither one replaces the database the stem is choosing.",
  options: [
    { id: "none", label: "No cache" },
    { id: "general", label: "A general cache" },
    { id: "dax", label: "A cache specifically in front of DynamoDB" },
  ],
};

const ORDER: DbKey[] = ["job", "model", "transaction", "scale", "latency", "geo", "cache"];

export function dbQuestions(answers: DbAnswers): DbQuestion[] {
  const questions = [JOB];
  if (answers.job !== "operational") return questions;
  questions.push(MODEL);
  if (answers.model === undefined || answers.model === "mixed") return questions;
  questions.push(TRANSACTION, SCALE, LATENCY, GEO, CACHE);
  return questions;
}

export function dbAnsweredCount(answers: DbAnswers): number {
  return ORDER.filter((key) => answers[key] !== undefined).length;
}

export function dbBack(answers: DbAnswers): DbAnswers {
  const keys = ORDER.filter((key) => answers[key] !== undefined);
  const last = keys[keys.length - 1];
  if (!last) return {};
  const next = { ...answers };
  delete next[last];
  return next;
}

export function dbProgress(answers: DbAnswers): { current: number; total: number; finished: boolean; label: string } {
  const questions = dbQuestions(answers);
  const finished = questions.every((question) => answers[question.key] !== undefined);
  const answered = questions.filter((question) => answers[question.key] !== undefined).length;
  if (!answers.job) {
    return { current: 1, total: 1, finished: false, label: "Question 1. Later questions depend on this answer." };
  }
  if (answers.job === "operational" && answers.model === undefined) {
    return { current: 2, total: 7, finished: false, label: "Question 2 of up to 7. A mixed model stops here. A clear model continues." };
  }
  const total = answers.job !== "operational" ? 1 : answers.model === "mixed" ? 2 : 7;
  const current = finished ? total : answered + 1;
  return {
    current,
    total,
    finished,
    label: finished ? "Recommendation" : `Question ${current} of ${total}`,
  };
}

export function dbResult(answers: DbAnswers): DbResult | null {
  const progress = dbProgress(answers);
  if (!progress.finished || !answers.job) return null;
  if (answers.job === "analytical") return analytical();
  if (answers.job === "search") return search();
  if (answers.job === "cache") return cacheOnly();
  if (answers.model === "mixed") return mixed();
  if (!answers.model || !answers.transaction || !answers.scale || !answers.latency || !answers.geo || !answers.cache) return null;
  if (answers.model === "relational" && answers.geo === "write") return relationalWriteConflict(answers);
  if (answers.model === "relational") return relational(answers);
  return keyValue(answers);
}

function result(
  status: DbResult["status"],
  title: string,
  summary: string,
  assumptions: string[],
  alternatives: string[],
  wouldChange: string[],
  serviceIds: string[],
): DbResult {
  return { status, title, summary, assumptions, alternatives, wouldChange, serviceIds };
}

function analytical(): DbResult {
  return result(
    "recommendation",
    "Amazon Redshift",
    "The shortlist starts at a columnar warehouse because the job is analytical history, not the application’s checkout transaction.",
    ["Queries scan a large history.", "The operational system of record stays somewhere else and feeds this store."],
    ["If the data already lives as files and you only need occasional SQL, a query-in-place approach is a different operating model. Confirm the product. Do not treat the warehouse as the OLTP primary."],
    ["Named-key application access, a multi-record operational commit, or a search box moves you off this branch."],
    ["redshift"],
  );
}

function search(): DbResult {
  return result(
    "recommendation",
    "Amazon OpenSearch Service",
    "The shortlist starts at a search service because the job is finding and exploring text or logs, not committing the business transaction.",
    ["The index can be rebuilt from the system of record.", "Relevance and filters matter more than relational constraints."],
    ["A relational filter can be enough for a small, exact lookup. That is a different scale story, and it is still not a search cluster by default."],
    ["If the stem is really the system of record, go back and choose the operational job."],
    ["opensearch"],
  );
}

function cacheOnly(): DbResult {
  return result(
    "recommendation",
    "Amazon ElastiCache",
    "The shortlist is a cache, and the cache is not the system of record. Sessions, hot reads, and counters belong here only when they can be rebuilt.",
    ["Another database or object store holds the durable copy.", "You have a measured hot path, not a guess.", "Valkey durability can persist cache data. That feature does not make this cache the system of record in this tree."],
    ["DAX is the accelerator for DynamoDB API reads. It is not a general cache for Aurora or RDS. Use ElastiCache for that."],
    ["If this store is the only copy of an order, it is the wrong branch. Choose the operational job and keep the cache in front."],
    ["elasticache", "dax"],
  );
}

function mixed(): DbResult {
  return result(
    "insufficient",
    "The access pattern is not specific enough",
    "Relational constraints and key-value access lead to different services. The tree will not pick one while you say both dominate.",
    ["The stem does not name the lookup that happens on the hot path."],
    ["Start from Aurora or RDS if several related rows must commit together.", "Start from DynamoDB if the application already knows the key and can live without those joins."],
    ["Name the dominant lookup, then run the tree again."],
    ["aurora", "rds", "dynamodb"],
  );
}

function relationalWriteConflict(answers: DbAnswers): DbResult {
  return result(
    "conflict",
    "These requirements conflict",
    "Relational constraints plus independent writes in more than one Region are not a single casual service choice. Aurora Global Database keeps writes on the primary cluster. Secondary clusters are read-only. Write forwarding sends a secondary write to that primary. It is not a writer in every Region. Promoting a secondary is a failover or switchover, not the DynamoDB global-tables design. Global tables fit item writes across Regions and do not give you rich joins.",
    ["You asked for a relational model and for more than one writer Region.", `The transaction answer was “${answers.transaction}”. That does not create a cross-Region multi-row commit.`],
    ["Keep one writer Region and use Aurora Global Database or an RDS cross-Region read replica for the reads.", "Change the model to items and use DynamoDB global tables, accepting the loss of relational joins."],
    ["Dropping either the relational constraints or the write-anywhere requirement gives the tree a real shortlist."],
    ["aurora", "rds", "dynamodb"],
  );
}

function relational(answers: DbAnswers): DbResult {
  const globalRead = answers.geo === "read";
  const spiky = answers.scale === "spiky";
  const assumptions = [
    "The application needs tables, joins, or constraints.",
    globalRead
      ? "Writes stay in one Region. Other Regions read."
      : "The data lives in one Region. Multi-AZ, if you use it, is an Availability Zone design for the writer, not a second Region.",
    answers.scale === "unknown" ? "Throughput is unknown, so the engine choice stays conditional." : spiky ? "Throughput is uneven, so read scaling matters and still has to be verified." : "Throughput is moderate.",
  ];
  const alternatives = [
    "Stay on RDS when you need an engine or a feature Aurora does not match. Verify the engine rather than assuming Aurora is always the operational answer.",
    "Use Aurora when you want its cluster storage model and reader scale-out, and the engine compatibility fits. This tree states no performance number.",
    answers.transaction === "single"
      ? "If you can drop joins and constraints, DynamoDB becomes the competing answer for key access."
      : "DynamoDB transactions exist, but this tree does not invent a transaction-size quota. A richly relational commit stays on Aurora or RDS.",
  ];
  const cacheNote = cacheAdvice(answers, "relational");
  return result(
    "recommendation",
    globalRead ? "Aurora Global Database, or RDS with a cross-Region read replica" : "Amazon Aurora or Amazon RDS",
    globalRead
      ? "Reads in other Regions keep a relational primary in one writer Region. Aurora Global Database is the Aurora-shaped option. An RDS cross-Region read replica is the RDS-shaped option. Secondary clusters are read-only. Write forwarding, when enabled, sends those writes to the primary. This tree copies no promotion time."
      : "A multi-record relational workload in one Region starts at Aurora or RDS. The stem has not yet forced the engine. Pick Aurora for the cluster and reader model when compatibility fits, and RDS when the engine or feature does not.",
    assumptions,
    alternatives,
    [
      spiky ? "A single writer that cannot take the spike is a cue to split reads onto replicas, not a cue to move the system of record into a cache." : "A later requirement for key-only access at a much larger scale reopens DynamoDB.",
      "Writes in a second Region reopen the conflict between relational constraints and global writes.",
      cacheNote.wouldChange,
    ],
    [...(globalRead ? ["aurora", "rds"] : ["aurora", "rds"]), ...cacheNote.serviceIds],
  );
}

function keyValue(answers: DbAnswers): DbResult {
  const global = answers.geo === "write" || answers.geo === "read";
  const cacheNote = cacheAdvice(answers, "key");
  const multi = answers.transaction === "multi";
  return result(
    "recommendation",
    global ? "DynamoDB global tables" : "Amazon DynamoDB",
    global
      ? "Key-value data in more than one Region shortlists DynamoDB global tables. A read in another Region is not a read-only replica in the relational sense: global tables replicate the table and accept writes in the replicated Regions. They are not a local multi-row commit across Regions."
      : "Known-key access in one Region shortlists DynamoDB. Steady or spiky throughput does not by itself move this stem back to a relational engine.",
    [
      "The application can name the key. Scans are not the access pattern.",
      multi
        ? "You asked for several records in one commit. DynamoDB has transactional APIs. The size and the limits are quotas to verify. This tree does not invent them."
        : "One item, or a lag between copies, fits a key-value model.",
      answers.scale === "unknown" ? "Throughput is unknown. Capacity mode is a later choice, and this tree does not invent a rate." : "Capacity mode and any hot key still have to be designed. No rate is stated here.",
    ],
    [
      "If the commit is richly relational, go back and choose tables and joins. Aurora or RDS belong on that branch.",
      answers.geo === "read" ? "Do not describe global tables as a read replica that rejects writes in the second Region." : "A single-Region table is enough when you do not need another writer or reader Region.",
    ],
    [
      "A relational join the application cannot remove moves the shortlist to Aurora or RDS.",
      cacheNote.wouldChange,
    ],
    ["dynamodb", ...cacheNote.serviceIds],
  );
}

function cacheAdvice(answers: DbAnswers, model: "relational" | "key"): { serviceIds: string[]; wouldChange: string } {
  const wantsMemory = answers.latency === "memory";
  if (answers.cache === "dax" && model === "relational") {
    return {
      serviceIds: ["elasticache"],
      wouldChange: "DAX is a DynamoDB accelerator, not a cache for Aurora or RDS. The adjacent cache on this branch is ElastiCache, and it is still not the system of record.",
    };
  }
  if (answers.cache === "dax" && model === "key") {
    return {
      serviceIds: ["dax"],
      wouldChange: "DAX sits in front of DynamoDB for read-heavy items. It is adjacent. The table remains the system of record. A write-heavy item is a reason to leave DAX off.",
    };
  }
  if (answers.cache === "general" || wantsMemory) {
    return {
      serviceIds: ["elasticache"],
      wouldChange: wantsMemory
        ? "In-memory latency adds ElastiCache beside the system of record. The cache has to be rebuildable. It does not replace Aurora, RDS, or DynamoDB."
        : "A general cache adds ElastiCache beside the database. It is optional in the stem you finished, and it is not the durable copy.",
    };
  }
  return {
    serviceIds: [],
    wouldChange: "A later in-memory requirement adds ElastiCache, or DAX if the store is DynamoDB. The database choice above stays the system of record.",
  };
}
