import { useEffect, useId, useRef, type ReactNode } from "react";
import { Link } from "react-router-dom";

export function Meter({ value, label }: { value: number; label: string }) {
  const width = Math.max(0, Math.min(100, value));
  return (
    <div className="bar" role="meter" aria-valuenow={Math.round(width)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <span style={{ width: `${width}%` }} />
    </div>
  );
}

export function Empty({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="card stack">
      <h2>{title}</h2>
      <div className="muted">{children}</div>
      {action}
    </div>
  );
}

export function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("button, input, textarea, select, a")?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !ref.current) return;
      const items = [...ref.current.querySelectorAll<HTMLElement>("button, input, textarea, select, a")].filter((item) => !item.hasAttribute("disabled"));
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, []);
  return (
    <div className="modal-back" role="presentation" onMouseDown={onClose}>
      <div
        className="card modal stack"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        ref={ref}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </div>
  );
}

export function Flow({
  steps,
  summary,
}: {
  steps: { step: string; detail: string }[];
  summary: string;
}) {
  return (
    <div>
      <p className="muted">{summary}</p>
      <ol className="flow">
        {steps.map((step) => (
          <li key={step.step} className="node">
            <strong>{step.step}</strong>
            <div className="muted">{step.detail}</div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function SelectableFlow({
  nodes,
  edges,
  summary,
}: {
  nodes: { id: string; label: string; detail: string }[];
  edges: { from: string; to: string; label: string }[];
  summary: string;
}) {
  return (
    <div className="stack">
      <p>{summary}</p>
      <div className="flow">
        {nodes.map((node) => (
          <details key={node.id}>
            <summary>{node.label}</summary>
            <p>{node.detail}</p>
          </details>
        ))}
      </div>
      <ul className="muted">
        {edges.map((edge) => (
          <li key={`${edge.from}-${edge.to}-${edge.label}`}>
            {nodes.find((node) => node.id === edge.from)?.label ?? edge.from} → {nodes.find((node) => node.id === edge.to)?.label ?? edge.to}
            {edge.label ? ` (${edge.label})` : ""}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Crumbs({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav className="crumbs" aria-label="Breadcrumb">
      {items.map((item, index) => (
        <span key={item.label}>
          {index > 0 ? " / " : ""}
          {item.href ? <Link to={item.href}>{item.label}</Link> : item.label}
        </span>
      ))}
    </nav>
  );
}

export function Pill({ children, tone }: { children: ReactNode; tone?: "good" | "warn" | "bad" | "info" }) {
  return <span className={tone ? `pill ${tone}` : "pill"}>{children}</span>;
}
