import { useEffect, useId, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { DOMAINS, SKILL_BY_ID } from "../content/blueprint";
import { Crumbs } from "../ui/widgets";
import type { VisualEntry } from "./catalog";
import { Diagram, nodeBox, type DiagramEdge, type DiagramNode } from "./diagram";

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
    const read = () => setReduced(document.documentElement.dataset.motion === "reduce" || media?.matches === true);
    read();
    media?.addEventListener("change", read);
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-motion"] });
    return () => {
      media?.removeEventListener("change", read);
      observer.disconnect();
    };
  }, []);
  return reduced;
}

export function Legend({ items }: { items: { tone: string; letter: string; label: string; meaning: string }[] }) {
  return (
    <ul className="studio-legend">
      {items.map((item) => (
        <li key={item.label}>
          <span className={`swatch tone-${item.tone}`} aria-hidden="true">
            {item.letter}
          </span>
          <span>
            <strong>{item.label}.</strong> {item.meaning}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function ChoiceGroup<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { id: T; label: string }[];
  onChange: (id: T) => void;
}) {
  const name = useId();
  return (
    <fieldset className="studio-segment">
      <legend>{label}</legend>
      <div className="studio-choices">
        {options.map((option) => (
          <label key={option.id}>
            <input type="radio" name={name} value={option.id} checked={value === option.id} onChange={() => onChange(option.id)} />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function UnderstandingCheck({
  prompt,
  options,
  correctId,
  explanation,
}: {
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
}) {
  const [choice, setChoice] = useState<string | null>(null);
  const name = useId();
  return (
    <section className="card stack">
      <h2>Check your understanding</h2>
      <p className="muted">Original practice for this page. It stays in this view. It is not stored, and it is not an AWS exam question.</p>
      <fieldset className="studio-segment">
        <legend>{prompt}</legend>
        {options.map((option) => (
          <label key={option.id} className="studio-choice">
            <input type="radio" name={name} value={option.id} checked={choice === option.id} onChange={() => setChoice(option.id)} />
            <span>{option.label}</span>
          </label>
        ))}
      </fieldset>
      {choice ? (
        <p className="callout" role="status">
          <strong>{choice === correctId ? "Matches this studio’s explanation." : "Not the best fit for this stem."}</strong> {explanation}
        </p>
      ) : (
        <p className="muted">Choose one answer. The explanation appears here, right or wrong.</p>
      )}
    </section>
  );
}

export function StudioFrame({
  entry,
  onReset,
  children,
  text,
  check,
}: {
  entry: VisualEntry;
  onReset: () => void;
  children: ReactNode;
  text: ReactNode;
  check: ReactNode;
}) {
  const domains = [...new Set(entry.skillIds.map((id) => SKILL_BY_ID.get(id)?.domainId).filter((id) => id !== undefined))];
  return (
    <article className="stack studio">
      <Crumbs items={[{ href: "/studio", label: "Visual studio" }, { label: entry.title }]} />
      <header>
        <h1>{entry.title}</h1>
        <p className="lede">{entry.summary}</p>
        <p className="callout">{entry.callout}</p>
      </header>
      <div className="cluster">
        <button className="btn" type="button" onClick={onReset}>
          Reset this prototype
        </button>
        <span className="muted">Checked {entry.lastVerified}. Teaching notes are marked separately from documentation.</span>
      </div>
      {children}
      <section className="card stack">
        <h2>Text equivalent</h2>
        {text}
      </section>
      <section className="card">
        <h2>Exam focus</h2>
        <p>{entry.examFocus}</p>
        <p className="muted">This is a study emphasis. It is not an official item-writing guide.</p>
      </section>
      <section className="card">
        <h2>SAP-C03 mappings</h2>
        <p>
          {domains.map((id) => {
            const domain = DOMAINS.find((item) => item.id === id);
            return (
              <Link key={id} to={`/domains/${id}`}>
                {domain ? `${domain.number}. ${domain.name}` : id}
                {". "}
              </Link>
            );
          })}
        </p>
        <ul>
          {entry.skillIds.map((id) => {
            const skill = SKILL_BY_ID.get(id);
            return (
              <li key={id}>
                <Link to={`/learn/${id}`}>{id}</Link>
                {skill ? ` · task ${skill.taskId}. ${skill.statement}` : " · missing skill"}
              </li>
            );
          })}
        </ul>
      </section>
      <section className="card">
        <h2>Handbook</h2>
        <ul>
          {entry.services.map((service) => (
            <li key={service.id}>
              <Link to={`/handbook/services/${service.id}`}>{service.name}</Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="card">
        <h2>Sources</h2>
        <ul>
          {entry.sources.map((source) => (
            <li key={source.url}>
              <a href={source.url}>{source.title}</a>
              {` · checked ${source.verified}. ${source.note}`}
            </li>
          ))}
        </ul>
      </section>
      {check}
    </article>
  );
}

export function StudioCanvas({
  nodes,
  edges,
  selected,
  onSelect,
  activeNodeIds,
  activeEdgeIds,
  flowingEdgeIds,
  marker,
  legend,
  width,
  height,
  label,
  resetToken,
}: {
  nodes: DiagramNode[];
  edges: DiagramEdge[];
  selected: string | null;
  onSelect: (id: string) => void;
  activeNodeIds: ReadonlySet<string> | null;
  activeEdgeIds: ReadonlySet<string> | null;
  flowingEdgeIds?: ReadonlySet<string>;
  marker?: { x: number; y: number } | null;
  legend: { tone: string; letter: string; label: string; meaning: string }[];
  width: number;
  height: number;
  label: string;
  resetToken: number;
}) {
  const [scale, setScale] = useState(1);
  const selectedNode = nodes.find((node) => node.id === selected) ?? null;
  useEffect(() => {
    setScale(1);
  }, [resetToken]);

  return (
    <div className="studio-split">
      <div className="stack">
        <div className="cluster">
          <button className="btn" type="button" onClick={() => setScale((value) => Math.min(1.6, Number((value + 0.2).toFixed(2))))}>
            Zoom in
          </button>
          <button className="btn" type="button" onClick={() => setScale((value) => Math.max(1, Number((value - 0.2).toFixed(2))))}>
            Zoom out
          </button>
          <button className="btn" type="button" onClick={() => setScale(1)}>
            Reset view
          </button>
          <span className="muted" role="status">
            View {Math.round(scale * 100)}%. Scroll the diagram to pan. Labels are not shrunk below this size.
          </span>
        </div>
        <div className="studio-scroll">
          <Diagram
            nodes={nodes}
            edges={edges}
            selected={selected}
            onSelect={onSelect}
            activeNodeIds={activeNodeIds}
            activeEdgeIds={activeEdgeIds}
            flowingEdgeIds={flowingEdgeIds}
            marker={marker}
            width={width}
            height={height}
            scale={scale}
            label={label}
          />
        </div>
        <Legend items={legend} />
        <div>
          <h2>Components</h2>
          <ul className="studio-node-list">
            {nodes.map((node) => (
              <li key={node.id}>
                <button type="button" className="btn" aria-pressed={selected === node.id} onClick={() => onSelect(node.id)}>
                  <span className={`swatch tone-${node.tone}`} aria-hidden="true">
                    {node.kind.slice(0, 1)}
                  </span>
                  {node.kind}: {node.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="card stack studio-detail" aria-live="polite">
        {selectedNode ? (
          <>
            <h2>{selectedNode.label}</h2>
            <p className="muted">{selectedNode.kind}</p>
            {selectedNode.fact ? (
              <p>
                <strong>From AWS documentation.</strong> {selectedNode.fact}
              </p>
            ) : null}
            <p>
              <strong>Teaching note.</strong> {selectedNode.note}
            </p>
            {selectedNode.exam ? (
              <p>
                <strong>Exam trap.</strong> {selectedNode.exam}
              </p>
            ) : null}
          </>
        ) : (
          <>
            <h2>Nothing selected</h2>
            <p>Select a shape in the diagram or a button in the component list. The same detail opens either way. Hover is not required.</p>
          </>
        )}
      </div>
    </div>
  );
}

export function emphasisFor(
  edges: DiagramEdge[],
  lens: string,
  selected: string | null,
): { nodes: ReadonlySet<string> | null; edges: ReadonlySet<string> | null } {
  if (lens === "all" && selected === null) return { nodes: null, edges: null };
  const active = edges.filter((edge) => {
    const lensOk = lens === "all" || edge.groups.includes(lens);
    const selectOk = selected === null || edge.from === selected || edge.to === selected;
    return lensOk && selectOk;
  });
  const nodes = new Set<string>();
  if (selected) nodes.add(selected);
  for (const edge of active) {
    nodes.add(edge.from);
    nodes.add(edge.to);
  }
  return { nodes, edges: new Set(active.map((edge) => edge.id)) };
}

export function markerOn(nodes: DiagramNode[], id: string | null): { x: number; y: number } | null {
  const node = nodes.find((item) => item.id === id);
  if (!node) return null;
  const box = nodeBox(node);
  return { x: box.cx, y: box.cy };
}
