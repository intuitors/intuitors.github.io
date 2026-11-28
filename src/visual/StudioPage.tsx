import { lazy, Suspense } from "react";
import { Link, useParams } from "react-router-dom";
import { SKILL_BY_ID } from "../content/blueprint";
import { Empty } from "../ui/widgets";
import { VISUALS, visualById } from "./catalog";
import "./studio.css";

const PAGES = {
  "landing-zone": lazy(() => import("./prototypes/LandingZone").then((module) => ({ default: module.LandingZoneStudio }))),
  "transit-gateway": lazy(() => import("./prototypes/TransitGateway").then((module) => ({ default: module.TransitGatewayStudio }))),
  "disaster-recovery": lazy(() => import("./prototypes/DisasterRecovery").then((module) => ({ default: module.DisasterRecoveryStudio }))),
  "event-patterns": lazy(() => import("./prototypes/EventPatterns").then((module) => ({ default: module.EventPatternsStudio }))),
  "database-tree": lazy(() => import("./prototypes/DatabaseTree").then((module) => ({ default: module.DatabaseTreeStudio }))),
};

export function StudioIndexPage() {
  return (
    <div className="stack">
      <header>
        <h1>Visual learning studio</h1>
        <p className="lede">
          Five interactive prototypes for SAP-C03. Each one is a teaching model with selectable parts, a text equivalent, and an original check. None of them is an official AWS reference architecture or an exam question.
        </p>
      </header>
      <ul className="list">
        {VISUALS.map((entry) => (
          <li key={entry.id}>
            <article className="card stack">
              <h2>
                <Link to={entry.href}>{entry.title}</Link>
              </h2>
              <p>{entry.summary}</p>
              <p>
                <strong>What you can do.</strong> {entry.practice}
              </p>
              <p className="muted">
                {entry.skillIds.map((id) => (
                  <Link key={id} to={`/learn/${id}`}>
                    {id}
                    {SKILL_BY_ID.get(id) ? "" : " missing"}
                    {" "}
                  </Link>
                ))}
              </p>
              <Link className="btn primary" to={entry.href}>
                Open {entry.title}
              </Link>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function VisualRoute() {
  const { visualId = "" } = useParams();
  const entry = visualById(visualId);
  const Page = PAGES[visualId as keyof typeof PAGES];
  if (!entry || !Page) {
    return (
      <Empty title="Visual not found" action={<Link className="btn" to="/studio">Visual studio</Link>}>
        That prototype is not in the studio.
      </Empty>
    );
  }
  return (
    <Suspense fallback={<p className="muted">Loading the prototype…</p>}>
      <Page />
    </Suspense>
  );
}
