import { useId, type KeyboardEvent } from "react";

export type NodeTone = "account" | "service" | "network" | "boundary" | "data" | "traffic";
export type EdgeTone = "identity" | "log" | "network" | "policy" | "traffic" | "data" | "structure";

export interface DiagramNode {
  id: string;
  label: string;
  label2?: string;
  kind: string;
  tone: NodeTone;
  x: number;
  y: number;
  w?: number;
  h?: number;
  fact?: string;
  note: string;
  exam?: string;
}

export interface DiagramEdge {
  id: string;
  from: string;
  to: string;
  label: string;
  tone: EdgeTone;
  groups: string[];
  dashed?: boolean;
  blocked?: boolean;
}

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
}

export function nodeBox(node: DiagramNode): Box {
  const w = node.w ?? 176;
  const h = node.h ?? 84;
  return { x: node.x, y: node.y, w, h, cx: node.x + w / 2, cy: node.y + h / 2 };
}

export function edgeEnds(from: Box, to: Box): { x1: number; y1: number; x2: number; y2: number } {
  const start = borderPoint(from, to);
  const end = borderPoint(to, from);
  return { x1: start.x1, y1: start.y1, x2: end.x1, y2: end.y1 };
}

function borderPoint(source: Box, target: Box): { x1: number; y1: number } {
  const dx = target.cx - source.cx;
  const dy = target.cy - source.cy;
  if (Math.abs(dx) * source.h > Math.abs(dy) * source.w) {
    const x = dx >= 0 ? source.x + source.w : source.x;
    const y = source.cy + (dy * (source.w / 2)) / Math.max(Math.abs(dx), 1);
    return { x1: x, y1: clamp(y, source.y + 12, source.y + source.h - 12) };
  }
  const y = dy >= 0 ? source.y + source.h : source.y;
  const x = source.cx + (dx * (source.h / 2)) / Math.max(Math.abs(dy), 1);
  return { x1: clamp(x, source.x + 12, source.x + source.w - 12), y1: y };
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function Diagram({
  nodes,
  edges,
  selected,
  onSelect,
  activeNodeIds,
  activeEdgeIds,
  flowingEdgeIds,
  marker,
  width,
  height,
  scale,
  label,
}: {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  selected: string | null;
  onSelect: (id: string) => void;
  activeNodeIds: ReadonlySet<string> | null;
  activeEdgeIds: ReadonlySet<string> | null;
  flowingEdgeIds?: ReadonlySet<string>;
  marker?: { x: number; y: number } | null;
  width: number;
  height: number;
  scale: number;
  label: string;
}) {
  const prefix = useId().replace(/:/g, "");
  const markerId = `${prefix}-arrow`;
  const boxes = new Map(nodes.map((node) => [node.id, nodeBox(node)]));

  function onKey(event: KeyboardEvent<SVGGElement>, id: string) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(id);
      return;
    }
    const ids = nodes.map((node) => node.id);
    const index = ids.indexOf(id);
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % ids.length;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index - 1 + ids.length) % ids.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = ids.length - 1;
    else return;
    event.preventDefault();
    const nextId = ids[next] ?? id;
    onSelect(nextId);
    document.getElementById(`${prefix}-${nextId}`)?.focus();
  }

  return (
    <svg className="studio-svg" width={width * scale} height={height * scale} viewBox={`0 0 ${width} ${height}`} role="group" aria-label={label}>
      <defs>
        <marker id={markerId} markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto">
          <path d="M0,0 L7,3 L0,6 Z" fill="context-stroke" />
        </marker>
      </defs>
      {edges.map((edge) => {
        const from = boxes.get(edge.from);
        const to = boxes.get(edge.to);
        if (!from || !to) return null;
        const ends = edgeEnds(from, to);
        const midX = (ends.x1 + ends.x2) / 2;
        const midY = (ends.y1 + ends.y2) / 2;
        const textWidth = Math.max(56, edge.label.length * 6.3);
        const dim = activeEdgeIds !== null && !activeEdgeIds.has(edge.id);
        const flowing = flowingEdgeIds?.has(edge.id) === true;
        return (
          <g key={edge.id} className={`studio-edge tone-${edge.tone}${dim ? " is-dim" : ""}${edge.blocked ? " is-blocked" : ""}${flowing ? " is-flowing" : ""}`}>
            <path
              d={`M${ends.x1} ${ends.y1} L${ends.x2} ${ends.y2}`}
              markerEnd={edge.blocked ? undefined : `url(#${markerId})`}
              strokeDasharray={edge.dashed || edge.blocked ? "6 4" : undefined}
            />
            <rect className="label" x={midX - textWidth / 2} y={midY - 11} width={textWidth} height={18} rx="4" />
            <text x={midX} y={midY + 3} textAnchor="middle">
              {edge.label}
            </text>
          </g>
        );
      })}
      {nodes.map((node) => {
        const box = nodeBox(node);
        const dim = activeNodeIds !== null && !activeNodeIds.has(node.id);
        return (
          <g
            key={node.id}
            id={`${prefix}-${node.id}`}
            className={`studio-node tone-${node.tone}${dim ? " is-dim" : ""}`}
            role="button"
            tabIndex={0}
            aria-pressed={selected === node.id}
            aria-label={`${node.kind}. ${node.label}${node.label2 ? ` ${node.label2}` : ""}`}
            onClick={() => onSelect(node.id)}
            onKeyDown={(event) => onKey(event, node.id)}
          >
            <title>{`${node.kind}. ${node.label}`}</title>
            <rect className="body" x={box.x} y={box.y} width={box.w} height={box.h} rx={node.tone === "account" ? 16 : node.tone === "network" ? 18 : node.tone === "data" ? 10 : 6} />
            <text className="studio-kind" x={box.cx} y={box.y + 22} textAnchor="middle">
              {node.kind}
            </text>
            <text className="studio-name" x={box.cx} y={box.y + 42} textAnchor="middle">
              {node.label}
            </text>
            {node.label2 ? (
              <text className="studio-kind" x={box.cx} y={box.y + 58} textAnchor="middle">
                {node.label2}
              </text>
            ) : null}
          </g>
        );
      })}
      {marker ? <circle className="studio-packet" cx={marker.x} cy={marker.y} r="8" /> : null}
    </svg>
  );
}
