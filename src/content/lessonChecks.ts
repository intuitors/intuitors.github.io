import type { ContentStatus, Question, ScenarioLength, Difficulty, Option, SourceRef } from "../types";
import { SKILL_BY_ID } from "./blueprint";
import storedChecks from "./lessonChecks.json";

interface StoredLessonCheck {
  skillId: string;
  difficulty: Difficulty;
  scenarioLength: ScenarioLength;
  stem: string;
  options: Option[];
  rationale: string;
  decisiveClues: string[];
  services: string[];
  estimatedMinutes: number;
  sources: SourceRef[];
  contentStatus: ContentStatus;
  lastReviewed: string;
}

export const LESSON_CHECK_QUESTIONS: Question[] = (storedChecks as StoredLessonCheck[]).flatMap((check) => {
  const skill = SKILL_BY_ID.get(check.skillId);
  if (!skill) return [];
  return [
    {
      id: `q-apply-${check.skillId}`,
      primarySkillId: check.skillId,
      skillIds: [check.skillId],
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
      decisiveClues: check.decisiveClues,
      services: check.services,
      sources: check.sources,
      estimatedMinutes: check.estimatedMinutes,
      tags: ["lesson-check", "scenario"],
      version: 1,
      explanationVersion: 1,
      verificationStatus: check.contentStatus,
      lastReviewed: check.lastReviewed,
      contentKind: "original-practice" as const,
      origin: "lesson-scenario-check" as const,
    },
  ];
});
