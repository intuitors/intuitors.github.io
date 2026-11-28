import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ALL_SKILLS, DOMAINS } from "../content/blueprint";
import { accuracyByDay, confidenceCalibration, distractorPatterns, responseTimeSummary, splitAttempts } from "../lib/analytics";
import { activityDates, masteryMap, minutesOnDate } from "../lib/catalog";
import { localDate, studyStreak } from "../lib/dates";
import { pct, ratioPct } from "../lib/format";
import { attemptsCsv, parseImport, uid } from "../lib/learner";
import { MASTERY_LABEL } from "../lib/mastery";
import { READINESS_FORMULA, readinessReport } from "../lib/readiness";
import { useLearner } from "../state/LearnerContext";
import type { ArchitectureScenario, DomainId, LearnerState, MasteryStatus, Note, Preferences, Question } from "../types";
import { MASTERY_RULES } from "../types";
import { bookmarkHref } from "../ui/actions";
import { Empty, Meter, Modal, Pill } from "../ui/widgets";

interface StudyCatalogue {
  questions: Map<string, Question>;
  scenarios: ArchitectureScenario[];
}

function useStudyCatalogue(): StudyCatalogue | null {
  const [catalogue, setCatalogue] = useState<StudyCatalogue | null>(null);
  useEffect(() => {
    let live = true;
    void Promise.all([import("../content/loadQuestions"), import("../content/scenarios")]).then(async ([questions, scenarios]) => {
      const catalogue = await questions.loadQuestionCatalogue();
      if (live) setCatalogue({ questions: catalogue.byId, scenarios: scenarios.SCENARIOS });
    });
    return () => {
      live = false;
    };
  }, []);
  return catalogue;
}

export function ProgressPage() {
  const { state } = useLearner();
  const catalogue = useStudyCatalogue();
  const map = masteryMap(state);
  const readiness = readinessReport(ALL_SKILLS, state.attempts, new Date());
  const today = localDate(new Date());
  const streak = studyStreak(activityDates(state), today);
  const [domainId, setDomainId] = useState<DomainId | "">("");
  const [status, setStatus] = useState<MasteryStatus | "">("");
  const skills = ALL_SKILLS.filter((skill) => {
    if (domainId && skill.domainId !== domainId) return false;
    if (status && map.get(skill.id)?.status !== status) return false;
    return true;
  });

  return (
    <div className="stack">
      <header>
        <h1>Progress</h1>
        <p className="lede">Mastery uses first attempts, distinct questions, and time across local dates. Readiness is separate from mock-exam percentages.</p>
      </header>
      <section className="grid three">
        <article className="card metric">
          <span>Practice readiness</span>
          <strong>{readiness.estimate === null ? "—" : pct(readiness.estimate, 0)}</strong>
          <span>{readiness.confidenceLabel} confidence</span>
        </article>
        <article className="card metric">
          <span>Today</span>
          <strong>{minutesOnDate(state, today)} min</strong>
          <span>{streak.count > 0 ? `${streak.count}-day streak` : "No active streak"}</span>
        </article>
        <article className="card metric">
          <span>Mock exams</span>
          <strong>{state.exams.length}</strong>
          <span>{state.scenarios.length} scenario attempts</span>
        </article>
      </section>
      <section className="card stack">
        <h2>Domains</h2>
        {readiness.domains.map((domain) => {
          const meta = DOMAINS.find((item) => item.id === domain.domainId);
          return (
            <div key={domain.domainId}>
              <div className="cluster" style={{ justifyContent: "space-between" }}>
                <Link to={`/domains/${domain.domainId}`}>{meta?.name}</Link>
                <span>{domain.sufficient ? pct(domain.score, 0) : ratioPct(domain.coverage)}</span>
              </div>
              <Meter value={domain.score ?? domain.coverage * 100} label={`${meta?.name ?? domain.domainId} progress`} />
            </div>
          );
        })}
        <details>
          <summary>How readiness is calculated</summary>
          <p>{READINESS_FORMULA}</p>
        </details>
      </section>
      <div className="filters">
        <label>
          Domain
          <select value={domainId} onChange={(event) => setDomainId(event.target.value as DomainId | "")}>
            <option value="">All</option>
            {DOMAINS.map((domain) => <option key={domain.id} value={domain.id}>{domain.number}</option>)}
          </select>
        </label>
        <label>
          Status
          <select value={status} onChange={(event) => setStatus(event.target.value as MasteryStatus | "")}>
            <option value="">All</option>
            {(Object.keys(MASTERY_LABEL) as MasteryStatus[]).map((item) => <option key={item} value={item}>{MASTERY_LABEL[item]}</option>)}
          </select>
        </label>
      </div>
      <ul className="list">
        {skills.map((skill) => {
          const result = map.get(skill.id);
          return (
            <li key={skill.id}>
              <Link className="skill-row" to={`/learn/${skill.id}`}>
                <span>
                  <strong>{skill.id}</strong> {skill.statement}
                  <small> {result?.reason}</small>
                </span>
                <Pill tone={result?.status === "needs_revision" ? "warn" : result?.status === "mastered" || result?.status === "proficient" ? "good" : "info"}>
                  {MASTERY_LABEL[result?.status ?? "not_started"]}
                </Pill>
              </Link>
            </li>
          );
        })}
      </ul>
      <EvidencePanel state={state} catalogue={catalogue} />
      <section className="card">
        <h2>Revision queue</h2>
        {state.revisionQueue.length === 0 ? <p>Nothing is queued. Add a question from practice, or save a personal card after a miss.</p> : (
          <ul className="list">
            {state.revisionQueue.map((id) => (
              <li key={id}><Link to={`/practice?question=${id}`}>{id}</Link> · {catalogue?.questions.get(id)?.primarySkillId ?? "unmapped"}</li>
            ))}
          </ul>
        )}
      </section>
      <section className="card">
        <h2>Mock history</h2>
        {state.exams.length === 0 ? <p>No submitted mocks yet.</p> : (
          <ul className="list">
            {state.exams.map((exam) => (
              <li key={exam.id}><Link to={`/exam/results/${exam.id}`}>{new Date(exam.submittedAt).toLocaleString()} · {exam.correct}/{exam.total}</Link></li>
            ))}
          </ul>
        )}
      </section>
      <section className="card">
        <h2>Scenario attempts</h2>
        {state.scenarios.length === 0 ? <p>No scored scenarios yet.</p> : (
          <ul className="list">
            {state.scenarios.map((attempt) => {
              const scenario = catalogue?.scenarios.find((item) => item.id === attempt.scenarioId);
              return <li key={attempt.id}><Link to={`/lab/${attempt.scenarioId}`}>{scenario?.title ?? attempt.scenarioId}</Link> · {attempt.points}/{attempt.maxPoints}</li>;
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function EvidencePanel({ state, catalogue }: { state: LearnerState; catalogue: StudyCatalogue | null }) {
  const split = splitAttempts(state.attempts);
  const days = accuracyByDay(state.attempts).slice(-14);
  const timing = responseTimeSummary(state.attempts);
  const calibration = confidenceCalibration(state.attempts);
  const distractors = distractorPatterns(state.attempts, (questionId, optionId) => {
    const option = catalogue?.questions.get(questionId)?.options.find((item) => item.id === optionId && !item.correct);
    return option?.text ?? null;
  });
  return (
    <section className="card stack">
      <h2>How the answers break down</h2>
      <p>First attempts: {split.firstCorrect}/{split.firstTotal} ({ratioPct(split.firstRate)}). Repeats: {split.repeatCorrect}/{split.repeatTotal} ({ratioPct(split.repeatRate)}).</p>
      <p>
        {timing.averageSeconds === null
          ? "No timed response has been stored yet."
          : `Average ${Math.round(timing.averageSeconds)} seconds across ${timing.samples} answers with a recorded time. Total answering time ${Math.round(timing.totalSeconds / 60)} minutes.`}
      </p>
      <h3>Accuracy by day</h3>
      {days.length === 0 ? <p>No attempts yet.</p> : (
        <ul>
          {days.map((day) => (
            <li key={day.day}>{day.day}: first {day.firstCorrect}/{day.firstTotal}, repeat {day.repeatCorrect}/{day.repeatTotal}</li>
          ))}
        </ul>
      )}
      <h3>Confidence against correctness</h3>
      {calibration.every((bucket) => bucket.total === 0) ? <p>Rate a practice answer to see whether a high rating matches a correct answer.</p> : (
        <ul>
          {calibration.filter((bucket) => bucket.total > 0).map((bucket) => (
            <li key={bucket.level}>Rated {bucket.level}: {bucket.correct}/{bucket.total} correct</li>
          ))}
        </ul>
      )}
      <h3>Repeated wrong choices</h3>
      {distractors.length === 0 ? <p>No incorrect option has been chosen more than once.</p> : (
        <ul>{distractors.map((item) => <li key={item.text}>{item.count} times · {item.text}</li>)}</ul>
      )}
    </section>
  );
}

function noteHref(note: Note): string | null {
  if (note.targetType === "skill") return `/learn/${note.targetId}`;
  if (note.targetType === "question") return `/practice?question=${encodeURIComponent(note.targetId)}`;
  if (note.targetType === "service") return `/handbook/services/${note.targetId}`;
  if (note.targetType === "scenario") return `/lab/${note.targetId}`;
  if (note.targetType === "glossary") return `/glossary/${note.targetId}`;
  return null;
}

export function NotesPage() {
  const { state, dispatch } = useLearner();
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  return (
    <div className="stack">
      <h1>Notes</h1>
      <p className="lede">Notes stay in this browser. A note attached to a lesson, question, service, scenario, or glossary term also appears on that page.</p>
      <form
        className="card stack"
        onSubmit={(event) => {
          event.preventDefault();
          if (!body.trim()) return;
          dispatch({
            type: "save-note",
            note: { id: uid("note"), targetType: "free", targetId: uid("free"), title: title.trim() || "Untitled note", body, updatedAt: new Date().toISOString() },
          });
          setTitle("");
          setBody("");
        }}
      >
        <h2>New note</h2>
        <label>Title <input value={title} onChange={(event) => setTitle(event.target.value)} /></label>
        <label>Note <textarea value={body} onChange={(event) => setBody(event.target.value)} required /></label>
        <button className="btn primary" type="submit">Save note</button>
      </form>
      {state.notes.length === 0 ? <Empty title="No notes yet">Save one here, or from a lesson.</Empty> : (
        <ul className="list">
          {state.notes.map((note) => {
            const href = noteHref(note);
            return (
              <li key={note.id} className="card stack">
                <strong>{note.title}</strong>
                <p>{note.body}</p>
                <div className="cluster">
                  {href ? <Link to={href}>Open source</Link> : <span className="muted">Unattached note</span>}
                  <button className="btn" type="button" onClick={() => dispatch({ type: "delete-note", id: note.id })}>Delete</button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export function BookmarksPage() {
  const { state, dispatch } = useLearner();
  const catalogue = useStudyCatalogue();
  return (
    <div className="stack">
      <h1>Bookmarks</h1>
      {state.bookmarks.length === 0 ? <Empty title="No bookmarks">Bookmark a lesson, service, question, or scenario while you study.</Empty> : (
        <ul className="list">
          {state.bookmarks.map((bookmark) => (
            <li key={bookmark.id} className="skill-row">
              <Link to={bookmarkHref(bookmark)}>
                <strong>{bookmark.targetType}</strong> {labelFor(bookmark.targetType, bookmark.targetId, catalogue)}
              </Link>
              <button className="btn" type="button" onClick={() => dispatch({ type: "toggle-bookmark", at: new Date().toISOString(), bookmark })}>Remove</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function labelFor(type: string, id: string, catalogue: StudyCatalogue | null): string {
  if (type === "skill") return ALL_SKILLS.find((skill) => skill.id === id)?.statement.slice(0, 80) ?? id;
  if (type === "question") return catalogue?.questions.get(id)?.stem.slice(0, 80) ?? id;
  if (type === "scenario") return catalogue?.scenarios.find((item) => item.id === id)?.title ?? id;
  return id;
}

function download(filename: string, contents: string, type: string) {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function SettingsPage() {
  const { state, dispatch } = useLearner();
  const preferences = state.preferences;
  const [phrase, setPhrase] = useState("");
  const [importError, setImportError] = useState("");
  const [pending, setPending] = useState<LearnerState | null>(null);
  const patch = (next: Partial<Preferences>) => dispatch({ type: "preferences", patch: next });

  return (
    <div className="stack">
      <h1>Settings</h1>
      <p className="callout">An AI tutor is not connected. This build does not call a model and will not invent tutor replies.</p>
      <section className="card stack">
        <h2>Display</h2>
        <label>Theme
          <select value={preferences.theme} onChange={(event) => patch({ theme: event.target.value as Preferences["theme"] })}>
            <option value="system">Match system</option>
            <option value="light">Light</option>
            <option value="dark">Dark</option>
          </select>
        </label>
        <label>Text size
          <select value={preferences.fontScale} onChange={(event) => patch({ fontScale: event.target.value as Preferences["fontScale"] })}>
            <option value="sm">Small</option>
            <option value="md">Medium</option>
            <option value="lg">Large</option>
          </select>
        </label>
        <label><input type="checkbox" checked={preferences.reducedMotion} onChange={(event) => patch({ reducedMotion: event.target.checked })} /> Reduce motion</label>
      </section>
      <section className="card stack">
        <h2>Study plan</h2>
        <label>Weeks
          <select value={String(preferences.studyPlanWeeks)} onChange={(event) => {
            const value = event.target.value;
            patch({ studyPlanWeeks: value === "custom" ? "custom" : Number(value) as 2 | 4 | 6 | 8 | 12 });
          }}>
            {[2, 4, 6, 8, 12].map((weeks) => <option key={weeks} value={weeks}>{weeks} weeks</option>)}
            <option value="custom">Custom</option>
          </select>
        </label>
        {preferences.studyPlanWeeks === "custom" ? (
          <label>Custom weeks
            <input type="number" min={1} max={24} value={preferences.customWeeks} onChange={(event) => patch({ customWeeks: Number(event.target.value) })} />
          </label>
        ) : null}
        <label>Daily minute target
          <input type="number" min={10} max={240} value={preferences.dailyMinutes} onChange={(event) => patch({ dailyMinutes: Number(event.target.value) })} />
        </label>
      </section>
      <section className="card stack">
        <h2>Exam session</h2>
        <label>Warning with this many minutes left
          <input type="number" min={1} max={60} value={preferences.timerWarningMinutes} onChange={(event) => patch({ timerWarningMinutes: Number(event.target.value) })} />
        </label>
        <label><input type="checkbox" checked={preferences.examShortcuts} onChange={(event) => patch({ examShortcuts: event.target.checked })} /> Keyboard shortcuts (Alt+arrows, Alt+F, Alt+S)</label>
        <label><input type="checkbox" checked={preferences.showConfidencePrompt} onChange={(event) => patch({ showConfidencePrompt: event.target.checked })} /> Ask for a confidence rating in practice</label>
        <label><input type="checkbox" checked={preferences.sound} onChange={(event) => patch({ sound: event.target.checked })} /> Play a short tone at the exam warning</label>
        <label><input type="checkbox" checked={preferences.haptics} onChange={(event) => patch({ haptics: event.target.checked })} /> Vibrate at the exam warning, when the device allows it</label>
        <p className="muted">Sound and vibration stay off until you enable them. They fire once when the mock enters the warning window.</p>
      </section>
      <section className="card stack">
        <h2>Mastery rules</h2>
        <p>{MASTERY_RULES.description}</p>
      </section>
      <section className="card stack">
        <h2>Your data</h2>
        <p>Progress is stored in this browser under the key <code>sap-c03-learner-v1</code>. There is no account and no cross-device sync.</p>
        <div className="cluster">
          <button className="btn" type="button" onClick={() => download("sap-c03-learner.json", JSON.stringify(state, null, 2), "application/json")}>Export JSON</button>
          <button className="btn" type="button" onClick={() => download("sap-c03-attempts.csv", attemptsCsv(state), "text/csv")}>Export attempts CSV</button>
        </div>
        <label>Import a version 1 export
          <input
            type="file"
            accept="application/json,.json"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (!file) return;
              const parsed = parseImport(await file.text());
              if (!parsed.ok) {
                setImportError(parsed.error);
                setPending(null);
                return;
              }
              setImportError("");
              setPending(parsed.state);
            }}
          />
        </label>
        {importError ? <p className="callout" role="alert">{importError}</p> : null}
        <label>Erase local progress
          <input value={phrase} onChange={(event) => setPhrase(event.target.value)} placeholder="Type RESET" />
        </label>
        <button className="btn danger" type="button" disabled={phrase !== "RESET"} onClick={() => { dispatch({ type: "reset" }); setPhrase(""); }}>Erase progress</button>
      </section>
      <section className="card">
        <h2>Question reports saved on this device</h2>
        {state.reports.length === 0 ? <p>No reports.</p> : (
          <ul>
            {state.reports.map((report) => (
              <li key={report.id}><strong>{report.category}</strong> · {report.questionId} · {report.detail}</li>
            ))}
          </ul>
        )}
      </section>
      {pending ? (
        <Modal title="Replace local progress?" onClose={() => setPending(null)}>
          <p>This replaces lessons, attempts, notes, bookmarks, and settings on this browser with the imported file.</p>
          <div className="cluster">
            <button className="btn primary" type="button" onClick={() => { dispatch({ type: "import", state: pending }); setPending(null); }}>Replace progress</button>
            <button className="btn" type="button" onClick={() => setPending(null)}>Cancel</button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}
