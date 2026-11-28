export type DomainId = "d1" | "d2" | "d3" | "d4" | "d5";

export type Difficulty = "foundational" | "intermediate" | "advanced" | "expert";

export type ScenarioLength = "short" | "medium" | "long";

export type QuestionType = "single" | "multi";

export type MasteryStatus =
  | "not_started"
  | "learning"
  | "practicing"
  | "needs_revision"
  | "proficient"
  | "mastered";

export type TradeoffDimension =
  | "cost"
  | "performance"
  | "security"
  | "resilience"
  | "operations"
  | "complexity";

export type ContentStatus = "reviewed" | "needs-review";

export interface SourceRef {
  title: string;
  url: string;
  verified?: string;
  kind?: "official-exam-guide" | "official-service-doc" | "supplemental";
  note?: string;
}

export interface Skill {
  id: string;
  domainId: DomainId;
  taskId: string;
  statement: string;
  prerequisites: string[];
  minutes: number;
}

export interface Task {
  id: string;
  domainId: DomainId;
  name: string;
  skills: Skill[];
}

export interface Domain {
  id: DomainId;
  number: number;
  name: string;
  weight: number;
  officialUrl: string;
  summary: string;
  tasks: Task[];
}

export interface Option {
  id: string;
  text: string;
  correct: boolean;
  why: string;
}

export interface ScenarioCheck {
  stem: string;
  difficulty: Difficulty;
  scenarioLength: ScenarioLength;
  options: Option[];
  rationale: string;
  decisiveClues: string[];
  services: string[];
  estimatedMinutes: number;
}

export interface Lesson {
  skillId: string;
  minutes: number;
  services: string[];
  needToKnow: string;
  whyItMatters: string;
  howItWorks: string[];
  deeper: string;
  whenToChoose: string[];
  whenNotToChoose: string[];
  alternatives: { name: string; note: string }[];
  tradeoffs: { dimension: TradeoffDimension; note: string }[];
  referenceFlow: { step: string; detail: string }[];
  scenario: { context: string; recommendation: string };
  traps: string[];
  takeaways: string[];
  sources: SourceRef[];
  contentStatus: ContentStatus;
  lastReviewed: string;
  depth: "complete" | "overview";
  scenarioCheck: ScenarioCheck;
}

export interface Question {
  id: string;
  primarySkillId: string;
  skillIds: string[];
  primaryDomainId: DomainId;
  domainIds: DomainId[];
  taskIds: string[];
  type: QuestionType;
  difficulty: Difficulty;
  scenarioLength: ScenarioLength;
  scenarioHeavy: boolean;
  crossDomain: boolean;
  caseStudyId: string | null;
  caseStudyTitle: string | null;
  caseStudyBrief: string | null;
  stem: string;
  selectCount: number;
  options: Option[];
  rationale: string;
  decisiveClues: string[];
  services: string[];
  sources: SourceRef[];
  estimatedMinutes: number;
  tags: string[];
  version: number;
  explanationVersion: number;
  verificationStatus: ContentStatus;
  lastReviewed: string;
  contentKind: "original-practice";
  origin: "bank" | "lesson-scenario-check";
}

export interface Flashcard {
  id: string;
  skillIds: string[];
  domainIds: DomainId[];
  front: string;
  back: string;
  tags: string[];
  kind: "concept" | "comparison" | "decision-rule" | "exam-trap" | "limit";
  services: string[];
}

export type ExerciseType =
  | "select-service"
  | "order-flow"
  | "network"
  | "identity"
  | "encryption"
  | "data-store"
  | "event-pattern"
  | "dr-strategy"
  | "find-flaw"
  | "reduce-cost"
  | "deployment"
  | "observability"
  | "ai-workflow"
  | "migration"
  | "reject-design";

export interface RubricNotes {
  requirementCoverage: string;
  technicalCorrectness: string;
  security: string;
  resilience: string;
  performance: string;
  cost: string;
  operations: string;
  tradeoffReasoning: string;
}

export interface ScenarioOption {
  id: string;
  text: string;
  correct: boolean;
  points: number;
  feedback: string;
}

export interface ScenarioDecision {
  id: string;
  exerciseType: ExerciseType;
  prompt: string;
  selection: "single" | "multi" | "order";
  selectCount: number;
  maxPoints: number;
  idealRubric: RubricNotes;
  options: ScenarioOption[];
  correctOrder?: string[];
}

export interface ArchitectureScenario {
  id: string;
  title: string;
  industry: string;
  domainIds: DomainId[];
  skillIds: string[];
  minutes: number;
  difficulty: Difficulty;
  company: string;
  context: string;
  existingArchitecture: string;
  painPoints: string[];
  requirements: {
    functional: string[];
    nonFunctional: string[];
    security: string[];
    cost: string[];
    operations: string[];
    constraints: string[];
    exclusions: string[];
  };
  diagram: {
    summary: string;
    nodes: { id: string; label: string; detail: string }[];
    edges: { from: string; to: string; label: string }[];
  };
  decisions: ScenarioDecision[];
  modelAnswer: string;
  alternatives: string[];
  sources: SourceRef[];
}

export type ServiceScope = "in-scope" | "named-in-task" | "out-of-scope" | "c02-removed";

export interface ServiceEntry {
  id: string;
  name: string;
  aliases: string[];
  category: string;
  scope: ServiceScope;
  scopeNote?: string;
  domainIds: DomainId[];
  skillIds: string[];
  summary: string;
  whenToUse: string[];
  whenNotToUse: string[];
  limitations: string[];
  integrations: string[];
  security: string[];
  costDrivers: string[];
  resilience: string[];
  examTraps: string[];
  sources: SourceRef[];
  depth: "deep" | "overview";
  contentStatus: ContentStatus;
  lastReviewed: string;
}

export interface ComparisonRow {
  aspect: string;
  values: string[];
}

export interface Comparison {
  id: string;
  title: string;
  services: string[];
  summary: string;
  boundary: string;
  rows: ComparisonRow[];
  examWording: { service: string; wording: string }[];
  skillIds: string[];
  sources: SourceRef[];
}

export interface Pattern {
  id: string;
  name: string;
  summary: string;
  chooseWhen: string[];
  avoidWhen: string[];
  flow: { step: string; detail: string }[];
  tradeoffs: string;
  skillIds: string[];
  services: string[];
  sources: SourceRef[];
}

export interface GlossaryEntry {
  id: string;
  term: string;
  aliases: string[];
  definition: string;
  example: string;
  skillIds: string[];
}

export interface QuestionAttempt {
  id: string;
  questionId: string;
  skillIds: string[];
  domainIds: DomainId[];
  selected: string[];
  correct: boolean;
  confidence?: number;
  elapsedSeconds?: number;
  at: string;
  mode: "practice" | "exam" | "lesson" | "diagnostic";
  sessionId: string;
  firstAttempt: boolean;
  scenarioHeavy: boolean;
}

export interface PracticeResponse {
  selected: string[];
  confidence?: number;
  flagged?: boolean;
  revealed?: boolean;
  correct?: boolean;
  shownAt?: string;
  answeredAt?: string;
  /** Seconds this question was on screen. Accumulated when the learner leaves it. */
  elapsedSeconds?: number;
}

export interface PracticeSession {
  id: string;
  mode: "quick" | "domain" | "skill" | "mixed" | "adaptive" | "review" | "lesson" | "diagnostic";
  label: string;
  timed: boolean;
  durationSeconds?: number;
  questionIds: string[];
  optionOrder: Record<string, string[]>;
  startedAt: string;
  submittedAt?: string;
  currentIndex: number;
  responses: Record<string, PracticeResponse>;
  revealMode: "each" | "end";
  /** When the current question became visible. Used to measure time on the item. */
  focusStartedAt?: string;
}

export interface ExamSession {
  id: string;
  questionIds: string[];
  optionOrder: Record<string, string[]>;
  startedAt: string;
  durationSeconds: number;
  currentIndex: number;
  responses: Record<string, PracticeResponse>;
  submittedAt?: string;
  focusStartedAt?: string;
}

export interface DomainScore {
  domainId: DomainId;
  correct: number;
  total: number;
  percent: number;
}

export interface ExamAttempt {
  id: string;
  startedAt: string;
  submittedAt: string;
  durationSeconds: number;
  questionIds: string[];
  optionOrder: Record<string, string[]>;
  responses: Record<string, PracticeResponse>;
  correct: number;
  total: number;
  percent: number;
  byDomain: DomainScore[];
  elapsedByQuestion: Record<string, number>;
}

export interface ScenarioResponse {
  decisionId: string;
  selected: string[];
  ordered?: string[];
  points: number;
  maxPoints: number;
  feedback: string[];
}

export interface ScenarioAttempt {
  id: string;
  scenarioId: string;
  at: string;
  responses: ScenarioResponse[];
  points: number;
  maxPoints: number;
  percent: number;
}

export interface CardSrs {
  cardId: string;
  ease: number;
  intervalDays: number;
  dueAt: string;
  reps: number;
  lapses: number;
  lastGrade?: "know" | "almost" | "again";
  lastAt?: string;
}

export interface Note {
  id: string;
  targetType: "skill" | "question" | "service" | "scenario" | "glossary" | "free";
  targetId: string;
  title: string;
  body: string;
  updatedAt: string;
}

export interface Bookmark {
  id: string;
  targetType: "skill" | "question" | "service" | "pattern" | "scenario" | "flashcard" | "glossary";
  targetId: string;
  createdAt: string;
}

export interface QuestionReport {
  id: string;
  questionId: string;
  category: "accuracy" | "ambiguity" | "typo" | "other";
  detail: string;
  createdAt: string;
}

export interface DiagnosticResult {
  completedAt: string;
  sessionId: string;
  weakDomainIds: DomainId[];
  correct: number;
  total: number;
}

export interface Preferences {
  theme: "light" | "dark" | "system";
  fontScale: "sm" | "md" | "lg";
  reducedMotion: boolean;
  studyPlanWeeks: 2 | 4 | 6 | 8 | 12 | "custom";
  customWeeks: number;
  dailyMinutes: number;
  timerWarningMinutes: number;
  showConfidencePrompt: boolean;
  examShortcuts: boolean;
  sound: boolean;
  haptics: boolean;
}

export interface LessonProgress {
  openedAt?: string;
  completedAt?: string;
  skippedAt?: string;
}

export interface LearnerState {
  version: 1;
  preferences: Preferences;
  lessonProgress: Record<string, LessonProgress>;
  attempts: QuestionAttempt[];
  practice: PracticeSession | null;
  exam: ExamSession | null;
  exams: ExamAttempt[];
  scenarios: ScenarioAttempt[];
  cards: Record<string, CardSrs>;
  customDecks: { id: string; name: string; cardIds: string[] }[];
  personalCards: Flashcard[];
  bookmarks: Bookmark[];
  notes: Note[];
  revisionQueue: string[];
  flaggedQuestionIds: string[];
  serviceMarks: Record<string, "learned" | "revise">;
  patternMarks: Record<string, "learned" | "revise">;
  diagnostic: DiagnosticResult | null;
  reports: QuestionReport[];
  lastSkillId?: string;
  lastScenarioId?: string;
}

export const STATE_VERSION = 1 as const;

export const MASTERY_RULES = {
  practicingMinAttempts: 3,
  proficientMinAttempts: 5,
  masteredMinAttempts: 8,
  revisionAccuracyBelow: 0.5,
  proficientAccuracy: 0.8,
  masteredAccuracy: 0.85,
  masteredMinSessions: 2,
  recentWindow: 3,
  recentMissesForRevision: 2,
  description:
    "A skill starts as Not started. Opening or completing the lesson, or answering fewer than 3 distinct questions, sets Learning. Three or more distinct questions move it to Practicing. Accuracy under 50% after 3 questions, or 2 misses in the last 3 attempts, sets Needs revision. Proficient requires at least 5 distinct questions and 80% accuracy on first attempts, and it is blocked while the skill needs revision. Mastered requires at least 8 distinct questions, 85% first-attempt accuracy, at least one correct scenario-style question, and attempts on at least two different local dates. One correct answer never marks a skill mastered.",
};
