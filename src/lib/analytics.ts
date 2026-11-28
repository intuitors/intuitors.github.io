import type { PracticeResponse, Question } from "../types";
import { gradeSelection } from "./scoring";

export interface EvidenceAttempt {
  questionId: string;
  correct: boolean;
  firstAttempt: boolean;
  at: string;
  confidence?: number;
  elapsedSeconds?: number;
  selected: string[];
}

export interface DayAccuracy {
  day: string;
  firstCorrect: number;
  firstTotal: number;
  repeatCorrect: number;
  repeatTotal: number;
}

export function splitAttempts(attempts: readonly EvidenceAttempt[]) {
  const first = attempts.filter((attempt) => attempt.firstAttempt);
  const repeat = attempts.filter((attempt) => !attempt.firstAttempt);
  const rate = (items: EvidenceAttempt[]) => (items.length === 0 ? null : items.filter((attempt) => attempt.correct).length / items.length);
  return {
    firstTotal: first.length,
    firstCorrect: first.filter((attempt) => attempt.correct).length,
    firstRate: rate(first),
    repeatTotal: repeat.length,
    repeatCorrect: repeat.filter((attempt) => attempt.correct).length,
    repeatRate: rate(repeat),
  };
}

export function accuracyByDay(attempts: readonly EvidenceAttempt[]): DayAccuracy[] {
  const days = new Map<string, DayAccuracy>();
  for (const attempt of attempts) {
    const day = attempt.at.slice(0, 10);
    const bucket = days.get(day) ?? { day, firstCorrect: 0, firstTotal: 0, repeatCorrect: 0, repeatTotal: 0 };
    if (attempt.firstAttempt) {
      bucket.firstTotal += 1;
      if (attempt.correct) bucket.firstCorrect += 1;
    } else {
      bucket.repeatTotal += 1;
      if (attempt.correct) bucket.repeatCorrect += 1;
    }
    days.set(day, bucket);
  }
  return [...days.values()].sort((a, b) => a.day.localeCompare(b.day));
}

export function responseTimeSummary(attempts: readonly EvidenceAttempt[]) {
  const samples = attempts.map((attempt) => attempt.elapsedSeconds).filter((value): value is number => typeof value === "number" && value > 0);
  const totalSeconds = samples.reduce((sum, value) => sum + value, 0);
  return { samples: samples.length, totalSeconds, averageSeconds: samples.length ? totalSeconds / samples.length : null };
}

export function confidenceCalibration(attempts: readonly { confidence?: number; correct: boolean }[]) {
  return [1, 2, 3, 4, 5].map((level) => {
    const bucket = attempts.filter((attempt) => attempt.confidence === level);
    const correct = bucket.filter((attempt) => attempt.correct).length;
    return { level, total: bucket.length, correct, rate: bucket.length ? correct / bucket.length : null };
  });
}

export function distractorPatterns(
  attempts: readonly EvidenceAttempt[],
  label: (questionId: string, optionId: string) => string | null,
) {
  const counts = new Map<string, number>();
  for (const attempt of attempts) {
    if (attempt.correct) continue;
    for (const optionId of attempt.selected) {
      const text = label(attempt.questionId, optionId);
      if (!text) continue;
      const key = text.replace(/\s+/g, " ").trim().slice(0, 140);
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .filter(([, count]) => count > 1)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 8)
    .map(([text, count]) => ({ text, count }));
}

export function skillTally(questions: readonly Question[], responses: Record<string, PracticeResponse | undefined>) {
  const map = new Map<string, { skillId: string; correct: number; total: number }>();
  for (const question of questions) {
    const bucket = map.get(question.primarySkillId) ?? { skillId: question.primarySkillId, correct: 0, total: 0 };
    bucket.total += 1;
    if (gradeSelection(question, responses[question.id]?.selected ?? []).correct) bucket.correct += 1;
    map.set(question.primarySkillId, bucket);
  }
  return [...map.values()];
}

export function questionTimings(questionIds: readonly string[], elapsed: Record<string, number> | undefined) {
  const rows = questionIds.map((id, index) => ({ index, id, seconds: elapsed?.[id] ?? 0 }));
  const seenRows = rows.filter((row) => row.seconds > 0);
  return {
    rows,
    seen: seenRows.length,
    unseen: rows.length - seenRows.length,
    averageSeconds: seenRows.length ? seenRows.reduce((sum, row) => sum + row.seconds, 0) / seenRows.length : null,
  };
}

export function examCalibration(questions: readonly Question[], responses: Record<string, PracticeResponse | undefined>) {
  return confidenceCalibration(questions.map((question) => ({
    confidence: responses[question.id]?.confidence,
    correct: gradeSelection(question, responses[question.id]?.selected ?? []).correct,
  })));
}
