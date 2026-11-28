import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ALL_SKILLS, DOMAINS, EXAM_FACTS, MOCK_DOMAIN_COUNTS, taskById } from "../content/blueprint";
import { examCalibration, questionTimings, skillTally } from "../lib/analytics";
import { useQuestionCatalogue } from "../lib/useQuestionCatalogue";
import { masteryMap, statusOf, weakSkillIds } from "../lib/catalog";
import { buildMixedQuiz, buildMockExam, selectAdaptive, selectByFilter } from "../lib/exam";
import { clock, pct, plural } from "../lib/format";
import { uid } from "../lib/learner";
import { hashSeed, mulberry32, shuffle } from "../lib/random";
import { gradeSelection } from "../lib/scoring";
import { scoreScenario } from "../lib/scenarioScore";
import { isDue } from "../lib/srs";
import { useLearner } from "../state/LearnerContext";
import type { ArchitectureScenario, DomainId, Flashcard, PracticeSession, Question, ScenarioDecision } from "../types";

let flashcardPromise: Promise<Flashcard[]> | null = null;
function loadFlashcardBank(): Promise<Flashcard[]> {
  flashcardPromise ??= import("../content/cards").then((module) => module.FLASHCARDS);
  return flashcardPromise;
}

function useFlashcardBank(): Flashcard[] | null {
  const [cards, setCards] = useState<Flashcard[] | null>(null);
  useEffect(() => {
    let live = true;
    void loadFlashcardBank().then((loaded) => {
      if (live) setCards(loaded);
    });
    return () => {
      live = false;
    };
  }, []);
  return cards;
}

let scenarioPromise: Promise<ArchitectureScenario[]> | null = null;
function loadScenarioBank(): Promise<ArchitectureScenario[]> {
  scenarioPromise ??= import("../content/scenarios").then((module) => module.SCENARIOS);
  return scenarioPromise;
}

function useScenarioBank(): ArchitectureScenario[] | null {
  const [scenarios, setScenarios] = useState<ArchitectureScenario[] | null>(null);
  useEffect(() => {
    let live = true;
    void loadScenarioBank().then((loaded) => {
      if (live) setScenarios(loaded);
    });
    return () => {
      live = false;
    };
  }, []);
  return scenarios;
}
import { BookmarkButton } from "../ui/actions";
import { visualsForSkills } from "../visual/catalog";
import { Empty, Modal, Pill, SelectableFlow } from "../ui/widgets";
import { NoteBox } from "./LearnPages";

const claimedExamIds = new Set<string>();

function orderedOptions(question: Question, order: string[] | undefined) {
  const ids = order ?? question.options.map((option) => option.id);
  return ids.map((id) => question.options.find((option) => option.id === id)).filter((option) => option !== undefined);
}

export function PracticePage() {
  const { state, dispatch } = useLearner();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [domainId, setDomainId] = useState<DomainId | "">("");
  const [skillId, setSkillId] = useState(params.get("skill") ?? "");
  const [count, setCount] = useState(10);
  const [timed, setTimed] = useState(false);
  const [minutes, setMinutes] = useState(20);
  const [revealEach, setRevealEach] = useState(true);
  const [difficulty, setDifficulty] = useState<Question["difficulty"] | "">("");
  const [type, setType] = useState<Question["type"] | "">("");
  const [scenarioOnly, setScenarioOnly] = useState(false);
  const [notice, setNotice] = useState("");
  const map = masteryMap(state);
  const catalogue = useQuestionCatalogue();
  const QUESTIONS = catalogue?.questions ?? [];
  const QUESTION_BY_ID = catalogue?.byId ?? new Map<string, Question>();

  const start = (session: PracticeSession) => {
    dispatch({ type: "start-practice", session });
    navigate("/practice/session");
  };

  const base = (label: string, questionIds: string[], mode: PracticeSession["mode"], reveal: "each" | "end", duration?: number): PracticeSession => ({
    id: uid("quiz"),
    mode,
    label,
    timed: Boolean(duration),
    durationSeconds: duration,
    questionIds,
    optionOrder: Object.fromEntries(questionIds.map((id) => [id, orderedOptions(QUESTION_BY_ID.get(id)!, undefined).map((option) => option.id)])),
    startedAt: new Date().toISOString(),
    currentIndex: 0,
    responses: {},
    revealMode: reveal,
  });

  const launch = (label: string, ids: string[], mode: PracticeSession["mode"], reveal: "each" | "end" = revealEach ? "each" : "end", duration?: number) => {
    if (ids.length === 0) {
      setNotice("No questions match that selection yet.");
      return;
    }
    setNotice("");
    const session = base(label, ids, mode, reveal, duration);
    session.optionOrder = Object.fromEntries(ids.map((id) => {
      const question = QUESTION_BY_ID.get(id);
      if (!question) return [id, []];
      return [id, shuffle(question.options, mulberry32(hashSeed(`${session.id}:${id}`))).map((option) => option.id)];
    }));
    start(session);
  };

  useEffect(() => {
    if (!catalogue) return;
    if (params.get("preset") !== "diagnostic") return;
    if (state.practice?.mode === "diagnostic" && !state.practice.submittedAt) return;
    const ids = (["d1", "d2", "d3", "d4", "d5"] as DomainId[]).flatMap((id) =>
      selectByFilter(QUESTIONS.filter((question) => question.origin === "bank"), { domainId: id }, 2, `diagnostic-${id}`),
    );
    if (ids.length === 0) return;
    launch("Diagnostic", ids, "diagnostic", "end", undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params, catalogue]);

  if (!catalogue) return <p role="status">Loading the question bank…</p>;
  const incorrectIds = latestWrong(state.attempts);
  const singleQuestion = params.get("question");

  return (
    <div className="stack">
      <header>
        <h1>Practice centre</h1>
        <p className="lede">Original questions mapped to SAP-C03 skills. Multiple-response items require every correct option. Nothing here is an official AWS exam question.</p>
      </header>
      {notice ? <p className="callout" role="status">{notice}</p> : null}
      {params.get("skill") ? <p className="callout">The quiz builder is filtered to skill {params.get("skill")}. Start the quiz when you are ready.</p> : null}
      {singleQuestion && QUESTION_BY_ID.get(singleQuestion) ? (
        <button className="btn" type="button" onClick={() => launch("Single question", [singleQuestion], "review")}>Try this question</button>
      ) : null}
      <div className="grid three">
        <button className="card" type="button" onClick={() => launch("Quick practice", selectByFilter(QUESTIONS, {}, 5, uid("q")), "quick")}>
          <h2>Quick practice</h2><p>Five questions from the whole bank.</p>
        </button>
        <button className="card" type="button" onClick={() => launch("Blueprint mix", buildMixedQuiz(QUESTIONS.filter((q) => q.origin === "bank"), uid("mix")).questionIds, "mixed", revealEach ? "each" : "end")}>
          <h2>Blueprint mix</h2><p>20 questions in a 5/5/3/3/4 domain split.</p>
        </button>
        <button className="card" type="button" onClick={() => {
          const weak = weakSkillIds(map).map((skill) => skill.id);
          const unseen = ALL_SKILLS.filter((skill) => statusOf(map, skill.id) === "not_started").map((skill) => skill.id);
          const recentCorrect = new Set(state.attempts.filter((attempt) => attempt.correct).map((attempt) => attempt.questionId));
          launch("Adaptive", selectAdaptive(QUESTIONS, weak, unseen, recentCorrect, 10, uid("ad")), "adaptive");
        }}>
          <h2>Adaptive</h2><p>Weak skills first, then unseen skills in the bank.</p>
        </button>
      </div>
      <form className="card stack" onSubmit={(event) => {
        event.preventDefault();
        const ids = selectByFilter(QUESTIONS, {
          domainId: domainId || undefined,
          skillId: skillId || undefined,
          difficulty: difficulty || undefined,
          type: type || undefined,
          scenarioOnly,
        }, count, uid("custom"));
        launch(skillId ? `Skill ${skillId}` : domainId ? `Domain ${domainId}` : "Custom quiz", ids, skillId ? "skill" : domainId ? "domain" : "quick", revealEach ? "each" : "end", timed ? minutes * 60 : undefined);
      }}>
        <h2>Build a quiz</h2>
        <div className="filters">
          <label>Domain
            <select value={domainId} onChange={(event) => setDomainId(event.target.value as DomainId | "")}>
              <option value="">Any</option>
              {DOMAINS.map((domain) => <option key={domain.id} value={domain.id}>{domain.number}</option>)}
            </select>
          </label>
          <label>Skill
            <select value={skillId} onChange={(event) => setSkillId(event.target.value)}>
              <option value="">Any</option>
              {ALL_SKILLS.map((skill) => <option key={skill.id} value={skill.id}>{skill.id}</option>)}
            </select>
          </label>
          <label>Difficulty
            <select value={difficulty} onChange={(event) => setDifficulty(event.target.value as Question["difficulty"] | "")}>
              <option value="">Any</option>
              {["foundational", "intermediate", "advanced", "expert"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </label>
          <label>Type
            <select value={type} onChange={(event) => setType(event.target.value as Question["type"] | "")}>
              <option value="">Any</option>
              <option value="single">Single choice</option>
              <option value="multi">Multiple response</option>
            </select>
          </label>
          <label>Count
            <input type="number" min={1} max={40} value={count} onChange={(event) => setCount(Number(event.target.value))} />
          </label>
        </div>
        <label><input type="checkbox" checked={scenarioOnly} onChange={(event) => setScenarioOnly(event.target.checked)} /> Scenario questions only</label>
        <label><input type="checkbox" checked={timed} onChange={(event) => setTimed(event.target.checked)} /> Timed</label>
        {timed ? <label>Minutes <input type="number" min={5} max={180} value={minutes} onChange={(event) => setMinutes(Number(event.target.value))} /></label> : null}
        <label><input type="checkbox" checked={revealEach} onChange={(event) => setRevealEach(event.target.checked)} /> Explain after each question</label>
        <button className="btn primary" type="submit">Start quiz</button>
      </form>
      <section className="cluster">
        <button className="btn" type="button" onClick={() => launch("Incorrect", incorrectIds, "review")}>Review incorrect ({incorrectIds.length})</button>
        <p className="muted">Submitted blanks are stored as incorrect, so this review includes questions you left unanswered.</p>
        <button className="btn" type="button" onClick={() => launch("Flagged", state.flaggedQuestionIds, "review")}>Review flagged ({state.flaggedQuestionIds.length})</button>
        <button className="btn" type="button" onClick={() => launch("Revision queue", state.revisionQueue, "review")}>Revision queue ({state.revisionQueue.length})</button>
        <Link className="btn" to="/practice/session">Current session</Link>
      </section>
    </div>
  );
}

function latestWrong(attempts: { questionId: string; correct: boolean; at: string }[]): string[] {
  const latest = new Map<string, { correct: boolean; at: string }>();
  for (const attempt of attempts) {
    const prev = latest.get(attempt.questionId);
    if (!prev || prev.at < attempt.at) latest.set(attempt.questionId, attempt);
  }
  return [...latest.entries()].filter(([, attempt]) => !attempt.correct).map(([id]) => id);
}

export function PracticeSessionPage() {
  const { state, dispatch } = useLearner();
  const session = state.practice;
  const catalogue = useQuestionCatalogue(Boolean(session));
  const [now, setNow] = useState(Date.now());
  const [confirm, setConfirm] = useState(false);
  useEffect(() => {
    if (!session?.timed) return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [session?.timed, session?.id]);

  useEffect(() => {
    if (!catalogue || !session?.submittedAt || session.mode !== "diagnostic") return;
    if (state.diagnostic?.sessionId === session.id) return;
    const questions = session.questionIds.map((id) => catalogue.byId.get(id)).filter((item): item is Question => Boolean(item));
    const byDomain = new Map<DomainId, { correct: number; total: number }>();
    let correct = 0;
    for (const question of questions) {
      const selected = session.responses[question.id]?.selected ?? [];
      const grade = gradeSelection(question, selected);
      if (grade.correct) correct += 1;
      const bucket = byDomain.get(question.primaryDomainId) ?? { correct: 0, total: 0 };
      bucket.total += 1;
      if (grade.correct) bucket.correct += 1;
      byDomain.set(question.primaryDomainId, bucket);
    }
    const weak = [...byDomain.entries()].filter(([, bucket]) => bucket.total > 0 && bucket.correct / bucket.total < 0.7).map(([id]) => id);
    dispatch({ type: "save-diagnostic", at: session.submittedAt, sessionId: session.id, correct, total: questions.length, weakDomainIds: weak });
  }, [catalogue, session, state.diagnostic?.sessionId, dispatch]);

  useEffect(() => {
    if (!catalogue || !session?.timed || session.submittedAt || session.durationSeconds == null) return;
    const elapsed = Math.floor((now - new Date(session.startedAt).getTime()) / 1000);
    if (session.durationSeconds - elapsed > 0) return;
    const questions = session.questionIds.map((id) => catalogue.byId.get(id)).filter((item): item is Question => Boolean(item));
    if (questions.length === 0) return;
    dispatch({ type: "submit-practice", at: new Date().toISOString(), questions });
  }, [catalogue, session, now, dispatch]);

  const feedbackRef = useRef<HTMLDivElement>(null);
  const revealedId = session?.revealMode === "each"
    ? (session.responses[session.questionIds[session.currentIndex] ?? ""]?.revealed ? session.questionIds[session.currentIndex] : "")
    : (session?.submittedAt ?? "");
  useEffect(() => {
    if (!revealedId) return;
    feedbackRef.current?.focus();
  }, [revealedId]);

  if (!session) return <Empty title="No quiz in progress" action={<Link className="btn primary" to="/practice">Choose a quiz</Link>}>Start a quiz from the practice centre.</Empty>;
  if (!catalogue) return <p role="status">Loading the question bank…</p>;
  const QUESTIONS = catalogue.questions;
  const QUESTION_BY_ID = catalogue.byId;
  const question = QUESTION_BY_ID.get(session.questionIds[session.currentIndex] ?? "");
  const remaining = session.durationSeconds ? session.durationSeconds - Math.floor((now - new Date(session.startedAt).getTime()) / 1000) : null;
  if (!question) return <Empty title="This question is missing">The session points at an id that is not in the bank.</Empty>;
  const response = session.responses[question.id] ?? { selected: [] };
  const revealed = session.revealMode === "each" ? Boolean(response.revealed) : Boolean(session.submittedAt);
  const options = orderedOptions(question, session.optionOrder[question.id]);
  const similar = QUESTIONS.find((item) => item.id !== question.id && item.primarySkillId === question.primarySkillId);

  const choose = (id: string) => {
    if (revealed && session.revealMode === "each") return;
    const selected = question.type === "single"
      ? [id]
      : response.selected.includes(id)
        ? response.selected.filter((item) => item !== id)
        : response.selected.length >= question.selectCount
          ? response.selected
          : [...response.selected, id];
    dispatch({
      type: "patch-practice",
      patch: { responses: { ...session.responses, [question.id]: { ...response, selected, shownAt: response.shownAt ?? new Date().toISOString() } } },
    });
  };

  const answered = session.questionIds.filter((id) => (session.responses[id]?.selected.length ?? 0) > 0).length;
  const sessionQuestions = session.questionIds.map((id) => QUESTION_BY_ID.get(id)).filter((item): item is Question => Boolean(item));

  return (
    <div className="stack">
      <div className="cluster" style={{ justifyContent: "space-between" }}>
        <h1>{session.label}</h1>
        {remaining !== null ? <div className={remaining < 60 ? "timer warn" : "timer"} aria-hidden="true">{clock(Math.max(0, remaining))}</div> : null}
      </div>
      <p className="muted">Question {session.currentIndex + 1} of {session.questionIds.length} · {plural(answered, "answered")} · {question.primarySkillId} · {question.difficulty}</p>
      <button className="skip" type="button" onClick={() => document.getElementById("practice-question")?.focus()}>Skip question numbers</button>
      <div className="qnav" aria-label="Question navigator">
        {session.questionIds.map((id, index) => (
          <button key={id} type="button" className={[index === session.currentIndex ? "current" : "", (session.responses[id]?.selected.length ?? 0) > 0 ? "answered" : "", session.responses[id]?.flagged ? "flagged" : ""].join(" ")} aria-label={`Question ${index + 1}`} onClick={() => dispatch({ type: "navigate-practice", index, at: new Date().toISOString() })}>
            {index + 1}
          </button>
        ))}
      </div>
      {question.caseStudyBrief ? <p className="callout"><strong>{question.caseStudyTitle}.</strong> {question.caseStudyBrief}</p> : null}
      <p id="practice-question" tabIndex={-1}>{question.stem}</p>
      {question.type === "multi" ? <p>Select {question.selectCount}. {response.selected.length} selected.</p> : null}
      <div className="stack">
        {options.map((option) => {
          const isSelected = response.selected.includes(option.id);
          const show = revealed;
          const className = show ? `option ${option.correct ? "correct" : isSelected ? "incorrect" : ""}` : `option ${isSelected ? "selected" : ""}`;
          return (
            <button key={option.id} type="button" className={className} aria-pressed={isSelected} onClick={() => choose(option.id)}>
              {option.text}
              {show ? <div className="muted">{option.why}</div> : null}
            </button>
          );
        })}
      </div>
      {state.preferences.showConfidencePrompt && !revealed ? (
        <label>How sure are you?
          <select value={response.confidence ?? ""} onChange={(event) => dispatch({ type: "patch-practice", patch: { responses: { ...session.responses, [question.id]: { ...response, confidence: event.target.value ? Number(event.target.value) : undefined, selected: response.selected } } } })}>
            <option value="">Skip rating</option>
            {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value} of 5</option>)}
          </select>
        </label>
      ) : null}
      <div className="cluster">
        {session.revealMode === "each" && !revealed ? (
          <button className="btn primary" type="button" disabled={response.selected.length !== (question.type === "single" ? 1 : question.selectCount)} onClick={() => dispatch({ type: "answer-practice", question, selected: response.selected, confidence: response.confidence, at: new Date().toISOString(), mode: session.mode === "diagnostic" ? "diagnostic" : "practice" })}>Check answer</button>
        ) : null}
        <BookmarkButton targetType="question" targetId={question.id} />
        <button className="btn" type="button" onClick={() => dispatch({ type: "toggle-flag", questionId: question.id })}>{state.flaggedQuestionIds.includes(question.id) ? "Unflag" : "Flag"}</button>
        <button className="btn" type="button" onClick={() => dispatch({ type: "toggle-revision", questionId: question.id })}>{state.revisionQueue.includes(question.id) ? "In revision" : "Add to revision"}</button>
        <button className="btn" type="button" disabled={session.currentIndex === 0} onClick={() => dispatch({ type: "navigate-practice", index: session.currentIndex - 1, at: new Date().toISOString() })}>Previous</button>
        <button className="btn" type="button" disabled={session.currentIndex >= session.questionIds.length - 1} onClick={() => dispatch({ type: "navigate-practice", index: session.currentIndex + 1, at: new Date().toISOString() })}>Next</button>
        {!session.submittedAt ? <button className="btn" type="button" onClick={() => setConfirm(true)}>Submit quiz</button> : null}
        <button className="btn ghost" type="button" onClick={() => dispatch({ type: "clear-practice" })}>Leave session</button>
      </div>
      {revealed ? <div ref={feedbackRef} id="practice-feedback" tabIndex={-1}><Explanation question={question} selected={response.selected} similar={similar} /></div> : null}
      {session.submittedAt ? <QuizSummary session={session} onReview={(index) => dispatch({ type: "navigate-practice", index, at: new Date().toISOString() })} /> : null}
      {confirm ? (
        <Modal title="Submit this quiz?" onClose={() => setConfirm(false)}>
          <p>{session.questionIds.length - answered} questions have no selection. Unanswered items are incorrect.</p>
          <div className="cluster">
            <button className="btn primary" type="button" onClick={() => { dispatch({ type: "submit-practice", at: new Date().toISOString(), questions: sessionQuestions }); setConfirm(false); }}>Submit</button>
            <button className="btn" type="button" onClick={() => setConfirm(false)}>Keep working</button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

function Explanation({ question, selected, similar }: { question: Question; selected: string[]; similar?: Question }) {
  const { dispatch, state } = useLearner();
  const cards = useFlashcardBank();
  const grade = gradeSelection(question, selected);
  const relatedCard = cards?.find((item) => item.skillIds.includes(question.primarySkillId));
  const [detail, setDetail] = useState("");
  const [category, setCategory] = useState<"accuracy" | "ambiguity" | "typo" | "other">("ambiguity");
  return (
    <section className="card stack">
      <h2>{grade.correct ? "Correct" : "Incorrect"}</h2>
      <p>Your selection: {selected.join(", ") || "none"}. Correct: {grade.correctIds.join(", ")}.</p>
      <p>{question.rationale}</p>
      <p><strong>Clues.</strong> {question.decisiveClues.join("; ")}</p>
      <h3>Why each option lands where it does</h3>
      <ul>
        {question.options.map((option) => (
          <li key={option.id}>
            <strong>{option.id} {option.correct ? "is the best fit for this stem." : "is weaker for this stem."}</strong> {option.why}
            {option.correct ? null : " Choose it only if the stem no longer contains the requirement this note says it misses."}
          </li>
        ))}
      </ul>
      <p>Related lesson: <Link to={`/learn/${question.primarySkillId}`}>{question.primarySkillId}</Link></p>
      {!grade.correct && visualsForSkills(question.skillIds).length > 0 ? (
        <p>
          Explore the architecture: {visualsForSkills(question.skillIds).map((visual) => (
            <Link key={visual.id} className="btn" to={visual.href}>{visual.title}</Link>
          ))}
        </p>
      ) : null}
      {relatedCard ? <p>Related flashcard: <Link to={`/cards?card=${relatedCard.id}`}>{relatedCard.front.slice(0, 80)}</Link></p> : null}
      {question.sources.length > 0 ? (
        <ul>{question.sources.map((source, index) => <li key={`${source.url}-${index}`}><a href={source.url}>{source.title}</a></li>)}</ul>
      ) : null}
      {similar ? <p><Link className="btn" to={`/practice?question=${similar.id}`}>Try a similar question</Link></p> : <p className="muted">No other question shares this primary skill yet.</p>}
      <button className="btn" type="button" disabled={state.personalCards.some((card) => card.id === `fc-from-${question.id}`)} onClick={() => {
        dispatch({
          type: "add-personal-card",
          card: {
            id: `fc-from-${question.id}`,
            skillIds: question.skillIds,
            domainIds: question.domainIds,
            front: `Review: ${question.stem.slice(0, 180)}`,
            back: question.rationale,
            tags: ["from-miss", "personal"],
            kind: "exam-trap",
            services: question.services,
          },
        });
        if (!state.revisionQueue.includes(question.id)) dispatch({ type: "toggle-revision", questionId: question.id });
      }}>{state.personalCards.some((card) => card.id === `fc-from-${question.id}`) ? "Personal card saved" : "Add a personal revision card"}</button>
      <p className="muted">A personal card is your note from this miss. It is not a verified bank card.</p>
      <form className="stack" onSubmit={(event) => {
        event.preventDefault();
        dispatch({ type: "report", report: { id: uid("report"), questionId: question.id, category, detail, createdAt: new Date().toISOString() } });
        setDetail("");
      }}>
        <h3>Report a problem</h3>
        <label>Problem type
          <select value={category} onChange={(event) => setCategory(event.target.value as typeof category)}>
            <option value="accuracy">Accuracy</option>
            <option value="ambiguity">Ambiguity</option>
            <option value="typo">Typo</option>
            <option value="other">Other</option>
          </select>
        </label>
        <label>What looks wrong?
          <textarea value={detail} onChange={(event) => setDetail(event.target.value)} required placeholder="What looks wrong?" />
        </label>
        <button className="btn" type="submit">Save report locally</button>
      </form>
    </section>
  );
}

function QuizSummary({ session, onReview }: { session: PracticeSession; onReview: (index: number) => void }) {
  const catalogue = useQuestionCatalogue();
  if (!catalogue) return <p role="status">Loading the question bank…</p>;
  const questions = session.questionIds.map((id) => catalogue.byId.get(id)).filter((item): item is Question => Boolean(item));
  const correct = questions.filter((question) => gradeSelection(question, session.responses[question.id]?.selected ?? []).correct).length;
  const incorrectIndex = questions.findIndex((question) => !gradeSelection(question, session.responses[question.id]?.selected ?? []).correct);
  const unansweredIndex = session.questionIds.findIndex((id) => (session.responses[id]?.selected.length ?? 0) === 0);
  const flaggedIndex = session.questionIds.findIndex((id) => session.responses[id]?.flagged);
  return (
    <section className="card stack">
      <h2>Result</h2>
      <p>{correct} / {questions.length} correct ({questions.length ? pct((correct / questions.length) * 100, 0) : "—"}). This is not an AWS scaled score.</p>
      <div className="cluster">
        <button className="btn" type="button" disabled={incorrectIndex < 0} onClick={() => onReview(incorrectIndex)}>Review incorrect</button>
        <button className="btn" type="button" disabled={flaggedIndex < 0} onClick={() => onReview(flaggedIndex)}>Review flagged</button>
        <button className="btn" type="button" disabled={unansweredIndex < 0} onClick={() => onReview(unansweredIndex)}>Review unanswered</button>
      </div>
      {session.mode === "diagnostic" ? <p>The learning path will put domains under 70% earlier. These answers are now in your attempt history. <Link to="/path">View the plan</Link>.</p> : null}
    </section>
  );
}

export function ExamHomePage() {
  const { state, dispatch } = useLearner();
  const navigate = useNavigate();
  const catalogue = useQuestionCatalogue();
  const bank = (catalogue?.questions ?? []).filter((question) => question.origin === "bank");
  const [block, setBlock] = useState("");
  const start = () => {
    if (!catalogue || state.exam) return;
    const avoid = [...new Set(state.exams.flatMap((exam) => exam.questionIds))];
    const paper = buildMockExam(bank, uid("exam"), avoid);
    if (paper.questionIds.length < 75 || paper.shortages.length > 0) {
      const detail = paper.shortages.map((item) => `${item.domainId} has ${item.available} of ${item.requested}`).join("; ");
      setBlock(detail || "The bank cannot fill 75 questions yet.");
      return;
    }
    setBlock("");
    dispatch({
      type: "start-exam",
      session: {
        id: uid("exam"),
        questionIds: paper.questionIds,
        optionOrder: paper.optionOrder,
        startedAt: new Date().toISOString(),
        durationSeconds: EXAM_FACTS.durationMinutes * 60,
        currentIndex: 0,
        responses: {},
      },
    });
    navigate("/exam/session");
  };
  return (
    <div className="stack">
      <header>
        <h1>Mock exam</h1>
        <p className="lede">
          {EXAM_FACTS.presentedQuestions} questions, {EXAM_FACTS.durationMinutes} minutes. The official exam has {EXAM_FACTS.scoredQuestions} scored questions and {EXAM_FACTS.unscoredQuestions} unscored questions that are not identified. This mock scores every question. Domain counts are {MOCK_DOMAIN_COUNTS.d1}/{MOCK_DOMAIN_COUNTS.d2}/{MOCK_DOMAIN_COUNTS.d3}/{MOCK_DOMAIN_COUNTS.d4}/{MOCK_DOMAIN_COUNTS.d5} after rounding 25/25/15/15/20 of 75.
        </p>
      </header>
      <section className="card stack">
        <p>Passing scaled score on the official exam guide: {EXAM_FACTS.passingScaledScore} out of {EXAM_FACTS.scaledMax}. List price on the certification page: {EXAM_FACTS.costUsd} USD. Verify both before you register. This app will not convert your percentage into that scale.</p>
        <ul>
          {EXAM_FACTS.scoringNotes.map((note) => <li key={note}>{note}</li>)}
        </ul>
        {catalogue ? (
          <button className="btn primary" type="button" onClick={start} disabled={Boolean(state.exam)}>
            {state.exam ? "An exam is already open" : "Start a 75-question exam"}
          </button>
        ) : <p role="status">Loading the question bank…</p>}
        {state.exam ? <Link to="/exam/session">Resume the open exam</Link> : null}
        {block ? <p className="callout" role="status">{block}</p> : null}
      </section>
      <section className="card">
        <h2>History</h2>
        {state.exams.length === 0 ? <p>No submitted exams yet.</p> : (
          <ul className="list">
            {state.exams.map((exam) => (
              <li key={exam.id}><Link to={`/exam/results/${exam.id}`}>{new Date(exam.submittedAt).toLocaleString()} · {exam.correct}/{exam.total} · {pct(exam.percent, 0)}</Link></li>
            ))}
          </ul>
        )}
      </section>
      <p>Shortcuts during the exam, when enabled: Alt+ArrowRight next, Alt+ArrowLeft previous, Alt+F flag, Alt+S submit dialog.</p>
    </div>
  );
}

export function ExamSessionPage() {
  const { state, dispatch } = useLearner();
  const session = state.exam;
  const navigate = useNavigate();
  const [now, setNow] = useState(Date.now());
  const [confirm, setConfirm] = useState(false);
  const [ack, setAck] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const warned = useRef(false);
  const catalogue = useQuestionCatalogue(Boolean(session));
  const QUESTION_BY_ID = catalogue?.byId;
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const question = session && QUESTION_BY_ID ? QUESTION_BY_ID.get(session.questionIds[session.currentIndex] ?? "") : undefined;
  const remaining = session ? session.durationSeconds - Math.floor((now - new Date(session.startedAt).getTime()) / 1000) : 0;

  const submit = () => {
    if (!session || !QUESTION_BY_ID || claimedExamIds.has(session.id)) return;
    const questions = session.questionIds.map((id) => QUESTION_BY_ID.get(id)).filter((item): item is Question => Boolean(item));
    if (questions.length === 0) return;
    claimedExamIds.add(session.id);
    const id = session.id;
    dispatch({ type: "submit-exam", questions, at: new Date().toISOString() });
    navigate(`/exam/results/${id}`);
  };

  useEffect(() => {
    if (!session || !state.preferences.examShortcuts) return;
    const onKey = (event: KeyboardEvent) => {
      if (!event.altKey || confirm) return;
      const at = new Date().toISOString();
      if (event.key === "ArrowRight") dispatch({ type: "navigate-exam", index: Math.min(session.questionIds.length - 1, session.currentIndex + 1), at });
      if (event.key === "ArrowLeft") dispatch({ type: "navigate-exam", index: Math.max(0, session.currentIndex - 1), at });
      if (event.key.toLowerCase() === "f" && question) dispatch({ type: "flag-exam", questionId: question.id });
      if (event.key.toLowerCase() === "s") setConfirm(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [session, question, dispatch, state.preferences.examShortcuts, confirm]);

  useEffect(() => {
    if (!session || remaining > 0) return;
    submit();
    // Submit once when the clock reaches zero. claimedExamIds blocks a second call.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.id, remaining <= 0, catalogue]);

  useEffect(() => {
    if (!session || remaining <= 0) return;
    const threshold = state.preferences.timerWarningMinutes * 60;
    if (remaining === threshold || (remaining > 0 && remaining % 60 === 0)) {
      setAnnouncement(`${Math.ceil(remaining / 60)} minutes remaining`);
    }
    if (remaining <= threshold && !warned.current) {
      warned.current = true;
      if (state.preferences.sound) beep();
      if (state.preferences.haptics && typeof navigator.vibrate === "function") navigator.vibrate(80);
    }
  }, [remaining, session, state.preferences.sound, state.preferences.haptics, state.preferences.timerWarningMinutes]);

  if (session && !catalogue) return <p role="status">Loading the question bank…</p>;
  if (!session || !question) return <Empty title="No exam in progress" action={<Link className="btn primary" to="/exam">Exam centre</Link>}>Start a mock when you want a timed sitting.</Empty>;
  const response = session.responses[question.id] ?? { selected: [] };
  const options = orderedOptions(question, session.optionOrder[question.id]);
  const unanswered = session.questionIds.filter((id) => (session.responses[id]?.selected.length ?? 0) === 0).length;
  const flagged = session.questionIds.filter((id) => session.responses[id]?.flagged).length;

  const choose = (id: string) => {
    const selected = question.type === "single"
      ? [id]
      : response.selected.includes(id)
        ? response.selected.filter((item) => item !== id)
        : response.selected.length >= question.selectCount ? response.selected : [...response.selected, id];
    dispatch({ type: "answer-exam", questionId: question.id, selected, at: new Date().toISOString() });
  };

  return (
    <div className="stack">
      <div className="cluster" style={{ justifyContent: "space-between" }}>
        <h1>Mock exam</h1>
        <div className={remaining < (state.preferences.timerWarningMinutes * 60) ? "timer warn" : "timer"} aria-hidden="true">{clock(Math.max(0, remaining))}</div>
        <div className="sr" aria-live="polite">{announcement}</div>
      </div>
      <p className="muted">{unanswered} unanswered · {flagged} flagged · explanations stay hidden until you submit</p>
      <button className="skip" type="button" onClick={() => document.getElementById("exam-question")?.focus()}>Skip question numbers</button>
      <div className="qnav" aria-label="Question navigator">
        {session.questionIds.map((id, index) => (
          <button key={id} className={[index === session.currentIndex ? "current" : "", (session.responses[id]?.selected.length ?? 0) > 0 ? "answered" : "", session.responses[id]?.flagged ? "flagged" : ""].join(" ")} type="button" aria-label={`Question ${index + 1}`} onClick={() => dispatch({ type: "navigate-exam", index, at: new Date().toISOString() })}>{index + 1}</button>
        ))}
      </div>
      <p id="exam-question" tabIndex={-1}><strong>{session.currentIndex + 1}.</strong> {question.stem}</p>
      {question.type === "multi" ? <p>Select {question.selectCount}. {response.selected.length} selected.</p> : null}
      <div className="stack">
        {options.map((option) => (
          <button key={option.id} type="button" className={response.selected.includes(option.id) ? "option selected" : "option"} aria-pressed={response.selected.includes(option.id)} onClick={() => choose(option.id)}>
            {option.text}
          </button>
        ))}
      </div>
      {state.preferences.showConfidencePrompt ? (
        <label>Confidence, kept hidden until you submit
          <select value={response.confidence ?? ""} onChange={(event) => dispatch({ type: "patch-exam", patch: { responses: { ...session.responses, [question.id]: { ...response, confidence: event.target.value ? Number(event.target.value) : undefined, selected: response.selected } } } })}>
            <option value="">Skip rating</option>
            {[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value} of 5</option>)}
          </select>
        </label>
      ) : null}
      <div className="cluster">
        <button className="btn" type="button" onClick={() => dispatch({ type: "flag-exam", questionId: question.id })}>{response.flagged ? "Unmark review" : "Mark for review"}</button>
        <button className="btn" type="button" disabled={session.currentIndex === 0} onClick={() => dispatch({ type: "navigate-exam", index: session.currentIndex - 1, at: new Date().toISOString() })}>Previous</button>
        <button className="btn" type="button" disabled={session.currentIndex >= session.questionIds.length - 1} onClick={() => dispatch({ type: "navigate-exam", index: session.currentIndex + 1, at: new Date().toISOString() })}>Next</button>
        <button className="btn primary" type="button" onClick={() => setConfirm(true)}>Submit exam</button>
      </div>
      {confirm ? (
        <Modal title="Submit the mock exam?" onClose={() => setConfirm(false)}>
          <p>{unanswered} unanswered and {flagged} marked for review. Unanswered questions score as incorrect. There is no penalty for guessing, so you can still go back.</p>
          <label><input type="checkbox" checked={ack} onChange={(event) => setAck(event.target.checked)} /> I understand unanswered questions are incorrect.</label>
          <div className="cluster">
            <button className="btn primary" type="button" disabled={!ack} onClick={submit}>Submit</button>
            <button className="btn" type="button" onClick={() => setConfirm(false)}>Return</button>
          </div>
        </Modal>
      ) : null}
    </div>
  );
}

export function ExamResultsPage() {
  const { attemptId = "" } = useParams();
  const { state } = useLearner();
  const catalogue = useQuestionCatalogue();
  const attempt = state.exams.find((item) => item.id === attemptId);
  if (!attempt) return <Empty title="Result not found">That attempt is not in local history.</Empty>;
  if (!catalogue) return <p role="status">Loading the question bank…</p>;
  const QUESTION_BY_ID = catalogue.byId;
  const missed = attempt.questionIds.map((id) => QUESTION_BY_ID.get(id)).filter((question): question is Question => Boolean(question) && !gradeSelection(question!, attempt.responses[question!.id]?.selected ?? []).correct);
  const questions = attempt.questionIds.map((id) => QUESTION_BY_ID.get(id)).filter((item): item is Question => Boolean(item));
  const skills = skillTally(questions, attempt.responses).sort((a, b) => a.correct / a.total - b.correct / b.total);
  const tasks = new Map<string, { correct: number; total: number }>();
  for (const question of questions) {
    const taskId = question.taskIds[0] ?? "unmapped";
    const bucket = tasks.get(taskId) ?? { correct: 0, total: 0 };
    bucket.total += 1;
    if (gradeSelection(question, attempt.responses[question.id]?.selected ?? []).correct) bucket.correct += 1;
    tasks.set(taskId, bucket);
  }
  const timing = questionTimings(attempt.questionIds, attempt.elapsedByQuestion);
  const calibration = examCalibration(questions, attempt.responses);
  const rated = calibration.some((bucket) => bucket.total > 0);
  return (
    <div className="stack">
      <header>
        <h1>Mock result</h1>
        <p className="lede">{attempt.correct} of {attempt.total} correct ({pct(attempt.percent, 1)}). This percentage is not the official scaled score and does not mean you would score {EXAM_FACTS.passingScaledScore}.</p>
      </header>
      <section className="grid two">
        {attempt.byDomain.map((domain) => {
          const meta = DOMAINS.find((item) => item.id === domain.domainId);
          return (
            <article key={domain.domainId} className="card">
              <h2>{meta?.name}</h2>
              <p>{domain.correct}/{domain.total} · {pct(domain.percent, 0)}</p>
            </article>
          );
        })}
      </section>
      <section className="card stack">
        <h2>By skill</h2>
        <ul className="list">
          {skills.map((row) => (
            <li key={row.skillId}><Link to={`/learn/${row.skillId}`}>{row.skillId}</Link> · {row.correct}/{row.total}</li>
          ))}
        </ul>
      </section>
      <section className="card stack">
        <h2>By task</h2>
        <ul className="list">
          {[...tasks.entries()].map(([taskId, row]) => (
            <li key={taskId}>{taskById(taskId)?.name ?? taskId} · {row.correct}/{row.total}</li>
          ))}
        </ul>
      </section>
      <section className="card stack">
        <h2>Time on each question</h2>
        <p>{timing.averageSeconds === null ? "No question was open long enough to record a second." : `Average ${Math.round(timing.averageSeconds)} seconds on the ${timing.seen} questions you opened.`} {timing.unseen} questions were never opened, so their time is 0 rather than the whole exam.</p>
        <details>
          <summary>Seconds per question</summary>
          <ol>
            {timing.rows.map((row) => <li key={row.id}>Question {row.index + 1}: {row.seconds}s</li>)}
          </ol>
        </details>
      </section>
      <section className="card stack">
        <h2>Confidence calibration</h2>
        {rated ? (
          <ul>
            {calibration.filter((bucket) => bucket.total > 0).map((bucket) => (
              <li key={bucket.level}>Rated {bucket.level} of 5: {bucket.correct}/{bucket.total} correct ({pct((bucket.rate ?? 0) * 100, 0)})</li>
            ))}
          </ul>
        ) : <p>No confidence ratings were saved for this sitting. Turn the prompt on in settings, or rate a question before you submit, to see whether high confidence matches correct answers.</p>}
      </section>
      <section className="card stack">
        <h2>Review incorrect items</h2>
        {missed.length === 0 ? <p>Every scored item in this sitting was correct.</p> : missed.map((question) => (
          <details key={question.id}>
            <summary>{question.primarySkillId}: {question.stem.slice(0, 100)}</summary>
            <Explanation question={question} selected={attempt.responses[question.id]?.selected ?? []} />
            <p><Link to={`/learn/${question.primarySkillId}`}>Study {question.primarySkillId}</Link></p>
          </details>
        ))}
      </section>
      <details>
        <summary>Review every question</summary>
        {attempt.questionIds.map((id) => {
          const question = QUESTION_BY_ID.get(id);
          if (!question) return null;
          return <Explanation key={id} question={question} selected={attempt.responses[id]?.selected ?? []} />;
        })}
      </details>
      <p className="muted">Another exam avoids these question ids when the bank still has enough unused items.</p>
      <Link className="btn" to="/exam">Back to exams</Link>
    </div>
  );
}

function beep() {
  const context = new AudioContext();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.frequency.value = 880;
  gain.gain.value = 0.04;
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 0.12);
  oscillator.onended = () => void context.close();
}

export function FlashcardPage() {
  const { state, dispatch } = useLearner();
  const [params] = useSearchParams();
  const [domainId, setDomainId] = useState<DomainId | "">("");
  const [query, setQuery] = useState("");
  const [deckName, setDeckName] = useState("");
  const [deckId, setDeckId] = useState(params.get("card") ? "all" : "due");
  const focusId = params.get("card");
  const bank = useFlashcardBank();
  const cards = useMemo(() => [...(bank ?? []), ...state.personalCards], [bank, state.personalCards]);
  const filtered = cards.filter((card) => {
    if (focusId) return card.id === focusId;
    if (domainId && !card.domainIds.includes(domainId)) return false;
    if (query && !`${card.front} ${card.back} ${card.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });
  const deck = state.customDecks.find((item) => item.id === deckId);
  const pool = deckId === "due"
    ? filtered.filter((card) => isDue(state.cards[card.id], new Date()))
    : deck
      ? filtered.filter((card) => deck.cardIds.includes(card.id))
      : filtered;
  const [cursor, setCursor] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const card = pool[cursor % Math.max(pool.length, 1)];

  const grade = (value: "know" | "almost" | "again") => {
    if (!card) return;
    dispatch({ type: "grade-card", cardId: card.id, grade: value, at: new Date().toISOString() });
    setFlipped(false);
    setCursor((index) => index + 1);
  };

  return (
    <div className="stack">
      <header>
        <h1>Flashcards</h1>
        <p className="lede">Grade Know, Almost, or Again. Again is due immediately. Almost is due tomorrow. Know grows the interval. Personal cards created from misses are labelled and are not part of the verified bank.</p>
      </header>
      {focusId ? <p className="callout">Showing the card from search. <Link to="/cards">Show the full deck</Link>.</p> : null}
      <div className="filters">
        <label>Deck
          <select value={deckId} onChange={(event) => { setDeckId(event.target.value); setCursor(0); }}>
            <option value="due">Due now</option>
            <option value="all">All matching cards</option>
            {state.customDecks.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label>Domain
          <select value={domainId} onChange={(event) => setDomainId(event.target.value as DomainId | "")}>
            <option value="">Any</option>
            {DOMAINS.map((domain) => <option key={domain.id} value={domain.id}>{domain.number}</option>)}
          </select>
        </label>
        <label>Search
          <input value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
      </div>
      <form className="cluster" onSubmit={(event) => { event.preventDefault(); if (deckName.trim()) { dispatch({ type: "add-deck", name: deckName.trim() }); setDeckName(""); } }}>
        <input value={deckName} onChange={(event) => setDeckName(event.target.value)} placeholder="New deck name" />
        <button className="btn" type="submit">Create deck</button>
      </form>
      {!bank ? <p role="status">Loading flashcards…</p> : !card ? <Empty title="No cards in this deck">Change the filter, or wait until a card is due.</Empty> : (
        <article className="card stack">
          <div className="cluster">
            <Pill>{card.kind}</Pill>
            {card.id.startsWith("fc-from-") ? <Pill tone="warn">Personal card from a miss</Pill> : null}
            <span className="muted">{pool.length} in this view</span>
          </div>
          <h2>{flipped ? card.back : card.front}</h2>
          <div className="cluster">
            <button className="btn" type="button" onClick={() => setFlipped((value) => !value)}>{flipped ? "Show front" : "Show answer"}</button>
            <button className="btn primary" type="button" onClick={() => grade("know")}>Know</button>
            <button className="btn" type="button" onClick={() => grade("almost")}>Almost</button>
            <button className="btn" type="button" onClick={() => grade("again")}>Again</button>
          </div>
          {state.customDecks.length > 0 ? (
            <label>Add to deck
              <select onChange={(event) => event.target.value && dispatch({ type: "add-to-deck", deckId: event.target.value, cardId: card.id })} defaultValue="">
                <option value="">Choose</option>
                {state.customDecks.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
              </select>
            </label>
          ) : null}
          <p className="muted">{card.skillIds.map((id) => <Link key={id} to={`/learn/${id}`}>{id} </Link>)}</p>
        </article>
      )}
    </div>
  );
}

export function LabPage() {
  const scenarios = useScenarioBank();
  return (
    <div className="stack">
      <header>
        <h1>Scenario lab</h1>
        <p className="lede">Multi-step architecture decisions with partial credit only when the rubric allows it. A wrong choice on a multi-select zeroes that decision.</p>
      </header>
      {!scenarios ? <p role="status">Loading scenarios…</p> : scenarios.length === 0 ? <Empty title="No scenarios loaded">Scenario files have not been added yet.</Empty> : (
        <ul className="list">
          {scenarios.map((scenario) => (
            <li key={scenario.id}>
              <Link className="skill-row" to={`/lab/${scenario.id}`}>
                <span><strong>{scenario.title}</strong><small> {scenario.industry} · {scenario.minutes} min · {scenario.difficulty}</small></span>
                <Pill>{scenario.domainIds.join(", ")}</Pill>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ScenarioPage() {
  const { scenarioId = "" } = useParams();
  const scenarios = useScenarioBank();
  const scenario = scenarios?.find((item) => item.id === scenarioId) ?? null;
  const { dispatch } = useLearner();
  const [answers, setAnswers] = useState<Record<string, { selected: string[]; ordered: string[] }>>({});
  const [result, setResult] = useState<ReturnType<typeof scoreScenario> | null>(null);
  const scored = useRef(false);
  if (!scenarios) return <p role="status">Loading this scenario…</p>;
  if (!scenario) return <Empty title="Scenario not found">That case is not in the catalogue.</Empty>;
  const ensure = (decision: ScenarioDecision) => answers[decision.id] ?? { selected: [], ordered: decision.options.map((option) => option.id) };

  return (
    <div className="stack">
      <header>
        <div className="cluster" style={{ justifyContent: "space-between" }}>
          <h1>{scenario.title}</h1>
          <BookmarkButton targetType="scenario" targetId={scenario.id} />
        </div>
        <p className="lede">{scenario.company} · {scenario.industry} · {scenario.difficulty}</p>
      </header>
      <section className="card"><h2>Context</h2><p>{scenario.context}</p><p>{scenario.existingArchitecture}</p></section>
      <section className="grid two">
        <article className="card"><h2>Pain</h2><ul>{scenario.painPoints.map((item) => <li key={item}>{item}</li>)}</ul></article>
        <article className="card">
          <h2>Requirements</h2>
          {Object.entries(scenario.requirements).map(([key, values]) => (
            <div key={key}><strong>{key}</strong><ul>{values.map((value) => <li key={value}>{value}</li>)}</ul></div>
          ))}
        </article>
      </section>
      <section className="card">
        <h2>Architecture</h2>
        <SelectableFlow nodes={scenario.diagram.nodes} edges={scenario.diagram.edges} summary={scenario.diagram.summary} />
      </section>
      {scenario.decisions.map((decision, index) => {
        const answer = ensure(decision);
        return (
          <section key={decision.id} className="card stack">
            <h2>Decision {index + 1} · {decision.exerciseType}</h2>
            <p>{decision.prompt}</p>
            {decision.selection === "order" ? (
              <OrderList
                ids={answer.ordered}
                options={decision.options}
                onChange={(ordered) => setAnswers((current) => ({ ...current, [decision.id]: { ...answer, ordered } }))}
              />
            ) : (
              decision.options.map((option) => {
                const selected = answer.selected.includes(option.id);
                return (
                  <button key={option.id} type="button" className={selected ? "option selected" : "option"} aria-pressed={selected} onClick={() => {
                    const next = decision.selection === "single"
                      ? [option.id]
                      : selected
                        ? answer.selected.filter((id) => id !== option.id)
                        : [...answer.selected, option.id];
                    setAnswers((current) => ({ ...current, [decision.id]: { ...answer, selected: next } }));
                  }}>{option.text}</button>
                );
              })
            )}
          </section>
        );
      })}
      <button className="btn primary" type="button" disabled={scored.current && result !== null} onClick={() => {
        if (scored.current) return;
        scored.current = true;
        const scoredResult = scoreScenario(scenario.decisions, scenario.decisions.map((decision) => {
          const answer = ensure(decision);
          return { decisionId: decision.id, selected: answer.selected, ordered: answer.ordered };
        }));
        setResult(scoredResult);
        dispatch({
          type: "save-scenario",
          attempt: { id: uid("sc"), scenarioId: scenario.id, at: new Date().toISOString(), responses: scoredResult.responses, points: scoredResult.points, maxPoints: scoredResult.maxPoints, percent: scoredResult.percent },
        });
      }}>{result ? "Scored" : "Score this design"}</button>
      {result ? (
        <section className="card stack">
          <h2>{result.points} / {result.maxPoints} points ({pct(result.percent, 0)})</h2>
          {result.responses.map((response) => (
            <div key={response.decisionId}>
              <strong>{response.decisionId}: {response.points}/{response.maxPoints}</strong>
              <ul>{response.feedback.map((line) => <li key={line}>{line}</li>)}</ul>
            </div>
          ))}
          <h3>Model answer</h3>
          <p>{scenario.modelAnswer}</p>
          <h3>Rubric the model was aiming at</h3>
          {scenario.decisions.map((decision) => (
            <div key={decision.id}>
              <strong>{decision.id}</strong>
              <ul>{Object.entries(decision.idealRubric).map(([key, value]) => <li key={key}><strong>{key}.</strong> {value}</li>)}</ul>
            </div>
          ))}
          <h3>When another design wins</h3>
          <ul>{scenario.alternatives.map((item) => <li key={item}>{item}</li>)}</ul>
          {scenario.sources.length > 0 ? (
            <>
              <h3>Sources</h3>
              <ul>{scenario.sources.map((source, index) => <li key={`${source.url}-${index}`}><a href={source.url}>{source.title}</a></li>)}</ul>
            </>
          ) : null}
        </section>
      ) : null}
      <NoteBox targetType="scenario" targetId={scenario.id} title={scenario.title} />
    </div>
  );
}

function OrderList({ ids, options, onChange }: { ids: string[]; options: { id: string; text: string }[]; onChange: (ids: string[]) => void }) {
  const move = (index: number, direction: -1 | 1) => {
    const next = [...ids];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    const current = next[index];
    const other = next[target];
    if (current === undefined || other === undefined) return;
    next[index] = other;
    next[target] = current;
    onChange(next);
  };
  return (
    <ol>
      {ids.map((id, index) => (
        <li key={id} className="cluster">
          <span>{options.find((option) => option.id === id)?.text}</span>
          <button className="btn" type="button" onClick={() => move(index, -1)}>Up</button>
          <button className="btn" type="button" onClick={() => move(index, 1)}>Down</button>
        </li>
      ))}
    </ol>
  );
}
