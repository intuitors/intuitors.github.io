import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { ALL_SKILLS, DOMAINS, domainById, taskById } from "../content/blueprint";
import { loadLesson } from "../content/loadLessons";
import { questionsForSkillFrom } from "../content/loadQuestions";
import { useQuestionCatalogue } from "../lib/useQuestionCatalogue";
import { SERVICES } from "../content/handbook";
import { masteryMap, statusOf } from "../lib/catalog";
import { gradeSelection } from "../lib/scoring";
import { buildStudyPlan } from "../lib/studyPlan";
import { canSkipSkill, MASTERY_LABEL } from "../lib/mastery";
import { useLearner } from "../state/LearnerContext";
import { uid } from "../lib/learner";
import { visualsForSkill } from "../visual/catalog";
import { Crumbs, Empty, Flow, Meter, Pill } from "../ui/widgets";
import type { Lesson, MasteryStatus, Question } from "../types";

interface LessonIndexRow {
  skillId: string;
  minutes: number;
  services: string[];
}

function useLessonIndex(): Map<string, LessonIndexRow> | null {
  const [index, setIndex] = useState<Map<string, LessonIndexRow> | null>(null);
  useEffect(() => {
    let live = true;
    void import("../content/lessonIndex.json").then((module) => {
      if (!live) return;
      const rows = module.default as LessonIndexRow[];
      setIndex(new Map(rows.map((row) => [row.skillId, row])));
    });
    return () => {
      live = false;
    };
  }, []);
  return index;
}

function useLesson(skillId: string): Lesson | null | undefined {
  const [lesson, setLesson] = useState<Lesson | null | undefined>(undefined);
  useEffect(() => {
    let live = true;
    setLesson(undefined);
    void loadLesson(skillId).then((found) => {
      if (live) setLesson(found);
    });
    return () => {
      live = false;
    };
  }, [skillId]);
  return lesson;
}

const STATUSES: MasteryStatus[] = ["not_started", "learning", "practicing", "needs_revision", "proficient", "mastered"];

function tone(status: MasteryStatus): "good" | "warn" | "info" | undefined {
  if (status === "mastered" || status === "proficient") return "good";
  if (status === "needs_revision") return "warn";
  if (status === "learning" || status === "practicing") return "info";
  return undefined;
}

export function PathPage() {
  const { state, dispatch } = useLearner();
  const map = masteryMap(state);
  const weeks = state.preferences.studyPlanWeeks === "custom" ? state.preferences.customWeeks : state.preferences.studyPlanWeeks;
  const plan = buildStudyPlan(ALL_SKILLS, (id) => statusOf(map, id), weeks, state.diagnostic?.weakDomainIds ?? []);
  const today = plan.find((day) => day.items.length > 0);

  return (
    <div className="stack">
      <header>
        <h1>Learning path</h1>
        <p className="lede">
          The plan orders official skills after their prerequisites, puts weaker and unseen skills first, and spreads them across {weeks} weeks of five study days. Proficient and mastered skills drop off the active plan.
        </p>
      </header>
      <div className="cluster">
        {([2, 4, 6, 8, 12] as const).map((value) => (
          <button key={value} className={state.preferences.studyPlanWeeks === value ? "btn primary" : "btn"} type="button" onClick={() => dispatch({ type: "preferences", patch: { studyPlanWeeks: value } })}>
            {value} weeks
          </button>
        ))}
        <label>
          Custom weeks
          <input
            type="number"
            min={1}
            max={24}
            value={state.preferences.customWeeks}
            onChange={(event) => dispatch({ type: "preferences", patch: { studyPlanWeeks: "custom", customWeeks: Number(event.target.value) } })}
          />
        </label>
      </div>
      <section className="card stack">
        <h2>Diagnostic</h2>
        <p>Ten questions, two from each domain. The result reorders the plan so weaker domains come first. It does not lock any content.</p>
        {state.diagnostic ? <p>Last diagnostic: {state.diagnostic.correct}/{state.diagnostic.total}. Weak domains: {state.diagnostic.weakDomainIds.join(", ") || "none below the line"}.</p> : null}
        <Link className="btn primary" to="/practice?preset=diagnostic">Start diagnostic</Link>
      </section>
      {today ? (
        <section className="card">
          <h2>Next open day · {today.label}</h2>
          <ul className="list">
            {today.items.map((item) => (
              <li key={item.skillId}>
                <Link to={`/learn/${item.skillId}`}>{item.skillId}</Link> · {item.minutes} min · {MASTERY_LABEL[statusOf(map, item.skillId)]}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <Empty title="The active plan is empty">Every skill is proficient or mastered, or the lesson bank has not loaded.</Empty>
      )}
      <div className="grid two">
        {plan.filter((day) => day.items.length > 0).slice(0, 20).map((day) => (
          <article key={day.label} className="card">
            <h3>{day.label}</h3>
            <p className="muted">{day.minutes} minutes</p>
            <ul>
              {day.items.map((item) => (
                <li key={item.skillId}><Link to={`/learn/${item.skillId}`}>{item.skillId}</Link></li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}

export function ExplorerPage() {
  const { state } = useLearner();
  const map = masteryMap(state);
  const [params, setParams] = useSearchParams();
  const status = params.get("status") ?? "";
  const domain = params.get("domain") ?? "";
  const q = params.get("q") ?? "";
  const service = params.get("service") ?? "";
  const difficulty = params.get("difficulty") ?? "";
  const catalogue = useQuestionCatalogue(Boolean(difficulty));
  const lessonIndex = useLessonIndex();
  const time = params.get("time") ?? "";
  const setFilter = (patch: Record<string, string>) => {
    const merged = { status, domain, q, service, difficulty, time, ...patch };
    const next = new URLSearchParams();
    for (const [key, value] of Object.entries(merged)) if (value) next.set(key, value);
    setParams(next);
  };
  const skills = !lessonIndex ? [] : ALL_SKILLS.filter((skill) => {
    if (domain && skill.domainId !== domain) return false;
    if (status && statusOf(map, skill.id) !== status) return false;
    const lesson = lessonIndex.get(skill.id);
    const checks = catalogue ? questionsForSkillFrom(catalogue.questions, skill.id) : [];
    if (service) {
      const entry = SERVICES.find((item) => item.name === service);
      const tokens = [service, ...(entry?.aliases ?? [])].map((token) => token.toLowerCase()).filter((token) => token.length > 2);
      const names = (lesson?.services ?? []).map((name) => name.toLowerCase());
      const hit = names.some((name) => tokens.some((token) => name.includes(token) || token.includes(name)));
      if (!hit) return false;
    }
    if (difficulty && catalogue && !checks.some((item) => item.difficulty === difficulty)) return false;
    const minutes = lesson?.minutes ?? skill.minutes;
    if (time === "short" && minutes > 15) return false;
    if (time === "medium" && (minutes < 16 || minutes > 30)) return false;
    if (time === "long" && minutes < 31) return false;
    if (q && !`${skill.id} ${skill.statement} ${(lesson?.services ?? []).join(" ")}`.toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="stack">
      <header>
        <h1>Domain explorer</h1>
        <p className="lede">Every official SAP-C03 task and skill. Open a skill to study it.</p>
      </header>
      <div className="grid three">
        {DOMAINS.map((item) => {
          const count = item.tasks.reduce((sum, task) => sum + task.skills.length, 0);
          const done = item.tasks.flatMap((task) => task.skills).filter((skill) => ["proficient", "mastered"].includes(statusOf(map, skill.id))).length;
          return (
            <Link key={item.id} className="card" to={`/domains/${item.id}`}>
              <h2>Domain {item.number}</h2>
              <p>{item.name}</p>
              <p className="muted">{Math.round(item.weight * 100)}% · {count} skills · {done} proficient</p>
              <Meter value={count ? (done / count) * 100 : 0} label={`${item.name} proficient share`} />
            </Link>
          );
        })}
      </div>
      <form className="filters" onSubmit={(event) => event.preventDefault()}>
        <label>Status
          <select value={status} onChange={(event) => setFilter({ status: event.target.value })}>
            <option value="">Any</option>
            {STATUSES.map((item) => <option key={item} value={item}>{MASTERY_LABEL[item]}</option>)}
          </select>
        </label>
        <label>Domain
          <select value={domain} onChange={(event) => setFilter({ domain: event.target.value })}>
            <option value="">Any</option>
            {DOMAINS.map((item) => <option key={item.id} value={item.id}>{item.number}. {item.name}</option>)}
          </select>
        </label>
        <label>Service
          <select value={service} onChange={(event) => setFilter({ service: event.target.value })}>
            <option value="">Any</option>
            {SERVICES.filter((item) => item.scope === "in-scope" || item.scope === "named-in-task").map((item) => (
              <option key={item.id} value={item.name}>{item.name}</option>
            ))}
          </select>
        </label>
        <label>Difficulty
          <select value={difficulty} onChange={(event) => setFilter({ difficulty: event.target.value })}>
            <option value="">Any</option>
            {["foundational", "intermediate", "advanced", "expert"].map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>
        <label>Time
          <select value={time} onChange={(event) => setFilter({ time: event.target.value })}>
            <option value="">Any</option>
            <option value="short">Up to 15 minutes</option>
            <option value="medium">16 to 30 minutes</option>
            <option value="long">Over 30 minutes</option>
          </select>
        </label>
        <label>Text
          <input value={q} onChange={(event) => setFilter({ q: event.target.value })} placeholder="Skill id or wording" />
        </label>
      </form>
      <p className="muted">{lessonIndex ? `${skills.length} skills` : "Loading lesson details…"}</p>
      <ul className="list">
        {skills.map((skill) => (
          <li key={skill.id}>
            <Link className="skill-row" to={`/learn/${skill.id}`}>
              <span><strong>{skill.id}</strong> {skill.statement}</span>
              <Pill tone={tone(statusOf(map, skill.id))}>{MASTERY_LABEL[statusOf(map, skill.id)]}</Pill>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function DomainPage() {
  const { domainId = "" } = useParams();
  const domain = domainById(domainId);
  const { state } = useLearner();
  const map = masteryMap(state);
  if (!domain) return <Empty title="Unknown domain">That domain is not in the SAP-C03 blueprint used by this app.</Empty>;
  return (
    <div className="stack">
      <Crumbs items={[{ href: "/domains", label: "Domains" }, { label: `Domain ${domain.number}` }]} />
      <header>
        <h1>{domain.name}</h1>
        <p className="lede">{Math.round(domain.weight * 100)}% of scored content. {domain.summary}</p>
        <p><a href={domain.officialUrl}>Official domain page</a></p>
      </header>
      {domain.tasks.map((task) => (
        <section key={task.id} className="card stack">
          <h2>Task {task.id}: {task.name}</h2>
          <ul className="list">
            {task.skills.map((skill) => (
              <li key={skill.id}>
                <Link className="skill-row" to={`/learn/${skill.id}`}>
                  <span><strong>{skill.id}</strong> {skill.statement}</span>
                  <Pill tone={tone(statusOf(map, skill.id))}>{MASTERY_LABEL[statusOf(map, skill.id)]}</Pill>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export function LessonPage() {
  const { skillId = "" } = useParams();
  const skill = ALL_SKILLS.find((item) => item.id === skillId);
  const lesson = useLesson(skillId);
  const catalogue = useQuestionCatalogue();
  const { state, dispatch } = useLearner();
  const map = masteryMap(state);
  if (!skill || lesson === null) {
    return <Empty title="Lesson not available">This skill is in the blueprint, but its lesson file is not loaded yet.</Empty>;
  }
  if (!lesson) return <p role="status">Loading this lesson…</p>;
  const domain = domainById(skill.domainId);
  const task = taskById(skill.taskId);
  const checks = catalogue ? questionsForSkillFrom(catalogue.questions, skill.id) : [];
  const progress = state.lessonProgress[skill.id];
  const bookmarked = state.bookmarks.some((item) => item.id === `skill:${skill.id}`);
  const scenarioCorrect = state.attempts.some((attempt) => attempt.questionId === `q-apply-${skill.id}` && attempt.correct);
  const mastery = map.get(skill.id);
  const skip = canSkipSkill(scenarioCorrect, mastery?.status ?? "not_started");
  const prerequisites = skill.prerequisites.map((id) => ALL_SKILLS.find((item) => item.id === id)).filter((item) => item !== undefined);

  return (
    <article className="stack">
      <Crumbs items={[{ href: "/domains", label: "Domains" }, { href: `/domains/${skill.domainId}`, label: domain?.name ?? skill.domainId }, { label: skill.id }]} />
      <header>
        <p className="muted">Task {task?.id}: {task?.name}</p>
        <h1>{skill.id}</h1>
        <p>{skill.statement}</p>
        <div className="cluster">
          <Pill tone={tone(mastery?.status ?? "not_started")}>{MASTERY_LABEL[mastery?.status ?? "not_started"]}</Pill>
          <Pill>{lesson.minutes} min</Pill>
          <Pill tone={lesson.contentStatus === "needs-review" ? "warn" : "good"}>{lesson.contentStatus === "needs-review" ? "Verify current docs" : "Reviewed"} {lesson.lastReviewed}</Pill>
          <button className="btn" type="button" onClick={() => dispatch({ type: "open-lesson", skillId: skill.id, at: new Date().toISOString() })}>Mark opened</button>
          <button className="btn primary" type="button" onClick={() => dispatch({ type: "complete-lesson", skillId: skill.id, at: new Date().toISOString() })}>
            {progress?.completedAt ? "Completed" : "Mark complete"}
          </button>
          <button className="btn" type="button" disabled={!skip.ok} onClick={() => dispatch({ type: "skip-lesson", skillId: skill.id, at: new Date().toISOString() })}>
            Skip after check
          </button>
          <button className="btn" type="button" onClick={() => dispatch({ type: "toggle-bookmark", at: new Date().toISOString(), bookmark: { id: "", targetType: "skill", targetId: skill.id } })}>
            {bookmarked ? "Bookmarked" : "Bookmark"}
          </button>
        </div>
        <p className="muted">{skip.reason} {mastery?.reason}</p>
      </header>
      {prerequisites.length > 0 ? (
        <p className="callout">Learn this first: {prerequisites.map((item) => <Link key={item.id} to={`/learn/${item.id}`}> {item.id}</Link>)}</p>
      ) : null}
      {visualsForSkill(skill.id).length > 0 ? (
        <p className="callout">
          Explore the architecture: {visualsForSkill(skill.id).map((visual) => (
            <Link key={visual.id} to={visual.href}> {visual.title}</Link>
          ))}
        </p>
      ) : null}
      <section className="card">
        <h2>What you need to know</h2>
        <p>{lesson.needToKnow}</p>
      </section>
      <section className="card">
        <h2>Why it matters</h2>
        <p>{lesson.whyItMatters}</p>
      </section>
      <section className="card">
        <h2>How it works</h2>
        <ul>{lesson.howItWorks.map((item) => <li key={item}>{item}</li>)}</ul>
        <details>
          <summary>Deeper detail</summary>
          <p>{lesson.deeper}</p>
        </details>
      </section>
      <section className="grid two">
        <article className="card">
          <h2>When to choose it</h2>
          <ul>{lesson.whenToChoose.map((item) => <li key={item}>{item}</li>)}</ul>
        </article>
        <article className="card">
          <h2>When not to choose it</h2>
          <ul>{lesson.whenNotToChoose.map((item) => <li key={item}>{item}</li>)}</ul>
        </article>
      </section>
      <section className="card">
        <h2>Alternatives</h2>
        <ul>{lesson.alternatives.map((item) => <li key={item.name}><strong>{item.name}.</strong> {item.note}</li>)}</ul>
      </section>
      <section className="card">
        <h2>Trade-offs</h2>
        <table>
          <tbody>
            {lesson.tradeoffs.map((item) => (
              <tr key={item.dimension}><th>{item.dimension}</th><td>{item.note}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="card">
        <h2>Reference flow</h2>
        <Flow steps={lesson.referenceFlow} summary="Each step includes the action and what it is for." />
      </section>
      <section className="card">
        <h2>Scenario</h2>
        <p>{lesson.scenario.context}</p>
        <p><strong>Recommendation.</strong> {lesson.scenario.recommendation}</p>
      </section>
      <section className="card">
        <h2>Exam traps</h2>
        <ul>{lesson.traps.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <section className="card stack">
        <h2>Knowledge check</h2>
        {catalogue ? (
          <>
            <p className="muted">{checks.length} mapped item{checks.length === 1 ? "" : "s"}. The target is at least three, including one scenario.</p>
            {checks.length < 3 ? <p className="callout">This skill has fewer than three assessment items. Treat that as a content gap, not as mastery.</p> : null}
            <KnowledgeCheck questions={checks.slice(0, 3)} />
          </>
        ) : <p role="status">Loading assessment items…</p>}
      </section>
      <section className="card">
        <h2>Key takeaways</h2>
        <ul>{lesson.takeaways.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
      <section className="card">
        <h2>Sources</h2>
        <ul>
          {lesson.sources.map((source) => (
            <li key={source.url}><a href={source.url}>{source.title}</a> · checked {source.verified ?? lesson.lastReviewed}</li>
          ))}
        </ul>
        <p className="muted">Official blueprint text is the skill statement above. The explanation is supplemental teaching.</p>
      </section>
      <NoteBox targetType="skill" targetId={skill.id} title={`Note on ${skill.id}`} />
    </article>
  );
}

export function NoteBox({ targetType, targetId, title }: { targetType: "skill" | "question" | "service" | "scenario" | "glossary" | "free"; targetId: string; title: string }) {
  const { state, dispatch } = useLearner();
  const existing = state.notes.find((note) => note.targetType === targetType && note.targetId === targetId);
  const [body, setBody] = useState(existing?.body ?? "");
  return (
    <form
      className="card stack"
      onSubmit={(event) => {
        event.preventDefault();
        dispatch({
          type: "save-note",
          note: {
            id: existing?.id ?? uid("note"),
            targetType,
            targetId,
            title,
            body,
            updatedAt: new Date().toISOString(),
          },
        });
      }}
    >
      <h2>Notes</h2>
      <label className="sr" htmlFor={`note-${targetId}`}>Note</label>
      <textarea id={`note-${targetId}`} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Write a reminder in your own words." />
      <div className="cluster">
        <button className="btn primary" type="submit">Save note</button>
        {existing ? <button className="btn" type="button" onClick={() => dispatch({ type: "delete-note", id: existing.id })}>Delete</button> : null}
      </div>
    </form>
  );
}

function KnowledgeCheck({ questions }: { questions: Question[] }) {
  const { state, dispatch } = useLearner();
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [confidence, setConfidence] = useState<number | undefined>();
  const [revealed, setRevealed] = useState(false);
  const question = questions[index];
  if (!question) return <p>No questions are mapped yet.</p>;
  const grade = gradeSelection(question, selected);
  const toggle = (id: string) => {
    if (revealed) return;
    setSelected((current) => {
      if (question.type === "single") return [id];
      if (current.includes(id)) return current.filter((item) => item !== id);
      if (current.length >= question.selectCount) return current;
      return [...current, id];
    });
  };
  return (
    <div className="stack">
      <p><strong>Question {index + 1} of {questions.length}.</strong> {question.type === "multi" ? `Select ${question.selectCount}.` : "Select one."}</p>
      {question.caseStudyBrief ? <p className="callout">{question.caseStudyTitle}: {question.caseStudyBrief}</p> : null}
      <p>{question.stem}</p>
      <div className="stack">
        {question.options.map((option) => {
          const isSelected = selected.includes(option.id);
          const className = revealed ? `option ${option.correct ? "correct" : isSelected ? "incorrect" : ""}` : `option ${isSelected ? "selected" : ""}`;
          return (
            <button key={option.id} type="button" className={className} aria-pressed={isSelected} onClick={() => toggle(option.id)}>
              {option.text}
              {revealed ? <div className="muted">{option.why}</div> : null}
            </button>
          );
        })}
      </div>
      {state.preferences.showConfidencePrompt && !revealed ? (
        <label>Confidence before you check
          <select value={confidence ?? ""} onChange={(event) => setConfidence(event.target.value ? Number(event.target.value) : undefined)}>
            <option value="">Skip rating</option>
            {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}</option>)}
          </select>
        </label>
      ) : null}
      <div className="cluster">
        {!revealed ? (
          <button
            className="btn primary"
            type="button"
            disabled={selected.length !== (question.type === "single" ? 1 : question.selectCount)}
            onClick={() => {
              dispatch({
                type: "record-attempt",
                question,
                selected,
                confidence,
                at: new Date().toISOString(),
                mode: "lesson",
              });
              setRevealed(true);
            }}
          >
            Check answer
          </button>
        ) : (
          <button className="btn" type="button" onClick={() => { setRevealed(false); setSelected([]); }}>Try again</button>
        )}
        <button className="btn" type="button" disabled={index === 0} onClick={() => { setIndex((value) => value - 1); setSelected([]); setRevealed(false); }}>Previous</button>
        <button className="btn" type="button" disabled={index >= questions.length - 1} onClick={() => { setIndex((value) => value + 1); setSelected([]); setRevealed(false); }}>Next</button>
      </div>
      {revealed ? (
        <div className="callout">
          <strong>{grade.correct ? "Correct" : "Not the best design"}.</strong>
          <p>{question.rationale}</p>
          <p>Clues: {question.decisiveClues.join("; ")}</p>
        </div>
      ) : null}
    </div>
  );
}

