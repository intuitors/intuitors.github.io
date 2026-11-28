import { useEffect, useState } from "react";
import { visualById } from "../catalog";
import type { DiagramEdge, DiagramNode } from "../diagram";
import { ChoiceGroup, markerOn, StudioCanvas, StudioFrame, UnderstandingCheck, useReducedMotion } from "../ui";
import "../studio.css";

const entry = visualById("event-patterns");

type Pattern = "route" | "queue" | "fanout";

interface FlowStep {
  caption: string;
  nodes: string[];
  edges: string[];
}

const NODES: DiagramNode[] = [
  {
    id: "orders",
    label: "Orders app",
    kind: "Service",
    tone: "service",
    x: 16,
    y: 180,
    note: "The producer. It emits an order event or sends a message. It is not the backlog.",
  },
  {
    id: "bus",
    label: "EventBridge",
    kind: "Service",
    tone: "service",
    x: 230,
    y: 40,
    w: 180,
    fact: "This picture uses the classic EventBridge model: rules filter events and can target several services. The what-is page also describes a newer custom event bus, with subscribers, a retention period you set, ordered delivery, and replay, plus pipes and a scheduler. Those are not the same behaviour as an SQS queue. This studio does not copy a retention period or a retry count.",
    note: "An archive is a replay feature this studio does not animate. An archive is not a queue that workers pull from.",
    exam: "Putting a bus in front of one competing consumer adds a hop. The backlog, if you need one, is a queue.",
  },
  {
    id: "filter",
    label: "Filter",
    label2: "rule or policy",
    kind: "Boundary",
    tone: "boundary",
    x: 450,
    y: 40,
    w: 180,
    note: "On EventBridge this is a rule pattern, for example source orders and detail-type OrderPlaced. On an SNS subscription it is a filter policy. A non-match stops for that rule or that subscription only.",
  },
  {
    id: "sns",
    label: "SNS topic",
    kind: "Service",
    tone: "service",
    x: 230,
    y: 180,
    fact: "SNS fan-out delivers a copy to each subscription. Subscriptions can be SQS, Lambda, or other endpoints. FIFO topics exist when order per group matters. This studio does not invent a retry count.",
    note: "The topic does not hold a competing-consumer backlog. A slow subscriber needs its own queue. A filter policy on one subscription drops messages for that subscriber only.",
    exam: "SNS alone does not buffer a slow consumer.",
  },
  {
    id: "queue",
    label: "SQS queue",
    kind: "Store",
    tone: "data",
    x: 450,
    y: 180,
    fact: "SQS stores messages. A visibility timeout hides a message after a receive. It does not delete it. Deletion is a separate success step. A redrive policy can move a message to a dead-letter queue. Both the timeout and the receive count are configuration.",
    note: "This is the backlog. Standard queues are at-least-once and best-effort order. FIFO order is per message group. This studio does not invent a throughput number or a receive count.",
    exam: "One message group for every message serializes a FIFO queue.",
  },
  {
    id: "invoice",
    label: "Invoice function",
    kind: "Service",
    tone: "service",
    x: 700,
    y: 80,
    w: 190,
    fact: "This picture uses a Lambda event function as the compute. The asynchronous invocation page describes a queue inside Lambda and a separate process that calls the function. It does not state one retry count that also applies to synchronous calls or event source mappings. This studio does not invent a retry count.",
    note: "A stopped function does not store the orders. The queue does, if a queue is in the path.",
  },
  {
    id: "ship",
    label: "Shipping function",
    kind: "Service",
    tone: "service",
    x: 700,
    y: 240,
    w: 190,
    note: "A second subscriber. In the fan-out pattern it gets its own copy. A failure of the invoice function does not take this copy away.",
  },
  {
    id: "dlq",
    label: "Dead-letter queue",
    kind: "Store",
    tone: "data",
    x: 450,
    y: 340,
    note: "A configured destination for messages or events that were not processed. It is not automatic in this picture, and it has no invented receive count. Something still has to own the replay.",
  },
];

function patternEdges(pattern: Pattern): DiagramEdge[] {
  if (pattern === "route") {
    return [
      edge("pub", "orders", "bus", "publish event", "traffic", ["route"]),
      edge("match", "bus", "filter", "rule match", "policy", ["route"]),
      edge("target", "filter", "invoice", "matching target", "traffic", ["route"]),
      edge("also", "filter", "queue", "optional queue target", "data", ["route"], true),
      edge("bus-dlq", "invoice", "dlq", "configured DLQ", "policy", ["route"], true),
    ];
  }
  if (pattern === "queue") {
    return [
      edge("send", "orders", "queue", "send message", "data", ["queue"]),
      edge("receive", "queue", "invoice", "receive", "traffic", ["queue"]),
      edge("dead", "queue", "dlq", "redrive, if configured", "policy", ["queue"], true),
    ];
  }
  return [
    edge("note", "orders", "sns", "publish", "traffic", ["fanout"]),
    edge("sub-a", "sns", "invoice", "subscription", "traffic", ["fanout"]),
    edge("sub-b", "sns", "ship", "subscription", "traffic", ["fanout"]),
    edge("sub-q", "sns", "queue", "queue subscription", "data", ["fanout"]),
    edge("policy", "sns", "filter", "filter policy", "policy", ["fanout"], true),
    edge("fan-dlq", "invoice", "dlq", "configured DLQ", "policy", ["fanout"], true),
  ];
}

function stepsFor(pattern: Pattern, failed: boolean): FlowStep[] {
  if (pattern === "route") {
    const steps: FlowStep[] = [
      { caption: "The orders app publishes OrderPlaced. A sign-in event is a different event and will not match.", nodes: ["orders"], edges: [] },
      { caption: "The event reaches the bus. The bus is not the backlog.", nodes: ["bus"], edges: ["pub"] },
      { caption: "The rule keeps source orders and detail-type OrderPlaced. The sign-in event stops here.", nodes: ["filter"], edges: ["match"] },
      { caption: "The matching event is routed to the invoice function.", nodes: ["invoice"], edges: ["target"] },
    ];
    if (failed) {
      steps.push({
        caption: "The target fails. EventBridge can be configured to retry a target and to use a dead-letter queue. The bus still does not become a competing-consumer queue. No retry count is stated.",
        nodes: ["dlq", "invoice"],
        edges: ["bus-dlq"],
      });
    } else {
      steps.push({
        caption: "The same rule can also target a queue. If the function will be down, the queue holds the work. The bus does not.",
        nodes: ["queue"],
        edges: ["also"],
      });
    }
    return steps;
  }
  if (pattern === "queue") {
    const steps: FlowStep[] = [
      { caption: "The orders app sends one message.", nodes: ["orders"], edges: [] },
      { caption: "SQS stores it. This is the backlog.", nodes: ["queue"], edges: ["send"] },
      { caption: "The invoice function receives it. A visibility timeout only hides the message. Deletion happens after success. The timeout is configuration.", nodes: ["invoice", "queue"], edges: ["receive"] },
    ];
    steps.push(
      failed
        ? {
            caption: "The function fails. The message becomes visible again after the visibility timeout. A redrive policy you configure can move it to the dead-letter queue. This studio does not invent the receive count.",
            nodes: ["dlq", "queue"],
            edges: ["dead"],
          }
        : { caption: "The function deletes the message after it has done the work.", nodes: ["invoice"], edges: ["receive"] },
    );
    return steps;
  }
  const steps: FlowStep[] = [
    { caption: "The orders app publishes one notification.", nodes: ["orders"], edges: [] },
    { caption: "SNS delivers a copy to each subscriber. It does not keep one shared backlog for competing consumers.", nodes: ["sns"], edges: ["note"] },
    { caption: "The invoice function, the shipping function, and a queue each get a copy.", nodes: ["invoice", "ship", "queue"], edges: ["sub-a", "sub-b", "sub-q"] },
    { caption: "A subscription filter policy can drop a message for one subscriber. The others still receive their copy.", nodes: ["filter", "sns"], edges: ["policy"] },
  ];
  if (failed) {
    steps.push({
      caption: "The invoice function fails. Shipping and the queue are not blocked by that failure. The queue can hold a backlog for its own subscriber. The topic cannot.",
      nodes: ["ship", "queue", "dlq"],
      edges: ["sub-b", "sub-q", "fan-dlq"],
    });
  }
  return steps;
}

function edge(id: string, from: string, to: string, label: string, tone: DiagramEdge["tone"], groups: string[], dashed = false): DiagramEdge {
  return { id, from, to, label, tone, groups, dashed };
}

export function EventPatternsStudio() {
  const reduced = useReducedMotion();
  const [token, setToken] = useState(0);
  const [pattern, setPattern] = useState<Pattern>("route");
  const [failed, setFailed] = useState(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selected, setSelected] = useState<string | null>("bus");
  const steps = stepsFor(pattern, failed);
  const current = steps[Math.min(step, steps.length - 1)] ?? steps[0];
  const edges = patternEdges(pattern);
  const activeNodes = new Set(current?.nodes ?? []);
  const activeEdges = new Set(current?.edges ?? []);

  useEffect(() => {
    if (!playing || reduced) return undefined;
    const timer = window.setInterval(() => {
      setStep((value) => (value + 1) % steps.length);
    }, 1200);
    return () => window.clearInterval(timer);
  }, [playing, reduced, steps.length]);

  useEffect(() => {
    if (reduced) setPlaying(false);
  }, [reduced]);

  if (!entry || !current) return null;

  function choosePattern(next: Pattern) {
    setPattern(next);
    setStep(0);
    setPlaying(false);
    setSelected(next === "queue" ? "queue" : next === "fanout" ? "sns" : "bus");
  }

  return (
    <StudioFrame
      entry={entry}
      onReset={() => {
        setToken((value) => value + 1);
        setPattern("route");
        setFailed(false);
        setStep(0);
        setPlaying(false);
        setSelected("bus");
      }}
      text={
        <>
          <p>Event routing: the app publishes to EventBridge. A rule filters OrderPlaced and routes the match to the invoice function. The same rule can target a queue, but the bus is not the backlog.</p>
          <p>Queue decoupling: the app sends to SQS. The queue holds the message while the function is down. A visibility timeout hides a message. It does not delete it. A dead-letter queue requires a redrive policy you configure.</p>
          <p>Fan-out: SNS gives a copy to the invoice function, the shipping function, and a queue. One subscriber failing does not cancel the others. The topic still does not hold a competing-consumer backlog. The subscribed queue does, for that subscriber.</p>
        </>
      }
      check={
        <UnderstandingCheck
          key={token}
          prompt="The invoice function will be down for an hour. Orders must not be dropped, and one worker should drain them later. What holds that backlog?"
          correctId="sqs"
          explanation="SQS holds the backlog for a competing consumer. EventBridge can route events into that queue, but the bus is not the backlog. SNS delivers a copy to every subscriber and is not a competing-consumer queue. Lambda is compute. This studio does not invent a retry count, and a stopped function does not store the orders."
          options={[
            { id: "sqs", label: "An SQS queue. The bus can route into it, and SNS is not the competing backlog." },
            { id: "bus", label: "The EventBridge bus, because it stores every event until a consumer asks." },
            { id: "sns", label: "The SNS topic, because fan-out keeps one shared backlog." },
            { id: "lambda", label: "Lambda, because a stopped function retries forever and stores the events." },
          ]}
        />
      }
    >
      <ChoiceGroup
        label="Pattern"
        value={pattern}
        onChange={choosePattern}
        options={[
          { id: "route", label: "Event routing" },
          { id: "queue", label: "Queue decoupling" },
          { id: "fanout", label: "Pub/sub fan-out" },
        ]}
      />
      <div className="cluster">
        <button className="btn primary" type="button" disabled={reduced} aria-pressed={playing} onClick={() => setPlaying((value) => !value)}>
          {playing ? "Pause" : "Play"}
        </button>
        <button
          className="btn"
          type="button"
          onClick={() => {
            setPlaying(false);
            setStep((value) => (value + 1) % steps.length);
          }}
        >
          Step
        </button>
        <label className="studio-choice">
          <input
            type="checkbox"
            checked={failed}
            onChange={(event) => {
              setFailed(event.target.checked);
              setStep(0);
              setPlaying(false);
            }}
          />
          <span>Show a failed consumer</span>
        </label>
      </div>
      <p className="callout" role="status">
        Step {Math.min(step, steps.length - 1) + 1} of {steps.length}. {current.caption}
        {reduced ? " Reduced motion is on, so Play stays off. Use Step." : ""}
      </p>
      <StudioCanvas
        nodes={NODES}
        edges={edges}
        selected={selected}
        onSelect={setSelected}
        activeNodeIds={activeNodes}
        activeEdgeIds={activeEdges}
        flowingEdgeIds={!reduced && playing ? activeEdges : undefined}
        marker={markerOn(NODES, current.nodes[current.nodes.length - 1] ?? null)}
        legend={[
          { tone: "service", letter: "S", label: "Service or compute", meaning: "App, bus, topic, or function." },
          { tone: "data", letter: "D", label: "Queue", meaning: "The store that can hold a backlog." },
          { tone: "boundary", letter: "F", label: "Filter", meaning: "A rule or a subscription filter. Dashed outline." },
          { tone: "traffic", letter: "T", label: "Delivery", meaning: "A copy or a routed event." },
        ]}
        width={920}
        height={460}
        label="Event routing, queue, and fan-out"
        resetToken={token}
      />
    </StudioFrame>
  );
}
