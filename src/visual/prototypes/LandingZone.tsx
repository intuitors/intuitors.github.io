import { useState } from "react";
import { visualById } from "../catalog";
import type { DiagramEdge, DiagramNode } from "../diagram";
import { ChoiceGroup, emphasisFor, StudioCanvas, StudioFrame, UnderstandingCheck } from "../ui";
import "../studio.css";

const entry = visualById("landing-zone");

const NODES: DiagramNode[] = [
  {
    id: "control-tower",
    label: "Control Tower",
    kind: "Service",
    tone: "service",
    x: 430,
    y: 16,
    w: 210,
    fact: "Control Tower orchestrates AWS Organizations, Service Catalog, and IAM Identity Center to set up and govern a multi-account landing zone. A landing zone is the multi-account environment: OUs, accounts, users, and resources under compliance controls. Controls are preventive, detective, or proactive, and mandatory, strongly recommended, or elective. Account Factory is a configurable account template built on Service Catalog provisioned products.",
    note: "The account boxes below are an example of that idea. They are not the required Control Tower account list. The what-is page checked on 28 November 2026 does not freeze those names.",
    exam: "Control Tower does not remove the need to understand SCPs. Drift means the landing zone has diverged from the controls you intended.",
  },
  {
    id: "management",
    label: "Management",
    label2: "account",
    kind: "Account",
    tone: "account",
    x: 16,
    y: 130,
    fact: "Organizations provides central governance, account creation, SCPs, and RCPs. The handbook’s policy notes, checked on 28 November 2026, say an SCP does not affect the management account and does not apply to service-linked roles.",
    note: "Keep the organization trail and the billing administration here only if a workload team cannot change them. This diagram does not put the log archive in the management account.",
    exam: "An SCP on a member OU is not a control on the management account.",
  },
  {
    id: "identity",
    label: "Identity Center",
    kind: "Service",
    tone: "service",
    x: 220,
    y: 130,
    fact: "Control Tower orchestrates IAM Identity Center. Federation protocols in skill 2.1.1 include SAML, OIDC, and SCIM. Where the Identity Center instance is delegated is a configuration choice.",
    note: "A permission set becomes an IAM role in the member account. That grant still has to exist. An SCP cannot replace it, because an SCP does not grant access.",
    exam: "Centralized identity is not the same control as a permission boundary or an SCP.",
  },
  {
    id: "organization",
    label: "Organizations",
    kind: "Boundary",
    tone: "boundary",
    x: 430,
    y: 130,
    w: 210,
    fact: "The organization is the container for OUs, accounts, SCPs, and RCPs. RCPs do not grant permissions either. The service list for RCPs is longer than a few familiar services and changes. This diagram does not paste it.",
    note: "OUs are a way to attach a maximum to a group of accounts. They are not a network boundary and they are not a substitute for a route table.",
  },
  {
    id: "security-ou",
    label: "Security OU",
    label2: "example",
    kind: "Boundary",
    tone: "boundary",
    x: 16,
    y: 270,
    note: "Illustrative OU for the log and audit accounts. A real landing zone can use different OU names and a different number of accounts.",
  },
  {
    id: "infra-ou",
    label: "Network OU",
    label2: "example",
    kind: "Boundary",
    tone: "boundary",
    x: 400,
    y: 270,
    note: "Illustrative OU for the shared network account. Sharing a Transit Gateway with RAM is skill 2.3.3. The share is not itself a route.",
  },
  {
    id: "work-ou",
    label: "Workloads OU",
    label2: "example",
    kind: "Boundary",
    tone: "boundary",
    x: 760,
    y: 270,
    note: "Illustrative OU for prod and dev. The SCP in this picture is attached here so both workload accounts inherit the same maximum.",
  },
  {
    id: "log",
    label: "Log account",
    label2: "example",
    kind: "Account",
    tone: "account",
    x: 16,
    y: 400,
    fact: "Skill 2.3.2 names CloudTrail organization trails, Config aggregation, GuardDuty, Security Lake, Security Hub, and CloudWatch Logs as centralized logging examples.",
    note: "The usual teaching design puts the organization trail in a member account the application teams do not administer. That name is an example, not a Control Tower requirement from the page checked for this prototype.",
    exam: "The log account is not an SCP, and an SCP is not a log store.",
  },
  {
    id: "audit",
    label: "Audit account",
    label2: "example",
    kind: "Account",
    tone: "account",
    x: 210,
    y: 400,
    note: "Illustrative home for detective tooling such as GuardDuty, Security Hub, and Config aggregation. Those services are the skill examples. This box does not mean Control Tower always creates an account with this name.",
  },
  {
    id: "network",
    label: "Network account",
    label2: "example",
    kind: "Account",
    tone: "account",
    x: 420,
    y: 400,
    note: "Illustrative owner of the shared Transit Gateway. RAM can share that gateway with prod and dev. Each member VPC still needs an attachment and a subnet route to the gateway.",
  },
  {
    id: "prod",
    label: "Prod account",
    kind: "Account",
    tone: "account",
    x: 680,
    y: 400,
    note: "A member account. Its administrators get only what Identity Center or an IAM policy grants, and only what the workload SCP still allows. The account boundary is the trust boundary between prod and dev.",
  },
  {
    id: "dev",
    label: "Dev account",
    kind: "Account",
    tone: "account",
    x: 880,
    y: 400,
    note: "A separate member account so a dev credential is not a prod credential. Sharing the network does not merge the accounts.",
  },
  {
    id: "ram",
    label: "RAM share",
    label2: "Transit Gateway",
    kind: "Network",
    tone: "network",
    x: 420,
    y: 540,
    fact: "AWS RAM shares specified resources with accounts or OUs. A Transit Gateway is one of the skill 2.3.3 examples.",
    note: "The share lets another account see and attach to the gateway. It does not decide which route tables those attachments use. Open the Transit Gateway prototype for the routes.",
  },
  {
    id: "scp",
    label: "Workload SCP",
    label2: "maximum only",
    kind: "Boundary",
    tone: "boundary",
    x: 760,
    y: 540,
    w: 250,
    fact: "An SCP sets the maximum permissions for member accounts in the OU. It does not grant access. It does not affect the management account, and it does not apply to service-linked roles.",
    note: "A deny for s3:DeleteBucket stops a member principal even when an identity policy would have allowed it. It does not give that principal any other S3 action.",
    exam: "If the question asks how to grant access, the SCP is the wrong tool. If it asks how to keep a member administrator inside a boundary, the SCP is the right family of tool.",
  },
];

const EDGES: DiagramEdge[] = [
  edge("ct-org", "control-tower", "organization", "orchestrates", "policy", ["policy"]),
  edge("ct-id", "control-tower", "identity", "orchestrates", "identity", ["identity"]),
  edge("id-prod", "identity", "prod", "permission set", "identity", ["identity"]),
  edge("id-dev", "identity", "dev", "permission set", "identity", ["identity"]),
  edge("prod-log", "prod", "log", "org trail", "log", ["logging"]),
  edge("dev-log", "dev", "log", "org trail", "log", ["logging"]),
  edge("mgmt-log", "management", "log", "trail setup", "log", ["logging"]),
  edge("audit-log", "audit", "log", "reads archive", "log", ["logging"]),
  edge("net-ram", "network", "ram", "hosts the TGW", "network", ["network"]),
  edge("ram-prod", "ram", "prod", "RAM share", "network", ["network"]),
  edge("ram-dev", "ram", "dev", "RAM share", "network", ["network"]),
  edge("scp-prod", "scp", "prod", "maximum, not a grant", "policy", ["policy"]),
  edge("scp-dev", "scp", "dev", "maximum, not a grant", "policy", ["policy"]),
  edge("sec-log", "security-ou", "log", "contains", "structure", ["structure"]),
  edge("sec-audit", "security-ou", "audit", "contains", "structure", ["structure"]),
  edge("inf-net", "infra-ou", "network", "contains", "structure", ["structure"]),
  edge("work-prod", "work-ou", "prod", "contains", "structure", ["structure"]),
  edge("work-dev", "work-ou", "dev", "contains", "structure", ["structure"]),
];

function edge(id: string, from: string, to: string, label: string, tone: DiagramEdge["tone"], groups: string[]): DiagramEdge {
  return { id, from, to, label, tone, groups };
}

const LEGEND = [
  { tone: "account", letter: "A", label: "Account", meaning: "A separate AWS account and a trust boundary." },
  { tone: "service", letter: "S", label: "Service", meaning: "A control or identity service, not an account." },
  { tone: "network", letter: "N", label: "Network share", meaning: "A shared network resource. Sharing is not a route." },
  { tone: "boundary", letter: "B", label: "Boundary", meaning: "An OU or an SCP maximum. Dashed outline." },
  { tone: "log", letter: "L", label: "Log flow", meaning: "The copper arrows. Words on the arrow name the flow." },
  { tone: "identity", letter: "I", label: "Identity flow", meaning: "The blue arrows. A permission set is a grant." },
];

export function LandingZoneStudio() {
  const [token, setToken] = useState(0);
  const [selected, setSelected] = useState<string | null>("control-tower");
  const [lens, setLens] = useState("all");
  if (!entry) return null;
  const emphasis = emphasisFor(EDGES, lens, selected);

  return (
    <StudioFrame
      entry={entry}
      onReset={() => {
        setToken((value) => value + 1);
        setSelected("control-tower");
        setLens("all");
      }}
      text={
        <>
          <p>Control Tower is the orchestration service. Organizations holds the accounts and the policy boundaries. Identity Center is the centralized identity path in this example. The log account receives the organization trail from the workload accounts. The audit account is an example place to read those logs with detective controls. The network account shares a Transit Gateway through RAM. The workload SCP caps prod and dev and does not grant them permissions.</p>
          <p>The management account is outside that member SCP. Service-linked roles are also outside an SCP. None of the account names are a required Control Tower layout.</p>
        </>
      }
      check={
        <UnderstandingCheck
          key={token}
          prompt="A workload OU denies s3:DeleteBucket with an SCP. The developer’s role in prod also has no identity policy that allows the delete. Which statement fits?"
          correctId="maximum"
          explanation="An SCP is a maximum for member principals. It does not grant the other S3 actions, it does not replace an Identity Center permission set, and it does not store CloudTrail. It also does not affect the management account or service-linked roles."
          options={[
            { id: "grant", label: "The SCP grants every S3 action except the delete." },
            { id: "maximum", label: "The SCP is only a maximum. It does not grant access, replace Identity Center, or store the logs." },
            { id: "logs", label: "The SCP is the organization trail’s log store." },
            { id: "management", label: "The same SCP also limits the management account and every service-linked role." },
          ]}
        />
      }
    >
      <ChoiceGroup
        label="Highlight a relationship"
        value={lens}
        onChange={setLens}
        options={[
          { id: "all", label: "All" },
          { id: "identity", label: "Identity" },
          { id: "logging", label: "Logging" },
          { id: "network", label: "Network share" },
          { id: "policy", label: "Policy boundary" },
        ]}
      />
      <StudioCanvas
        nodes={NODES}
        edges={EDGES}
        selected={selected}
        onSelect={setSelected}
        activeNodeIds={emphasis.nodes}
        activeEdgeIds={emphasis.edges}
        legend={LEGEND}
        width={1080}
        height={660}
        label="Illustrative multi-account landing zone"
        resetToken={token}
      />
    </StudioFrame>
  );
}
