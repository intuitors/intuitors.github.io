import type { Question } from "../types";
import { SKILL_BY_ID } from "./blueprint";
import { LESSONS } from "./lessons";

const questionModules = import.meta.glob("./questions/*.json", { eager: true }) as Record<string, { default: Omit<Question, "origin">[] }>;

export const BANK_QUESTIONS: Question[] = Object.keys(questionModules)
  .sort()
  .flatMap((key) => questionModules[key]?.default ?? [])
  .map((question) => ({
    ...question,
    origin: "bank" as const,
  }));

export const LESSON_CHECK_QUESTIONS: Question[] = LESSONS.flatMap((lesson) => {
  const skill = SKILL_BY_ID.get(lesson.skillId);
  if (!skill || !lesson.scenarioCheck) return [];
  const check = lesson.scenarioCheck;
  return [
    {
      id: `q-apply-${lesson.skillId}`,
      primarySkillId: lesson.skillId,
      skillIds: [lesson.skillId],
      primaryDomainId: skill.domainId,
      domainIds: [skill.domainId],
      taskIds: [skill.taskId],
      type: "single" as const,
      difficulty: check.difficulty,
      scenarioLength: check.scenarioLength,
      scenarioHeavy: true,
      crossDomain: false,
      caseStudyId: null,
      caseStudyTitle: null,
      caseStudyBrief: null,
      stem: check.stem,
      selectCount: 1,
      options: check.options,
      rationale: check.rationale,
      decisiveClues: check.decisiveClues ?? [],
      services: check.services ?? [],
      sources: lesson.sources ?? [],
      estimatedMinutes: check.estimatedMinutes ?? 3,
      tags: ["lesson-check", "scenario"],
      version: 1,
      explanationVersion: 1,
      verificationStatus: lesson.contentStatus,
      lastReviewed: lesson.lastReviewed,
      contentKind: "original-practice" as const,
      origin: "lesson-scenario-check" as const,
    },
  ];
});

export const QUESTIONS: Question[] = [...BANK_QUESTIONS, ...LESSON_CHECK_QUESTIONS];
export const QUESTION_BY_ID = new Map(QUESTIONS.map((question) => [question.id, question]));

export function questionsForSkill(skillId: string): Question[] {
  const checks = LESSON_CHECK_QUESTIONS.filter((question) => question.primarySkillId === skillId);
  const bank = BANK_QUESTIONS.filter((question) => question.skillIds.includes(skillId));
  return [...checks, ...bank];
}
