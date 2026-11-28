import { useState } from "react";
import { visualById } from "../catalog";
import type { DiagramEdge, DiagramNode } from "../diagram";
import { adviseRecovery, DR_DEFAULTS, drPicture, type ComplexityTolerance, type CostSensitivity, type DrPhase, type DrStrategy, type RecoveryPoint, type RecoveryTime } from "../recovery";
import { ChoiceGroup, StudioCanvas, StudioFrame, UnderstandingCheck } from "../ui";
import "../studio.css";

const entry = visualById("disaster-recovery");

const PHASES: { id: DrPhase; label: string }[] = [
  { id: "steady", label: "Steady" },
  { id: "detect", label: "Detection" },
  { id: "data", label: "Data" },
  { id: "redirect", label: "Traffic" },
  { id: "validate", label: "Validation" },
];

const STRATEGIES: { id: DrStrategy; label: string }[] = [
  { id: "backup", label: "Backup and restore" },
  { id: "pilot", label: "Pilot light" },
  { id: "warm", label: "Warm standby" },
  { id: "multi", label: "Multi-site" },
];

export function DisasterRecoveryStudio() {
  const [token, setToken] = useState(0);
  const [rto, setRto] = useState<RecoveryTime>(DR_DEFAULTS.rto);
  const [rpo, setRpo] = useState<RecoveryPoint>(DR_DEFAULTS.rpo);
  const [cost, setCost] = useState<CostSensitivity>(DR_DEFAULTS.cost);
  const [complexity, setComplexity] = useState<ComplexityTolerance>(DR_DEFAULTS.complexity);
  const [pinned, setPinned] = useState<DrStrategy | null>(null);
  const [phase, setPhase] = useState<DrPhase>("steady");
  const [selected, setSelected] = useState<string | null>("traffic");
  if (!entry) return null;

  const advice = adviseRecovery({ rto, rpo, cost, complexity });
  const shown: DrStrategy = pinned ?? (advice.strategyId === "conflict" ? "backup" : advice.strategyId);
  const picture = drPicture(shown, phase);
  const nodes = footprintNodes(picture);
  const edges = footprintEdges(shown, phase);

  function reset() {
    setToken((value) => value + 1);
    setRto(DR_DEFAULTS.rto);
    setRpo(DR_DEFAULTS.rpo);
    setCost(DR_DEFAULTS.cost);
    setComplexity(DR_DEFAULTS.complexity);
    setPinned(null);
    setPhase("steady");
    setSelected("traffic");
  }

  return (
    <StudioFrame
      entry={entry}
      onReset={reset}
      text={
        <>
          <p>Backup and restore keeps backup copies and redeploys the stack. The recovery point is the backup interval. Pilot light keeps core data running and leaves application servers off until you need them. Warm standby keeps a scaled-down stack that can take traffic before it scales up. Multi-site serves from more than one Region. Hot standby is the related active/passive shape at full capacity. It is not drawn as a fifth pattern.</p>
          <p>A well-architected workload that only loses one Availability Zone may not need a second Region. A Regional or regulatory disaster is the case that moves you up this list. Actual recovery time and recovery point depend on the workload, the replication, the automation, the test, and the configuration. No price and no guaranteed duration are stated.</p>
        </>
      }
      check={
        <UnderstandingCheck
          key={token}
          prompt="The business can wait several hours and can accept the backup interval as the recovery point. Cost should stay as low as practical. Which claim fits?"
          correctId="backup"
          explanation="Backup and restore matches an hours-long recovery and a recovery point bounded by the backup interval. The pattern name does not guarantee a minute-scale return. Active/active is not required just because it is the most resilient option. Warm standby is a running second footprint, not the minimum-cost pattern."
          options={[
            { id: "backup", label: "Backup and restore fits. The name does not promise a minute-scale return, and active/active is not required." },
            { id: "always", label: "Multi-site active/active is required whenever a disaster-recovery question appears." },
            { id: "minute", label: "Pilot light guarantees a one-minute recovery because of its name." },
            { id: "warm", label: "Warm standby is the minimum-cost pattern because the second Region is already serving full traffic." },
          ]}
        />
      }
    >
      <div className="grid two">
        <ChoiceGroup
          label="Recovery time you can accept"
          value={rto}
          onChange={setRto}
          options={[
            { id: "hours", label: "Hours" },
            { id: "minutes", label: "Minutes" },
            { id: "seconds", label: "Seconds" },
          ]}
        />
        <ChoiceGroup
          label="Recovery point you can accept"
          value={rpo}
          onChange={setRpo}
          options={[
            { id: "interval", label: "The backup interval" },
            { id: "minutes", label: "Minutes of replication lag" },
            { id: "near-zero", label: "Near zero, continuously replicated" },
          ]}
        />
        <ChoiceGroup
          label="Cost sensitivity"
          value={cost}
          onChange={setCost}
          options={[
            { id: "minimize", label: "Minimize the footprint" },
            { id: "balanced", label: "Balance cost and recovery" },
            { id: "resilience", label: "Recovery ahead of cost" },
          ]}
        />
        <ChoiceGroup
          label="Operational complexity"
          value={complexity}
          onChange={setComplexity}
          options={[
            { id: "low", label: "Keep it small" },
            { id: "accepted", label: "More moving parts are acceptable" },
          ]}
        />
      </div>
      <section className="card stack" aria-live="polite">
        <h2>{advice.conflict ? "No single pattern fits" : `Recommendation: ${advice.title}`}</h2>
        <p>{advice.reason}</p>
        {advice.caution ? <p className="callout">{advice.caution}</p> : null}
        <p className="muted">
          {advice.conflict
            ? `The footprint below is ${labelOf(shown)} for comparison only. It is not a recommendation until you relax a requirement.`
            : pinned && pinned !== advice.strategyId
              ? `You are comparing ${labelOf(shown)}. The controls still recommend ${advice.title}.`
              : `Showing ${labelOf(shown)}, which is what these controls recommend.`}
        </p>
      </section>
      <div className="cluster" role="group" aria-label="Compare a footprint">
        {STRATEGIES.map((strategy) => (
          <button key={strategy.id} className="btn" type="button" aria-pressed={shown === strategy.id} onClick={() => setPinned(strategy.id)}>
            {strategy.label}
          </button>
        ))}
        <button className="btn" type="button" aria-pressed={pinned === null} onClick={() => setPinned(null)}>
          Follow the recommendation
        </button>
      </div>
      <div className="studio-phase" role="group" aria-label="Failure sequence">
        {PHASES.map((item, index) => (
          <button key={item.id} className="btn" type="button" aria-pressed={phase === item.id} onClick={() => setPhase(item.id)}>
            {index + 1}. {item.label}
          </button>
        ))}
        <button
          className="btn primary"
          type="button"
          onClick={() => setPhase((current) => PHASES[(PHASES.findIndex((item) => item.id === current) + 1) % PHASES.length]?.id ?? "steady")}
        >
          Step the failure
        </button>
      </div>
      <StudioCanvas
        nodes={nodes}
        edges={edges}
        selected={selected}
        onSelect={setSelected}
        activeNodeIds={null}
        activeEdgeIds={null}
        legend={[
          { tone: "service", letter: "C", label: "Compute", meaning: "Application capacity. On, off, scaled down, or serving." },
          { tone: "data", letter: "D", label: "Data", meaning: "The system of record, a replica, or a backup copy." },
          { tone: "traffic", letter: "T", label: "Traffic", meaning: "Who is receiving users in this phase." },
        ]}
        width={860}
        height={430}
        label={`${labelOf(shown)} footprint during ${phase}`}
        resetToken={token}
      />
      <section className="card stack">
        <h2>Footprint at this step</h2>
        <dl className="studio-board">
          <div>
            <dt>Primary compute</dt>
            <dd>{picture.primaryCompute}</dd>
          </div>
          <div>
            <dt>Primary data</dt>
            <dd>{picture.primaryData}</dd>
          </div>
          <div>
            <dt>Second Region compute</dt>
            <dd>{picture.secondaryCompute}</dd>
          </div>
          <div>
            <dt>Second Region data</dt>
            <dd>{picture.secondaryData}</dd>
          </div>
        </dl>
        <p>
          <strong>Traffic.</strong> {picture.traffic}
        </p>
        <p>
          <strong>Data movement.</strong> {picture.dataFlow}
        </p>
        <p>{picture.teaching}</p>
      </section>
    </StudioFrame>
  );
}

function labelOf(strategy: DrStrategy): string {
  return STRATEGIES.find((item) => item.id === strategy)?.label ?? strategy;
}

function footprintNodes(picture: ReturnType<typeof drPicture>): DiagramNode[] {
  return [
    node("primary-compute", "Primary compute", "Service", "service", 20, 24, picture.primaryCompute),
    node("primary-data", "Primary data", "Store", "data", 20, 160, picture.primaryData),
    node("secondary-compute", "Second compute", "Service", "service", 470, 24, picture.secondaryCompute),
    node("secondary-data", "Second data", "Store", "data", 470, 160, picture.secondaryData),
    node("traffic", "Traffic", "Traffic", "traffic", 250, 310, picture.traffic),
  ];
}

function node(id: string, label: string, kind: string, tone: DiagramNode["tone"], x: number, y: number, note: string): DiagramNode {
  return { id, label, kind, tone, x, y, w: 280, h: 110, note };
}

function footprintEdges(strategy: DrStrategy, phase: DrPhase): DiagramEdge[] {
  const cutOver = phase === "redirect" || phase === "validate";
  const edges: DiagramEdge[] = [
    {
      id: "replicate",
      from: "primary-data",
      to: "secondary-data",
      label: strategy === "backup" ? "backup copy" : "replication",
      tone: "data",
      groups: ["data"],
      dashed: strategy === "backup",
    },
  ];
  if (strategy === "multi" && phase === "steady") {
    edges.push(link("users-a", "traffic", "primary-compute", "serves both"));
    edges.push(link("users-b", "traffic", "secondary-compute", "serves both"));
    return edges;
  }
  if (strategy === "multi" || cutOver) edges.push(link("users", "traffic", "secondary-compute", "current users"));
  else edges.push(link("users", "traffic", "primary-compute", "primary only"));
  return edges;
}

function link(id: string, from: string, to: string, label: string): DiagramEdge {
  return { id, from, to, label, tone: "traffic", groups: ["traffic"] };
}
