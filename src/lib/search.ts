export const SEARCH_ALIASES: Record<string, string[]> = {
  dms: ["database migration service"],
  dr: ["disaster recovery"],
  rto: ["recovery time objective"],
  rpo: ["recovery point objective"],
  abac: ["attribute-based access control"],
  scp: ["service control policy"],
  rcp: ["resource control policy"],
  ha: ["high availability"],
  iac: ["infrastructure as code"],
  oidc: ["openid connect"],
  saml: ["security assertion markup language"],
  scim: ["system for cross-domain identity management"],
  rag: ["retrieval augmented generation", "retrieval-augmented generation"],
  sqs: ["simple queue service"],
  sns: ["simple notification service"],
  msk: ["managed streaming for apache kafka"],
  alb: ["application load balancer"],
  nlb: ["network load balancer"],
  tgw: ["transit gateway"],
  dx: ["direct connect"],
  kms: ["key management service"],
  hsm: ["cloudhsm", "hardware security module"],
  fis: ["fault injection service"],
  adot: ["distro for opentelemetry", "opentelemetry"],
  slo: ["service level objective"],
  sli: ["service level indicator"],
  sla: ["service level agreement"],
  crr: ["cross-region replication"],
  cdc: ["change data capture"],
  etl: ["extract transform load"],
  elt: ["extract load transform"],
  vpc: ["virtual private cloud"],
  iam: ["identity and access management"],
  ebs: ["elastic block store"],
  efs: ["elastic file system"],
  ecs: ["elastic container service"],
  eks: ["elastic kubernetes service"],
  ecr: ["elastic container registry"],
  rds: ["relational database service"],
  acm: ["certificate manager"],
  waf: ["web application firewall"],
  cdn: ["cloudfront", "content delivery"],
};

export interface SearchDocument {
  id: string;
  kind: "lesson" | "service" | "pattern" | "question" | "flashcard" | "glossary" | "scenario" | "comparison" | "visual";
  title: string;
  body: string;
  href: string;
  aliases?: string[];
}

export interface SearchHit {
  document: SearchDocument;
  score: number;
  snippet: string;
}

function expand(token: string): string[] {
  const lower = token.toLowerCase();
  return [lower, ...(SEARCH_ALIASES[lower] ?? [])];
}

function snippet(body: string, needle: string): string {
  const haystack = body.replace(/\s+/g, " ").trim();
  const index = haystack.toLowerCase().indexOf(needle.toLowerCase());
  if (index < 0) return haystack.slice(0, 180);
  const start = Math.max(0, index - 60);
  const slice = haystack.slice(start, start + 180);
  return `${start > 0 ? "…" : ""}${slice}${start + 180 < haystack.length ? "…" : ""}`;
}

export function searchDocuments(documents: readonly SearchDocument[], query: string, limit = 30): SearchHit[] {
  const tokens = query
    .toLowerCase()
    .split(/[^a-z0-9+@.]+/)
    .filter((token) => token.length > 1);
  if (tokens.length === 0) return [];
  const expanded = tokens.map(expand);
  const hits: SearchHit[] = [];
  for (const document of documents) {
    const title = document.title.toLowerCase();
    const body = document.body.toLowerCase();
    const aliasText = (document.aliases ?? []).join(" ").toLowerCase();
    let score = 0;
    let matched = "";
    for (const group of expanded) {
      let groupScore = 0;
      for (const term of group) {
        if (title.includes(term)) groupScore = Math.max(groupScore, 8);
        else if (aliasText.includes(term)) groupScore = Math.max(groupScore, 6);
        else if (body.includes(term)) groupScore = Math.max(groupScore, 3);
        if (groupScore > 0 && !matched) matched = term;
      }
      if (groupScore === 0) {
        score = 0;
        break;
      }
      score += groupScore;
    }
    if (score > 0) {
      hits.push({ document, score, snippet: snippet(document.body, matched || tokens[0] || "") });
    }
  }
  hits.sort((a, b) => b.score - a.score || a.document.title.localeCompare(b.document.title));
  return hits.slice(0, limit);
}
