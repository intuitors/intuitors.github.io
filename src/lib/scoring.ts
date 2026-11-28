import type { Option, Question } from "../types";

export interface Grade {
  correct: boolean;
  selected: string[];
  correctIds: string[];
  missing: string[];
  extra: string[];
}

export function correctOptionIds(options: readonly Option[]): string[] {
  return options.filter((option) => option.correct).map((option) => option.id);
}

/** Multiple-response credit requires every correct option and no incorrect option. */
export function gradeSelection(question: Pick<Question, "options" | "selectCount" | "type">, selected: readonly string[]): Grade {
  const correctIds = correctOptionIds(question.options);
  const selectedSet = new Set(selected);
  const correctSet = new Set(correctIds);
  const missing = correctIds.filter((id) => !selectedSet.has(id));
  const extra = selected.filter((id) => !correctSet.has(id));
  const correct = missing.length === 0 && extra.length === 0 && selected.length === correctIds.length;
  return { correct, selected: [...selected], correctIds, missing, extra };
}

export function isAnswerComplete(question: Pick<Question, "type" | "selectCount">, selectedCount: number): boolean {
  if (question.type === "single") return selectedCount === 1;
  return selectedCount === question.selectCount;
}
