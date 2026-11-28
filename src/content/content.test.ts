import { describe, expect, it } from "vitest";
import { SKILL_BY_ID } from "./blueprint";
import { COMPARISONS } from "./comparisons";
import { LESSON_CHECK_QUESTIONS } from "./lessonChecks";
import lessonIndex from "./lessonIndex.json";
import { LESSONS } from "./lessons";
import { SCENARIO_MINUTES } from "./scenarioMinutes";
import { SCENARIOS } from "./scenarios";
import { validateContent } from "./validate";
import type { Question } from "../types";

describe("content catalogue", () => {
  it("has no structural errors", () => {
    const issues = validateContent();
    expect(issues.map((issue) => `${issue.level}: ${issue.message}`)).toEqual([]);
  });

  it("gives every comparison column one value", () => {
    const mismatches = COMPARISONS.flatMap((comparison) =>
      comparison.rows
        .filter((row) => row.values.length !== comparison.services.length)
        .map((row) => `${comparison.id}: ${row.aspect} has ${row.values.length} values for ${comparison.services.length} services`),
    );
    expect(mismatches).toEqual([]);
  });

  it("keeps extracted lesson checks equal to the lesson catalogue", () => {
    const expected: Question[] = LESSONS.flatMap((lesson) => {
      const skill = SKILL_BY_ID.get(lesson.skillId);
      if (!skill || !lesson.scenarioCheck) return [];
      const check = lesson.scenarioCheck;
      return [{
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
      }];
    });
    expect(LESSON_CHECK_QUESTIONS).toEqual(expected);
    const rows = lessonIndex as { skillId: string; minutes: number; services: string[] }[];
    expect(rows.map((row) => row.skillId)).toEqual(LESSONS.map((lesson) => lesson.skillId));
    for (const lesson of LESSONS) {
      const row = rows.find((item) => item.skillId === lesson.skillId);
      expect(row?.minutes).toBe(lesson.minutes);
      expect(row?.services).toEqual(lesson.services);
      expect(lesson.skillId.startsWith(`${lesson.skillId.split(".")[0]}.`)).toBe(true);
    }
  });

  it("keeps scenario minutes aligned with the scenario catalogue", () => {
    expect(Object.keys(SCENARIO_MINUTES).sort()).toEqual(SCENARIOS.map((scenario) => scenario.id).sort());
    for (const scenario of SCENARIOS) {
      expect(SCENARIO_MINUTES[scenario.id]).toBe(scenario.minutes);
    }
  });
});
