import { useState } from "react";
import { Link } from "react-router-dom";
import { visualById } from "../catalog";
import { dbBack, dbProgress, dbQuestions, dbResult, type DbAnswers, type DbKey } from "../database";
import { StudioFrame, UnderstandingCheck } from "../ui";
import "../studio.css";

const entry = visualById("database-tree");

export function DatabaseTreeStudio() {
  const [token, setToken] = useState(0);
  const [answers, setAnswers] = useState<DbAnswers>({});
  if (!entry) return null;
  const questions = dbQuestions(answers);
  const progress = dbProgress(answers);
  const current = questions.find((question) => answers[question.key] === undefined);
  const result = dbResult(answers);

  function answer(key: DbKey, id: string) {
    setAnswers((previous) => ({ ...previous, [key]: id }) as DbAnswers);
  }

  return (
    <StudioFrame
      entry={entry}
      onReset={() => {
        setToken((value) => value + 1);
        setAnswers({});
      }}
      text={
        <>
          <p>The tree asks what the store is for before it names a service. Analytical work shortlists Redshift. Search shortlists OpenSearch. A cache-only answer shortlists ElastiCache and says the cache is not the system of record. DAX is only the DynamoDB accelerator.</p>
          <p>Operational work then asks for the access pattern, the transaction, the throughput, the latency, the Regions, and whether a cache sits in front. Relational writes in more than one Region are reported as a conflict. A mixed access pattern is reported as insufficient. Aurora or RDS is the relational shortlist. DynamoDB is the key-value shortlist. Global tables are not described as read-only replicas.</p>
        </>
      }
      check={
        <UnderstandingCheck
          key={token}
          prompt="Several order rows and a payment row must commit or roll back together in one Region. Where does the shortlist start?"
          correctId="relational"
          explanation="The shortlist starts at Aurora or RDS because the stem needs a relational multi-record commit. DynamoDB has transactional APIs, and this tree does not invent a transaction-size quota. ElastiCache is not the system of record. OpenSearch and Redshift are not the OLTP primary for this stem."
          options={[
            { id: "relational", label: "Aurora or RDS. The commit is relational, and the cache is not the durable store." },
            { id: "cache", label: "ElastiCache, because a cache is the durable system of record." },
            { id: "search", label: "OpenSearch, because a search index commits the payment." },
            { id: "warehouse", label: "Redshift, because a warehouse should be the OLTP primary." },
          ]}
        />
      }
    >
      <section className="card stack">
        <h2>Decision</h2>
        <p role="status">{progress.label}</p>
        <progress value={progress.finished ? progress.total : Math.max(0, progress.current - 1)} max={progress.total} aria-label="Decision progress" />
        <div className="cluster">
          <button className="btn" type="button" disabled={Object.keys(answers).length === 0} onClick={() => setAnswers((previous) => dbBack(previous))}>
            Back
          </button>
          <button className="btn" type="button" onClick={() => setAnswers({})}>
            Restart
          </button>
        </div>
        {current && !progress.finished ? (
          <fieldset className="studio-segment">
            <legend>{current.prompt}</legend>
            <p>{current.why}</p>
            <div className="stack">
              {current.options.map((option) => (
                <button key={option.id} className="btn" type="button" onClick={() => answer(current.key, option.id)}>
                  {option.label}
                </button>
              ))}
            </div>
          </fieldset>
        ) : null}
        {result ? (
          <div className={result.status === "recommendation" ? "stack" : "callout stack"} aria-live="polite">
            <h3>
              {result.status === "recommendation" ? "Shortlist" : result.status === "conflict" ? "Conflict" : "Not enough to choose"}: {result.title}
            </h3>
            <p>{result.summary}</p>
            <h3>Assumptions</h3>
            <ul>
              {result.assumptions.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3>Alternatives</h3>
            <ul>
              {result.alternatives.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3>What would change the choice</h3>
            <ul>
              {result.wouldChange.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p>
              Handbook:{" "}
              {result.serviceIds.map((id) => {
                const service = entry.services.find((item) => item.id === id);
                return (
                  <Link key={id} to={`/handbook/services/${id}`}>
                    {service?.name ?? id}
                    {" "}
                  </Link>
                );
              })}
            </p>
          </div>
        ) : null}
      </section>
    </StudioFrame>
  );
}
