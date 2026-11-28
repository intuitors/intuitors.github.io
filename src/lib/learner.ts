import type {
  Bookmark,
  CardSrs,
  DomainId,
  ExamAttempt,
  ExamSession,
  Flashcard,
  LearnerState,
  Note,
  PracticeResponse,
  PracticeSession,
  Preferences,
  Question,
  QuestionAttempt,
  QuestionReport,
  ScenarioAttempt,
} from "../types";
import { STATE_VERSION } from "../types";
import { gradeSelection } from "./scoring";
import { reviewCard } from "./srs";
import type { CardGrade } from "./srs";

export const STORAGE_KEY = "sap-c03-learner-v1";

export function defaultPreferences(): Preferences {
  return {
    theme: "system",
    fontScale: "md",
    reducedMotion: false,
    studyPlanWeeks: 8,
    customWeeks: 10,
    dailyMinutes: 45,
    timerWarningMinutes: 10,
    showConfidencePrompt: true,
    examShortcuts: true,
    sound: false,
    haptics: false,
  };
}

export function defaultState(): LearnerState {
  return {
    version: STATE_VERSION,
    preferences: defaultPreferences(),
    lessonProgress: {},
    attempts: [],
    practice: null,
    exam: null,
    exams: [],
    scenarios: [],
    cards: {},
    customDecks: [],
    personalCards: [],
    bookmarks: [],
    notes: [],
    revisionQueue: [],
    flaggedQuestionIds: [],
    serviceMarks: {},
    patternMarks: {},
    diagnostic: null,
    reports: [],
  };
}

export function uid(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}-${Date.now().toString(36)}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export function parseImport(raw: string): { ok: true; state: LearnerState } | { ok: false; error: string } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "The file is not valid JSON." };
  }
  if (!isRecord(parsed) || parsed.version !== 1) {
    return { ok: false, error: "This file is not a version 1 SAP-C03 learner export." };
  }
  const base = defaultState();
  const preferences = isRecord(parsed.preferences) ? { ...base.preferences, ...parsed.preferences } : base.preferences;
  return {
    ok: true,
    state: {
      ...base,
      ...parsed,
      version: 1,
      preferences: preferences as Preferences,
    } as LearnerState,
  };
}

export function loadState(storage: Pick<Storage, "getItem"> | null): LearnerState {
  if (!storage) return defaultState();
  const raw = storage.getItem(STORAGE_KEY);
  if (!raw) return defaultState();
  const parsed = parseImport(raw);
  return parsed.ok ? parsed.state : defaultState();
}

export function saveState(storage: Pick<Storage, "setItem"> | null, state: LearnerState): string | null {
  if (!storage) return null;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch {
    return "Progress could not be saved. Browser storage may be full.";
  }
}

export type Action =
  | { type: "preferences"; patch: Partial<Preferences> }
  | { type: "open-lesson"; skillId: string; at: string }
  | { type: "complete-lesson"; skillId: string; at: string }
  | { type: "skip-lesson"; skillId: string; at: string }
  | { type: "toggle-bookmark"; bookmark: Omit<Bookmark, "createdAt">; at: string }
  | { type: "save-note"; note: Note }
  | { type: "delete-note"; id: string }
  | { type: "start-practice"; session: PracticeSession }
  | { type: "patch-practice"; patch: Partial<PracticeSession> }
  | { type: "answer-practice"; question: Question; selected: string[]; confidence?: number; at: string; mode: QuestionAttempt["mode"] }
  | { type: "record-attempt"; question: Question; selected: string[]; confidence?: number; at: string; mode: QuestionAttempt["mode"]; elapsedSeconds?: number }
  | { type: "navigate-practice"; index: number; at: string }
  | { type: "submit-practice"; at: string; questions: Question[] }
  | { type: "clear-practice" }
  | { type: "start-exam"; session: ExamSession }
  | { type: "patch-exam"; patch: Partial<ExamSession> }
  | { type: "answer-exam"; questionId: string; selected: string[]; at: string }
  | { type: "flag-exam"; questionId: string }
  | { type: "navigate-exam"; index: number; at: string }
  | { type: "submit-exam"; questions: Question[]; at: string }
  | { type: "grade-card"; cardId: string; grade: CardGrade; at: string }
  | { type: "add-deck"; name: string }
  | { type: "add-to-deck"; deckId: string; cardId: string }
  | { type: "add-personal-card"; card: Flashcard }
  | { type: "toggle-revision"; questionId: string }
  | { type: "toggle-flag"; questionId: string }
  | { type: "mark-service"; serviceId: string; mark: "learned" | "revise" | "clear" }
  | { type: "mark-pattern"; patternId: string; mark: "learned" | "revise" | "clear" }
  | { type: "save-scenario"; attempt: ScenarioAttempt }
  | { type: "save-diagnostic"; correct: number; total: number; weakDomainIds: DomainId[]; at: string; sessionId: string }
  | { type: "report"; report: QuestionReport }
  | { type: "remember"; skillId?: string; scenarioId?: string }
  | { type: "import"; state: LearnerState }
  | { type: "reset" };

function dwellSeconds(from: string, to: string): number {
  const delta = new Date(to).getTime() - new Date(from).getTime();
  if (!Number.isFinite(delta)) return 0;
  return Math.max(0, Math.round(delta / 1000));
}

function accrueFocus<T extends { questionIds: string[]; currentIndex: number; responses: Record<string, PracticeResponse>; focusStartedAt?: string; startedAt: string }>(
  session: T,
  at: string,
): T {
  const id = session.questionIds[session.currentIndex];
  if (!id) return { ...session, focusStartedAt: at };
  const response = session.responses[id] ?? { selected: [] };
  const elapsedSeconds = (response.elapsedSeconds ?? 0) + dwellSeconds(session.focusStartedAt ?? session.startedAt, at);
  return {
    ...session,
    focusStartedAt: at,
    responses: { ...session.responses, [id]: { ...response, elapsedSeconds } },
  };
}

function upsertAttempt(state: LearnerState, attempt: QuestionAttempt): LearnerState {
  const prior = state.attempts.some((item) => item.questionId === attempt.questionId);
  return { ...state, attempts: [...state.attempts, { ...attempt, firstAttempt: !prior }] };
}

export function reduceLearner(state: LearnerState, action: Action): LearnerState {
  switch (action.type) {
    case "preferences":
      return { ...state, preferences: { ...state.preferences, ...action.patch } };
    case "open-lesson": {
      const current = state.lessonProgress[action.skillId] ?? {};
      return {
        ...state,
        lastSkillId: action.skillId,
        lessonProgress: {
          ...state.lessonProgress,
          [action.skillId]: { ...current, openedAt: current.openedAt ?? action.at },
        },
      };
    }
    case "complete-lesson": {
      const current = state.lessonProgress[action.skillId] ?? {};
      return {
        ...state,
        lastSkillId: action.skillId,
        lessonProgress: {
          ...state.lessonProgress,
          [action.skillId]: { ...current, openedAt: current.openedAt ?? action.at, completedAt: action.at },
        },
      };
    }
    case "skip-lesson": {
      const current = state.lessonProgress[action.skillId] ?? {};
      return {
        ...state,
        lessonProgress: {
          ...state.lessonProgress,
          [action.skillId]: { ...current, skippedAt: action.at },
        },
      };
    }
    case "toggle-bookmark": {
      const id = `${action.bookmark.targetType}:${action.bookmark.targetId}`;
      const exists = state.bookmarks.some((item) => item.id === id);
      return {
        ...state,
        bookmarks: exists
          ? state.bookmarks.filter((item) => item.id !== id)
          : [...state.bookmarks, { ...action.bookmark, id, createdAt: action.at }],
      };
    }
    case "save-note":
      return {
        ...state,
        notes: state.notes.some((note) => note.id === action.note.id)
          ? state.notes.map((note) => (note.id === action.note.id ? action.note : note))
          : [action.note, ...state.notes],
      };
    case "delete-note":
      return { ...state, notes: state.notes.filter((note) => note.id !== action.id) };
    case "start-practice":
      return { ...state, practice: { ...action.session, focusStartedAt: action.session.focusStartedAt ?? action.session.startedAt } };
    case "patch-practice":
      return state.practice ? { ...state, practice: { ...state.practice, ...action.patch } } : state;
    case "navigate-practice":
      if (!state.practice) return state;
      return { ...state, practice: { ...accrueFocus(state.practice, action.at), currentIndex: action.index } };
    case "record-attempt": {
      const grade = gradeSelection(action.question, action.selected);
      const attempt: QuestionAttempt = {
        id: uid("att"),
        questionId: action.question.id,
        skillIds: action.question.skillIds,
        domainIds: action.question.domainIds,
        selected: action.selected,
        correct: grade.correct,
        confidence: action.confidence,
        elapsedSeconds: action.elapsedSeconds,
        at: action.at,
        mode: action.mode,
        sessionId: "direct",
        firstAttempt: false,
        scenarioHeavy: action.question.scenarioHeavy,
      };
      return upsertAttempt(state, attempt);
    }
    case "answer-practice": {
      if (!state.practice) return state;
      const prior = state.practice.responses[action.question.id];
      if (prior?.revealed && state.practice.revealMode === "each") return state;
      const practice = accrueFocus(state.practice, action.at);
      const grade = gradeSelection(action.question, action.selected);
      const response = practice.responses[action.question.id] ?? { selected: [] };
      const nextSession: PracticeSession = {
        ...practice,
        responses: {
          ...practice.responses,
          [action.question.id]: {
            ...response,
            selected: action.selected,
            confidence: action.confidence,
            revealed: practice.revealMode === "each" ? true : response.revealed,
            correct: grade.correct,
            answeredAt: action.at,
            shownAt: response.shownAt ?? action.at,
          },
        },
      };
      const attempt: QuestionAttempt = {
        id: uid("att"),
        questionId: action.question.id,
        skillIds: action.question.skillIds,
        domainIds: action.question.domainIds,
        selected: action.selected,
        correct: grade.correct,
        confidence: action.confidence,
        elapsedSeconds: response.elapsedSeconds ?? 0,
        at: action.at,
        mode: action.mode,
        sessionId: practice.id,
        firstAttempt: false,
        scenarioHeavy: action.question.scenarioHeavy,
      };
      return { ...upsertAttempt({ ...state, practice: nextSession }, attempt) };
    }
    case "submit-practice": {
      if (!state.practice || state.practice.submittedAt) return state;
      const practice = accrueFocus(state.practice, action.at);
      const recorded = new Set(state.attempts.filter((item) => item.sessionId === practice.id).map((item) => item.questionId));
      let next: LearnerState = { ...state, practice: { ...practice, submittedAt: action.at } };
      for (const question of action.questions) {
        if (!practice.questionIds.includes(question.id) || recorded.has(question.id)) continue;
        const response = practice.responses[question.id];
        const selected = response?.selected ?? [];
        const grade = gradeSelection(question, selected);
        recorded.add(question.id);
        next = upsertAttempt(next, {
          id: uid("att"),
          questionId: question.id,
          skillIds: question.skillIds,
          domainIds: question.domainIds,
          selected,
          correct: grade.correct,
          confidence: response?.confidence,
          elapsedSeconds: response?.elapsedSeconds ?? 0,
          at: action.at,
          mode: practice.mode === "diagnostic" ? "diagnostic" : "practice",
          sessionId: practice.id,
          firstAttempt: false,
          scenarioHeavy: question.scenarioHeavy,
        });
      }
      return next;
    }
    case "clear-practice":
      return { ...state, practice: null };
    case "start-exam":
      return { ...state, exam: { ...action.session, focusStartedAt: action.session.focusStartedAt ?? action.session.startedAt } };
    case "patch-exam":
      return state.exam ? { ...state, exam: { ...state.exam, ...action.patch } } : state;
    case "navigate-exam":
      if (!state.exam) return state;
      return { ...state, exam: { ...accrueFocus(state.exam, action.at), currentIndex: action.index } };
    case "answer-exam": {
      if (!state.exam) return state;
      const response = state.exam.responses[action.questionId] ?? { selected: [] };
      return {
        ...state,
        exam: {
          ...state.exam,
          responses: {
            ...state.exam.responses,
            [action.questionId]: { ...response, selected: action.selected, shownAt: response.shownAt ?? action.at },
          },
        },
      };
    }
    case "flag-exam": {
      if (!state.exam) return state;
      const response = state.exam.responses[action.questionId] ?? { selected: [] };
      const flagged = !response.flagged;
      const flaggedQuestionIds = flagged
        ? [...new Set([...state.flaggedQuestionIds, action.questionId])]
        : state.flaggedQuestionIds.filter((id) => id !== action.questionId);
      return {
        ...state,
        flaggedQuestionIds,
        exam: {
          ...state.exam,
          responses: {
            ...state.exam.responses,
            [action.questionId]: { ...response, flagged },
          },
        },
      };
    }
    case "submit-exam": {
      if (!state.exam) return state;
      if (state.exams.some((exam) => exam.id === state.exam?.id)) return { ...state, exam: null };
      const exam = accrueFocus(state.exam, action.at);
      const elapsedByQuestion: Record<string, number> = {};
      let correct = 0;
      const attempts: QuestionAttempt[] = [];
      for (const question of action.questions) {
        const response = exam.responses[question.id];
        const selected = response?.selected ?? [];
        const grade = gradeSelection(question, selected);
        if (grade.correct) correct += 1;
        elapsedByQuestion[question.id] = response?.elapsedSeconds ?? 0;
        attempts.push({
          id: uid("att"),
          questionId: question.id,
          skillIds: question.skillIds,
          domainIds: question.domainIds,
          selected,
          correct: grade.correct,
          confidence: response?.confidence,
          elapsedSeconds: elapsedByQuestion[question.id],
          at: action.at,
          mode: "exam",
          sessionId: state.exam.id,
          firstAttempt: false,
          scenarioHeavy: question.scenarioHeavy,
        });
      }
      const record: ExamAttempt = {
        id: state.exam.id,
        startedAt: state.exam.startedAt,
        submittedAt: action.at,
        durationSeconds: state.exam.durationSeconds,
        questionIds: state.exam.questionIds,
        optionOrder: exam.optionOrder,
        responses: exam.responses,
        correct,
        total: action.questions.length,
        percent: action.questions.length === 0 ? 0 : Math.round((correct / action.questions.length) * 1000) / 10,
        byDomain: (["d1", "d2", "d3", "d4", "d5"] as const).map((domainId) => {
          const subset = action.questions.filter((question) => question.primaryDomainId === domainId);
          const domainCorrect = subset.filter((question) => gradeSelection(question, exam.responses[question.id]?.selected ?? []).correct).length;
          return {
            domainId,
            correct: domainCorrect,
            total: subset.length,
            percent: subset.length === 0 ? 0 : Math.round((domainCorrect / subset.length) * 1000) / 10,
          };
        }),
        elapsedByQuestion,
      };
      let next: LearnerState = { ...state, exam: null, exams: [record, ...state.exams] };
      for (const attempt of attempts) next = upsertAttempt(next, attempt);
      return next;
    }
    case "grade-card": {
      const previous = state.cards[action.cardId];
      const next: CardSrs = { cardId: action.cardId, ...reviewCard(previous, action.grade, new Date(action.at)) };
      return { ...state, cards: { ...state.cards, [action.cardId]: next } };
    }
    case "add-deck":
      return { ...state, customDecks: [...state.customDecks, { id: uid("deck"), name: action.name, cardIds: [] }] };
    case "add-to-deck":
      return {
        ...state,
        customDecks: state.customDecks.map((deck) =>
          deck.id === action.deckId && !deck.cardIds.includes(action.cardId)
            ? { ...deck, cardIds: [...deck.cardIds, action.cardId] }
            : deck,
        ),
      };
    case "add-personal-card":
      if (state.personalCards.some((card) => card.id === action.card.id)) return state;
      return { ...state, personalCards: [...state.personalCards, action.card] };
    case "toggle-revision": {
      const exists = state.revisionQueue.includes(action.questionId);
      return {
        ...state,
        revisionQueue: exists
          ? state.revisionQueue.filter((id) => id !== action.questionId)
          : [...state.revisionQueue, action.questionId],
      };
    }
    case "toggle-flag": {
      const exists = state.flaggedQuestionIds.includes(action.questionId);
      return {
        ...state,
        flaggedQuestionIds: exists
          ? state.flaggedQuestionIds.filter((id) => id !== action.questionId)
          : [...state.flaggedQuestionIds, action.questionId],
      };
    }
    case "mark-service": {
      const serviceMarks = { ...state.serviceMarks };
      if (action.mark === "clear") delete serviceMarks[action.serviceId];
      else serviceMarks[action.serviceId] = action.mark;
      return { ...state, serviceMarks };
    }
    case "mark-pattern": {
      const patternMarks = { ...state.patternMarks };
      if (action.mark === "clear") delete patternMarks[action.patternId];
      else patternMarks[action.patternId] = action.mark;
      return { ...state, patternMarks };
    }
    case "save-scenario":
      return { ...state, lastScenarioId: action.attempt.scenarioId, scenarios: [action.attempt, ...state.scenarios] };
    case "save-diagnostic":
      return {
        ...state,
        diagnostic: {
          completedAt: action.at,
          sessionId: action.sessionId,
          weakDomainIds: action.weakDomainIds,
          correct: action.correct,
          total: action.total,
        },
      };
    case "report":
      return { ...state, reports: [action.report, ...state.reports] };
    case "remember":
      return { ...state, lastSkillId: action.skillId ?? state.lastSkillId, lastScenarioId: action.scenarioId ?? state.lastScenarioId };
    case "import":
      return action.state;
    case "reset":
      return defaultState();
    default:
      return state;
  }
}

export function attemptsCsv(state: LearnerState): string {
  const header = ["at", "questionId", "correct", "mode", "confidence", "elapsedSeconds", "skillIds", "firstAttempt"];
  const lines = state.attempts.map((attempt) =>
    [
      attempt.at,
      attempt.questionId,
      attempt.correct,
      attempt.mode,
      attempt.confidence ?? "",
      attempt.elapsedSeconds ?? "",
      attempt.skillIds.join("|"),
      attempt.firstAttempt,
    ].join(","),
  );
  return [header.join(","), ...lines].join("\n");
}
