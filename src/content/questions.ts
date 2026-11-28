import type { Question } from "../types";
import { LESSON_CHECK_QUESTIONS } from "./lessonChecks";

const questionModules = import.meta.glob("./questions/*.json", { eager: true }) as Record<string, { default: Omit<Question, "origin">[] }>;

export const BANK_QUESTIONS: Question[] = Object.keys(questionModules)
  .sort()
  .flatMap((key) => questionModules[key]?.default ?? [])
  .map((question) => ({
    ...question,
    origin: "bank" as const,
  }));

export { LESSON_CHECK_QUESTIONS } from "./lessonChecks";

export const QUESTIONS: Question[] = [...BANK_QUESTIONS, ...LESSON_CHECK_QUESTIONS];
export const QUESTION_BY_ID = new Map(QUESTIONS.map((question) => [question.id, question]));

export function questionsForSkill(skillId: string): Question[] {
  const checks = LESSON_CHECK_QUESTIONS.filter((question) => question.primarySkillId === skillId);
  const bank = BANK_QUESTIONS.filter((question) => question.skillIds.includes(skillId));
  return [...checks, ...bank];
}
