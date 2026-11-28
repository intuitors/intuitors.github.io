import { Link } from "react-router-dom";
import { ALL_SKILLS, DOMAINS, EXAM_FACTS } from "../content/blueprint";
import { activityDates, masteryMap, minutesOnDate, weakSkillIds } from "../lib/catalog";
import { localDate, studyStreak } from "../lib/dates";
import { pct, plural, ratioPct } from "../lib/format";
import { readinessReport } from "../lib/readiness";
import { MASTERY_LABEL } from "../lib/mastery";
import { useLearner } from "../state/LearnerContext";
import { Meter, Pill } from "../ui/widgets";

export function DashboardPage() {
  const { state } = useLearner();
  const today = localDate(new Date());
  const map = masteryMap(state);
  const readiness = readinessReport(ALL_SKILLS, state.attempts, new Date());
  const streak = studyStreak(activityDates(state), today);
  const minutes = minutesOnDate(state, today);
  const completed = Object.values(state.lessonProgress).filter((item) => item.completedAt).length;
  const attempted = new Set(state.attempts.map((attempt) => attempt.questionId)).size;
  const first = state.attempts.filter((attempt) => attempt.firstAttempt);
  const accuracy = first.length ? first.filter((attempt) => attempt.correct).length / first.length : null;
  const weak = weakSkillIds(map).slice(0, 5);
  const mastered = [...map.values()].filter((item) => item.status === "mastered" || item.status === "proficient").length;

  return (
    <div className="stack">
      <header>
        <h1>Today’s architecture practice</h1>
        <p className="lede">
          A personal workspace for the {EXAM_FACTS.name}. Readiness uses your answers and the official domain weights. It is not an AWS scaled score and it does not predict a pass.
        </p>
      </header>
      <section className="grid four">
        <article className="card metric">
          <span>Practice readiness</span>
          <strong>{readiness.estimate === null ? "—" : pct(readiness.estimate, 0)}</strong>
          <span>
            {readiness.estimate === null
              ? `Need ${8} first attempts in a domain`
              : `${readiness.confidenceLabel} confidence · ${readiness.domainsIncluded}/5 domains`}
          </span>
        </article>
        <article className="card metric">
          <span>Lessons completed</span>
          <strong>
            {completed}/{ALL_SKILLS.length}
          </strong>
          <span>{plural(mastered, "skill")} at proficient or mastered</span>
        </article>
        <article className="card metric">
          <span>Questions attempted</span>
          <strong>{attempted}</strong>
          <span>First-attempt accuracy {ratioPct(accuracy)}</span>
        </article>
        <article className="card metric">
          <span>Today</span>
          <strong>
            {minutes}/{state.preferences.dailyMinutes} min
          </strong>
          <span>{streak.count > 0 ? `${streak.count}-day streak` : "No active streak"} · a streak is only a reminder</span>
        </article>
      </section>
      <section className="grid two">
        <article className="card stack">
          <h2>Domain mastery</h2>
          {readiness.domains.map((domain) => {
            const meta = DOMAINS.find((item) => item.id === domain.domainId);
            return (
              <div key={domain.domainId}>
                <div className="cluster" style={{ justifyContent: "space-between" }}>
                  <Link to={`/domains/${domain.domainId}`}>
                    {meta?.number}. {meta?.name}
                  </Link>
                  <span className="muted">{Math.round((meta?.weight ?? 0) * 100)}% of the exam</span>
                </div>
                <Meter value={(domain.score ?? domain.coverage * 100)} label={`${meta?.name} progress`} />
                <small className="muted">
                  {domain.sufficient ? `Score ${pct(domain.score, 0)} from ${domain.sampleSize} first attempts` : `Coverage ${ratioPct(domain.coverage)} · not enough answers for a score`}
                </small>
              </div>
            );
          })}
          <details>
            <summary>How the estimate is calculated</summary>
            <p>{readiness.formula}</p>
          </details>
        </article>
        <article className="card stack">
          <h2>Continue</h2>
          <div className="cluster">
            {state.lastSkillId ? <Link className="btn primary" to={`/learn/${state.lastSkillId}`}>Resume lesson {state.lastSkillId}</Link> : <Link className="btn primary" to="/path">Open the study plan</Link>}
            {state.practice && !state.practice.submittedAt ? <Link className="btn" to="/practice/session">Resume quiz</Link> : null}
            {state.exam ? <Link className="btn" to="/exam/session">Resume mock exam</Link> : null}
            {state.lastScenarioId ? <Link className="btn" to={`/lab/${state.lastScenarioId}`}>Resume scenario</Link> : <Link className="btn" to="/lab">Open scenario lab</Link>}
          </div>
          <h3>Suggested next</h3>
          {weak.length === 0 ? (
            <p className="muted">Start with an unseen skill in a high-weight domain, or take the diagnostic on the learning path.</p>
          ) : (
            <ul className="list">
              {weak.map((skill) => (
                <li key={skill.id}>
                  <Link className="skill-row" to={`/learn/${skill.id}`}>
                    <span>
                      <strong>{skill.id}</strong>
                      <small> {skill.statement.slice(0, 110)}…</small>
                    </span>
                    <Pill tone={map.get(skill.id)?.status === "needs_revision" ? "warn" : "info"}>{MASTERY_LABEL[map.get(skill.id)?.status ?? "not_started"]}</Pill>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <h3>Recent answers</h3>
          {state.attempts.length === 0 ? <p className="muted">No answers yet. A lesson check or a short quiz will show up here.</p> : (
            <ul className="list">
              {state.attempts.slice(-5).reverse().map((attempt) => (
                <li key={attempt.id}>
                  <Link to={`/practice?question=${attempt.questionId}`}>{attempt.questionId}</Link>
                  {" · "}{attempt.correct ? "correct" : "incorrect"}
                  {" · "}{attempt.skillIds[0] ?? "unmapped"}
                </li>
              ))}
            </ul>
          )}
          <h3>Mock exam</h3>
          {state.exam ? (
            <p>An exam is open. <Link to="/exam/session">Resume it</Link> before you start another. This app scores all 75 questions. The official exam hides 10 unscored items.</p>
          ) : readiness.estimate !== null && readiness.confidenceLabel !== "low" ? (
            <p>You have enough first attempts for a practice readiness estimate. A 75-question, {EXAM_FACTS.durationMinutes}-minute mock is a useful timing rehearsal. <Link to="/exam">Start a mock</Link>. It is not a prediction of the scaled score.</p>
          ) : (
            <p>A mock is optional while the estimate is still thin. Use a short quiz until more domains have eight first attempts, then sit a full paper as a timing rehearsal. <Link to="/exam">Open the exam centre</Link>. All 75 questions are scored here. The official exam hides 10 unscored items.</p>
          )}
        </article>
      </section>
      <p className="callout">Readiness is an estimate from your practice, not a guarantee that you will pass, and not a conversion into the official 100–1,000 scaled score.</p>
      <article className="card stack">
        <h2>Visual studio</h2>
        <p>Five interactive architecture prototypes: a landing zone, Transit Gateway, disaster recovery, event-driven patterns, and a database decision tree.</p>
        <Link className="btn" to="/studio">Open the visual studio</Link>
      </article>
    </div>
  );
}
