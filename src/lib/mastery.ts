import { MASTERY_RULES, type MasteryStatus, type QuestionAttempt } from "../types";
import { localDate } from "./dates";

export interface MasteryInput {
  lessonOpened: boolean;
  lessonCompleted: boolean;
  skipped: boolean;
  attempts: QuestionAttempt[];
}

export interface MasteryResult {
  status: MasteryStatus;
  distinctQuestions: number;
  firstAttemptAccuracy: number | null;
  reason: string;
}

export function masteryForSkill(input: MasteryInput): MasteryResult {
  const firstByQuestion = new Map<string, QuestionAttempt>();
  const ordered = [...input.attempts].sort((a, b) => a.at.localeCompare(b.at));
  for (const attempt of ordered) {
    if (!firstByQuestion.has(attempt.questionId)) firstByQuestion.set(attempt.questionId, attempt);
  }
  const firstAttempts = [...firstByQuestion.values()];
  const distinctQuestions = firstAttempts.length;
  const firstCorrect = firstAttempts.filter((attempt) => attempt.correct).length;
  const firstAttemptAccuracy = distinctQuestions === 0 ? null : firstCorrect / distinctQuestions;
  const recent = ordered.slice(-MASTERY_RULES.recentWindow);
  const recentMisses = recent.filter((attempt) => !attempt.correct).length;
  const sessions = new Set(ordered.map((attempt) => localDate(attempt.at))).size;
  const scenarioCorrect = firstAttempts.some((attempt) => attempt.scenarioHeavy && attempt.correct);

  const needsRevision =
    (distinctQuestions >= MASTERY_RULES.practicingMinAttempts &&
      firstAttemptAccuracy !== null &&
      firstAttemptAccuracy < MASTERY_RULES.revisionAccuracyBelow) ||
    (recent.length >= MASTERY_RULES.recentWindow && recentMisses >= MASTERY_RULES.recentMissesForRevision);

  if (distinctQuestions === 0 && !input.lessonOpened && !input.lessonCompleted && !input.skipped) {
    return { status: "not_started", distinctQuestions, firstAttemptAccuracy, reason: "No lesson activity and no answers yet." };
  }

  if (
    !needsRevision &&
    distinctQuestions >= MASTERY_RULES.masteredMinAttempts &&
    firstAttemptAccuracy !== null &&
    firstAttemptAccuracy >= MASTERY_RULES.masteredAccuracy &&
    sessions >= MASTERY_RULES.masteredMinSessions &&
    scenarioCorrect
  ) {
    return {
      status: "mastered",
      distinctQuestions,
      firstAttemptAccuracy,
      reason: "Sustained first-attempt accuracy across sessions, including a scenario-style question.",
    };
  }

  if (
    !needsRevision &&
    distinctQuestions >= MASTERY_RULES.proficientMinAttempts &&
    firstAttemptAccuracy !== null &&
    firstAttemptAccuracy >= MASTERY_RULES.proficientAccuracy
  ) {
    return {
      status: "proficient",
      distinctQuestions,
      firstAttemptAccuracy,
      reason: "At least 5 distinct questions and 80% first-attempt accuracy.",
    };
  }

  if (needsRevision && distinctQuestions >= MASTERY_RULES.practicingMinAttempts) {
    return {
      status: "needs_revision",
      distinctQuestions,
      firstAttemptAccuracy,
      reason: "Accuracy is below 50%, or two of the last three attempts were misses.",
    };
  }

  if (distinctQuestions >= MASTERY_RULES.practicingMinAttempts) {
    return {
      status: "practicing",
      distinctQuestions,
      firstAttemptAccuracy,
      reason: "Practice is underway and accuracy is not yet at the proficient bar.",
    };
  }

  return {
    status: "learning",
    distinctQuestions,
    firstAttemptAccuracy,
    reason: input.skipped
      ? "Skipped after a demonstrated check. More practice is still required before proficient."
      : "The lesson has been opened or only a few questions have been answered.",
  };
}

export function canSkipSkill(scenarioCheckCorrect: boolean, status: MasteryStatus): { ok: boolean; reason: string } {
  if (status === "proficient" || status === "mastered") {
    return { ok: true, reason: "Practice already shows proficient performance." };
  }
  if (scenarioCheckCorrect) {
    return { ok: true, reason: "The lesson scenario check was answered correctly." };
  }
  return {
    ok: false,
    reason: "Answer the lesson scenario check correctly, or reach Proficient, before skipping.",
  };
}

export const MASTERY_LABEL: Record<MasteryStatus, string> = {
  not_started: "Not started",
  learning: "Learning",
  practicing: "Practicing",
  needs_revision: "Needs revision",
  proficient: "Proficient",
  mastered: "Mastered",
};
