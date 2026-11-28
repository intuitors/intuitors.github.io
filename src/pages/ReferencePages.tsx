import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { CONTENT_VERSION, DOMAINS, EXAM_FACTS, SKILL_BY_ID } from "../content/blueprint";
import { COMPARISONS, GLOSSARY, PATTERNS, SERVICES, SOURCE_REGISTER } from "../content/handbook";
import { searchDocuments, type SearchDocument } from "../lib/search";
import { useLearner } from "../state/LearnerContext";
import { BookmarkButton } from "../ui/actions";
import { Crumbs, Empty, Flow, Pill } from "../ui/widgets";
import { visualsForService } from "../visual/catalog";
import { NoteBox } from "./LearnPages";
import type { DomainId, ServiceScope } from "../types";

const SCOPE_LABEL: Record<ServiceScope, string> = {
  "in-scope": "In scope",
  "named-in-task": "Named in a task",
  "out-of-scope": "Out of scope",
  "c02-removed": "Removed since SAP-C02",
};

export function HandbookPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [scope, setScope] = useState<ServiceScope | "">("");
  const [domainId, setDomainId] = useState("");
  const [groupBy, setGroupBy] = useState<"category" | "domain">("category");
  const categories = [...new Set(SERVICES.map((service) => service.category))].sort();
  const services = SERVICES.filter((service) => {
    if (category && service.category !== category) return false;
    if (scope && service.scope !== scope) return false;
    if (domainId && !service.domainIds.includes(domainId as DomainId)) return false;
    if (!query.trim()) return true;
    const haystack = `${service.name} ${service.aliases.join(" ")} ${service.summary}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });
  const groups = new Map<string, typeof services>();
  const addToGroup = (key: string, service: (typeof services)[number]) => {
    const current = groups.get(key) ?? [];
    if (!current.some((item) => item.id === service.id)) groups.set(key, [...current, service]);
  };
  for (const service of services) {
    if (groupBy === "category") {
      addToGroup(service.category, service);
      continue;
    }
    if (service.domainIds.length === 0) {
      addToGroup("Not a SAP-C03 study target", service);
      continue;
    }
    for (const id of service.domainIds) {
      const number = DOMAINS.find((domain) => domain.id === id)?.number;
      addToGroup(`Domain ${number ?? id}`, service);
    }
  }

  return (
    <div className="stack">
      <header>
        <h1>Service handbook</h1>
        <p className="lede">
          Services named on the SAP-C03 in-scope page, plus features the tasks name that are not separate in-scope lines. Out-of-scope and SAP-C02 removals are labelled so they are not studied as current targets. Quotas and prices are not invented here.
        </p>
      </header>
      <div className="filters">
        <label>
          Search
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="KMS, queue, transit gateway" />
        </label>
        <label>
          Category
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">Any</option>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label>
          Exam domain
          <select value={domainId} onChange={(event) => setDomainId(event.target.value)}>
            <option value="">Any</option>
            {DOMAINS.map((domain) => <option key={domain.id} value={domain.id}>{domain.number}. {domain.name}</option>)}
          </select>
        </label>
        <label>
          Group
          <select value={groupBy} onChange={(event) => setGroupBy(event.target.value as "category" | "domain")}>
            <option value="category">Category</option>
            <option value="domain">Exam domain</option>
          </select>
        </label>
        <label>
          Exam scope
          <select value={scope} onChange={(event) => setScope(event.target.value as ServiceScope | "")}>
            <option value="">Any</option>
            {(Object.keys(SCOPE_LABEL) as ServiceScope[]).map((item) => (
              <option key={item} value={item}>{SCOPE_LABEL[item]}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="muted">{services.length} services</p>
      {services.length === 0 ? (
        <Empty title="No services match">Clear a filter or try the service’s shorter name.</Empty>
      ) : (
        [...groups.entries()].sort((a, b) => a[0].localeCompare(b[0], undefined, { numeric: true })).map(([label, items]) => (
          <section key={label} className="stack">
            <h2>{label}</h2>
            <ul className="list">
              {items.map((service) => (
                <li key={service.id}>
                  <Link className="skill-row" to={`/handbook/services/${service.id}`}>
                    <span>
                      <strong>{service.name}</strong>
                      <small> {service.category} · {service.summary.slice(0, 140)}</small>
                    </span>
                    <Pill tone={service.scope === "in-scope" ? "good" : service.scope === "named-in-task" ? "info" : "warn"}>{SCOPE_LABEL[service.scope]}</Pill>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
      <section className="card stack">
        <h2>Comparisons</h2>
        <ul className="list">
          {COMPARISONS.map((item) => (
            <li key={item.id}><Link to={`/handbook/compare/${item.id}`}>{item.title}</Link></li>
          ))}
        </ul>
        <p><Link to="/handbook/compare">Open the comparison index</Link></p>
      </section>
      <section className="card stack">
        <h2>Patterns</h2>
        <ul className="list">
          {PATTERNS.map((item) => (
            <li key={item.id}><Link to={`/handbook/patterns/${item.id}`}>{item.name}</Link></li>
          ))}
        </ul>
      </section>
    </div>
  );
}

export function ServicePage() {
  const { serviceId = "" } = useParams();
  const service = SERVICES.find((item) => item.id === serviceId);
  const { state, dispatch } = useLearner();
  if (!service) return <Empty title="Service not found" action={<Link className="btn" to="/handbook">Handbook</Link>}>That service is not in the catalogue.</Empty>;
  const mark = state.serviceMarks[service.id];
  const related = COMPARISONS.filter((item) => item.services.some((name) => name.toLowerCase().includes(service.name.toLowerCase().split(" ").slice(-1)[0] ?? "")));

  return (
    <article className="stack">
      <Crumbs items={[{ href: "/handbook", label: "Handbook" }, { label: service.name }]} />
      <header className="cluster" style={{ justifyContent: "space-between" }}>
        <div>
          <h1>{service.name}</h1>
          <p className="lede">{service.summary}</p>
        </div>
        <BookmarkButton targetType="service" targetId={service.id} />
      </header>
      <div className="cluster">
        <Pill tone={service.scope === "in-scope" ? "good" : "warn"}>{SCOPE_LABEL[service.scope]}</Pill>
        <Pill>{service.category}</Pill>
        {service.contentStatus === "needs-review" ? <Pill tone="warn">Needs review</Pill> : <Pill tone="good">Reviewed {service.lastReviewed}</Pill>}
        <Pill>{service.depth === "deep" ? "Deeper note" : "Overview"}</Pill>
      </div>
      {service.scopeNote ? <p className="callout">{service.scopeNote}</p> : null}
      <div className="cluster">
        <button className="btn" type="button" aria-pressed={mark === "learned"} onClick={() => dispatch({ type: "mark-service", serviceId: service.id, mark: mark === "learned" ? "clear" : "learned" })}>Mark learned</button>
        <button className="btn" type="button" aria-pressed={mark === "revise"} onClick={() => dispatch({ type: "mark-service", serviceId: service.id, mark: mark === "revise" ? "clear" : "revise" })}>Mark to revise</button>
      </div>
      <Section title="Use it when" items={service.whenToUse} />
      <Section title="Choose something else when" items={service.whenNotToUse} />
      <Section title="Limits to verify" items={service.limitations} />
      <Section title="Often sits next to" items={service.integrations} />
      <Section title="Security" items={service.security} />
      <Section title="What drives cost" items={service.costDrivers} />
      <Section title="Resilience" items={service.resilience} />
      <Section title="Exam traps" items={service.examTraps} />
      {service.skillIds.length > 0 ? (
        <section className="card">
          <h2>Mapped skills</h2>
          <ul>{service.skillIds.map((id) => <li key={id}><Link to={`/learn/${id}`}>{id}</Link> {SKILL_BY_ID.get(id)?.statement}</li>)}</ul>
        </section>
      ) : null}
      {related.length > 0 ? (
        <section className="card">
          <h2>Comparisons</h2>
          <ul>{related.map((item) => <li key={item.id}><Link to={`/handbook/compare/${item.id}`}>{item.title}</Link></li>)}</ul>
        </section>
      ) : null}
      {visualsForService(service.id).length > 0 ? (
        <section className="card">
          <h2>Visual studio</h2>
          <ul>{visualsForService(service.id).map((visual) => <li key={visual.id}><Link to={visual.href}>{visual.title}</Link></li>)}</ul>
        </section>
      ) : null}
      <section className="card">
        <h2>Sources</h2>
        <ul>{service.sources.map((source) => <li key={source.url}><a href={source.url}>{source.title}</a>{source.verified ? ` · checked ${source.verified}` : ""}</li>)}</ul>
      </section>
      <NoteBox targetType="service" targetId={service.id} title={service.name} />
    </article>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <section className="card">
      <h2>{title}</h2>
      <ul>{items.map((item) => <li key={item}>{item}</li>)}</ul>
    </section>
  );
}

export function ComparePage() {
  const { comparisonId } = useParams();
  if (!comparisonId) {
    return (
      <div className="stack">
        <h1>Comparisons</h1>
        <p className="lede">Boundaries between services that exam scenarios often place next to each other. These are teaching notes, not official objective quotations.</p>
        <ul className="list">
          {COMPARISONS.map((item) => (
            <li key={item.id}>
              <Link className="skill-row" to={`/handbook/compare/${item.id}`}>
                <span><strong>{item.title}</strong><small> {item.summary}</small></span>
                <Pill>{item.services.join(" · ")}</Pill>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  const comparison = COMPARISONS.find((item) => item.id === comparisonId);
  if (!comparison) return <Empty title="Comparison not found" action={<Link className="btn" to="/handbook/compare">All comparisons</Link>}>That comparison is not in the handbook.</Empty>;
  return (
    <article className="stack">
      <Crumbs items={[{ href: "/handbook", label: "Handbook" }, { href: "/handbook/compare", label: "Comparisons" }, { label: comparison.title }]} />
      <h1>{comparison.title}</h1>
      <p className="lede">{comparison.summary}</p>
      <p className="callout">{comparison.boundary}</p>
      <div className="table-wrap card">
        <table>
          <thead>
            <tr>
              <th>Aspect</th>
              {comparison.services.map((service) => <th key={service}>{service}</th>)}
            </tr>
          </thead>
          <tbody>
            {[...comparison.rows, ...verifyRows(comparison)].map((row) => (
              <tr key={row.aspect}>
                <th>{row.aspect}</th>
                {comparison.services.map((service, index) => <td key={service}>{row.values[index] ?? "—"}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {comparison.examWording.length > 0 ? (
        <section className="card">
          <h2>How a stem usually signals the choice</h2>
          <ul>{comparison.examWording.map((item) => <li key={item.service}><strong>{item.service}.</strong> {item.wording}</li>)}</ul>
        </section>
      ) : null}
      <p>{comparison.skillIds.map((id) => <Link key={id} to={`/learn/${id}`}>{id} </Link>)}</p>
      <ul>{comparison.sources.map((source) => <li key={source.url}><a href={source.url}>{source.title}</a></li>)}</ul>
    </article>
  );
}

export function PatternPage() {
  const { patternId = "" } = useParams();
  const pattern = PATTERNS.find((item) => item.id === patternId);
  const { state, dispatch } = useLearner();
  if (!pattern) return <Empty title="Pattern not found" action={<Link className="btn" to="/handbook">Handbook</Link>}>That pattern is not in the handbook.</Empty>;
  const mark = state.patternMarks[pattern.id];
  return (
    <article className="stack">
      <Crumbs items={[{ href: "/handbook", label: "Handbook" }, { label: pattern.name }]} />
      <header className="cluster" style={{ justifyContent: "space-between" }}>
        <h1>{pattern.name}</h1>
        <BookmarkButton targetType="pattern" targetId={pattern.id} />
      </header>
      <p className="lede">{pattern.summary}</p>
      <div className="cluster">
        <button className="btn" type="button" aria-pressed={mark === "learned"} onClick={() => dispatch({ type: "mark-pattern", patternId: pattern.id, mark: mark === "learned" ? "clear" : "learned" })}>Mark learned</button>
        <button className="btn" type="button" aria-pressed={mark === "revise"} onClick={() => dispatch({ type: "mark-pattern", patternId: pattern.id, mark: mark === "revise" ? "clear" : "revise" })}>Mark to revise</button>
      </div>
      <section className="card">
        <h2>Flow</h2>
        <Flow steps={pattern.flow} summary={pattern.tradeoffs} />
      </section>
      <Section title="Choose it when" items={pattern.chooseWhen} />
      <Section title="Avoid it when" items={pattern.avoidWhen} />
      <section className="card">
        <h2>Services</h2>
        <p>{pattern.services.join(", ")}</p>
        <p>{pattern.skillIds.map((id) => <Link key={id} to={`/learn/${id}`}>{id} </Link>)}</p>
      </section>
      <ul>{pattern.sources.map((source) => <li key={source.url}><a href={source.url}>{source.title}</a></li>)}</ul>
    </article>
  );
}

export function GlossaryPage() {
  const [query, setQuery] = useState("");
  const terms = GLOSSARY.filter((entry) => {
    const haystack = `${entry.term} ${entry.aliases.join(" ")} ${entry.definition}`.toLowerCase();
    return haystack.includes(query.trim().toLowerCase());
  });
  return (
    <div className="stack">
      <h1>Glossary</h1>
      <p className="lede">Short definitions used in the lessons. Each entry links to the skills that use the term.</p>
      <label>
        Search terms
        <input value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      {terms.length === 0 ? <Empty title="No terms match">Try an alias such as RPO or SCP.</Empty> : (
        <ul className="list">
          {terms.map((entry) => (
            <li key={entry.id}>
              <Link className="skill-row" to={`/glossary/${entry.id}`}>
                <span><strong>{entry.term}</strong><small> {entry.definition.slice(0, 160)}</small></span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function GlossaryTermPage() {
  const { termId = "" } = useParams();
  const entry = GLOSSARY.find((item) => item.id === termId);
  if (!entry) return <Empty title="Term not found" action={<Link className="btn" to="/glossary">Glossary</Link>}>That term is not in the glossary.</Empty>;
  return (
    <article className="stack">
      <Crumbs items={[{ href: "/glossary", label: "Glossary" }, { label: entry.term }]} />
      <header className="cluster" style={{ justifyContent: "space-between" }}>
        <h1>{entry.term}</h1>
        <BookmarkButton targetType="glossary" targetId={entry.id} />
      </header>
      {entry.aliases.length > 0 ? <p className="muted">Also called {entry.aliases.join(", ")}</p> : null}
      <p>{entry.definition}</p>
      <p className="callout">{entry.example}</p>
      <p>{entry.skillIds.map((id) => <Link key={id} to={`/learn/${id}`}>{id} </Link>)}</p>
      <NoteBox targetType="glossary" targetId={entry.id} title={entry.term} />
    </article>
  );
}

const KIND_LABEL: Record<SearchDocument["kind"], string> = {
  lesson: "Lesson",
  service: "Service",
  pattern: "Pattern",
  question: "Question",
  flashcard: "Flashcard",
  glossary: "Glossary",
  scenario: "Scenario",
  comparison: "Comparison",
  visual: "Visual",
};

export function SearchPage() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") ?? "";
  const kind = params.get("kind") ?? "";
  const [corpus, setCorpus] = useState<SearchDocument[] | null>(null);
  useEffect(() => {
    let live = true;
    void import("../lib/searchCorpus").then((module) => {
      void module.searchCorpus().then((documents) => {
        if (live) setCorpus(documents);
      });
    });
    return () => {
      live = false;
    };
  }, []);
  const hits = corpus === null || query.trim().length < 2 ? [] : searchDocuments(corpus, query, 40).filter((hit) => !kind || hit.document.kind === kind);

  return (
    <div className="stack">
      <h1>Search</h1>
      <p className="lede">Search matches every word. Short names such as DMS, RTO, and SCP also match the longer term. A single letter is ignored.</p>
      <form
        className="cluster"
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          const data = new FormData(event.currentTarget);
          const next = new URLSearchParams(params);
          next.set("q", String(data.get("q") ?? ""));
          setParams(next);
        }}
      >
        <label className="sr" htmlFor="page-search">Search query</label>
        <input id="page-search" name="q" defaultValue={query} key={query} />
        <button className="btn primary" type="submit">Search</button>
      </form>
      <div className="cluster">
        <button className="btn" type="button" aria-pressed={kind === ""} onClick={() => setKind(params, setParams, "")}>All</button>
        {(Object.keys(KIND_LABEL) as SearchDocument["kind"][]).map((item) => (
          <button key={item} className="btn" type="button" aria-pressed={kind === item} onClick={() => setKind(params, setParams, item)}>{KIND_LABEL[item]}</button>
        ))}
      </div>
      {query.trim().length < 2 ? <Empty title="Type at least two letters">Try “transit gateway” or “RPO”.</Empty> : corpus === null ? (
        <p className="muted">Loading the catalogue…</p>
      ) : hits.length === 0 ? (
        <Empty title="No matches">Try a service name or a skill id such as 2.2.4.</Empty>
      ) : (
        <ul className="list">
          {hits.map((hit) => (
            <li key={`${hit.document.kind}:${hit.document.id}`}>
              <Link className="skill-row" to={hit.document.href}>
                <span><strong>{hit.document.title}</strong><small> {hit.snippet}</small></span>
                <Pill>{KIND_LABEL[hit.document.kind]}</Pill>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function verifyRows(comparison: { services: string[]; rows: { aspect: string }[] }) {
  const present = new Set(comparison.rows.map((row) => row.aspect));
  const rows = [
    { aspect: "Pricing drivers", values: comparison.services.map(() => "Metered usage. This comparison does not quote a rate. Check the current pricing page before a cost decision.") },
    { aspect: "Constraints to verify", values: comparison.services.map(() => "Quotas, Regional availability, and feature support change. This table states no numeric limit.") },
  ];
  return rows.filter((row) => !present.has(row.aspect));
}

function setKind(params: URLSearchParams, setParams: (next: URLSearchParams) => void, kind: string) {
  const next = new URLSearchParams(params);
  if (kind) next.set("kind", kind);
  else next.delete("kind");
  setParams(next);
}

export function SourcesPage() {
  return (
    <div className="stack">
      <h1>Sources</h1>
      <p className="lede">
        Content version {CONTENT_VERSION}. Official facts were checked on {EXAM_FACTS.verified}. Skill statements are copied from the domain pages. Explanations, patterns, and practice questions are original teaching material.
      </p>
      <section className="card">
        <h2>Exam logistics used by this app</h2>
        <ul>
          <li>{EXAM_FACTS.presentedQuestions} questions presented, of which {EXAM_FACTS.scoredQuestions} are scored and {EXAM_FACTS.unscoredQuestions} are unscored and unidentified.</li>
          <li>{EXAM_FACTS.durationMinutes} minutes. List price {EXAM_FACTS.costUsd} USD, before tax. Delivery: {EXAM_FACTS.delivery}.</li>
          <li>Scaled score {EXAM_FACTS.scaledMin}–{EXAM_FACTS.scaledMax}. The exam guide states a passing score of {EXAM_FACTS.passingScaledScore}. Some secondary articles have said 720. This app follows the exam guide.</li>
          <li>Languages: {EXAM_FACTS.languages.join(", ")}. Validity {EXAM_FACTS.validityYears} years.</li>
          <li>Domains: {DOMAINS.map((domain) => `${domain.number} ${Math.round(domain.weight * 100)}%`).join(", ")}.</li>
        </ul>
      </section>
      <div className="table-wrap">
        <table>
          <thead>
            <tr><th>Source</th><th>What it supports</th><th>Status</th></tr>
          </thead>
          <tbody>
            {SOURCE_REGISTER.map((source) => (
              <tr key={source.url}>
                <td><a href={source.url}>{source.title}</a><div className="muted">Checked {source.verified}</div></td>
                <td>{source.supports}</td>
                <td>{source.status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
