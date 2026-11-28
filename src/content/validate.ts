import { ALL_SKILLS, DOMAINS, MOCK_DOMAIN_COUNTS } from "./blueprint";
import { BANK_QUESTIONS, FLASHCARDS, LESSONS, QUESTIONS, SCENARIOS } from "./index";
import type { DomainId, Question } from "../types";
import { gradeSelection } from "../lib/scoring";

export interface ContentIssue {
  level: "error" | "warn";
  message: string;
}

function correctCount(question: Question): number {
  return question.options.filter((option) => option.correct).length;
}

export function validateContent(): ContentIssue[] {
  const issues: ContentIssue[] = [];
  const lessonSkills = new Set(LESSONS.map((lesson) => lesson.skillId));
  for (const lesson of LESSONS) {
    if (!Array.isArray(lesson.tradeoffs)) {
      issues.push({ level: "error", message: `${lesson.skillId} tradeoffs is not a list` });
      continue;
    }
    for (const row of lesson.tradeoffs) {
      if (!row || typeof row.dimension !== "string" || typeof row.note !== "string") {
        issues.push({ level: "error", message: `${lesson.skillId} has a tradeoff without a dimension and a note` });
      }
    }
  }
  for (const skill of ALL_SKILLS) {
    if (!lessonSkills.has(skill.id)) issues.push({ level: "error", message: `Missing lesson for ${skill.id}` });
    const mapped = QUESTIONS.filter((question) => question.skillIds.includes(skill.id));
    if (mapped.length < 1) issues.push({ level: "error", message: `No assessment item for ${skill.id}` });
    if (mapped.length < 3) issues.push({ level: "warn", message: `${skill.id} has ${mapped.length} assessment items (target 3).` });
  }

  const officialSkills = new Set(ALL_SKILLS.map((skill) => skill.id));
  const officialTasks = new Set(DOMAINS.flatMap((domain) => domain.tasks.map((task) => task.id)));
  const ids = new Set<string>();
  for (const question of QUESTIONS) {
    for (const skillId of question.skillIds) {
      if (!officialSkills.has(skillId)) issues.push({ level: "error", message: `${question.id} maps to unknown skill ${skillId}` });
    }
    for (const taskId of question.taskIds) {
      if (!officialTasks.has(taskId)) issues.push({ level: "error", message: `${question.id} maps to unknown task ${taskId}` });
    }
    if (ids.has(question.id)) issues.push({ level: "error", message: `Duplicate question id ${question.id}` });
    ids.add(question.id);
    const correct = correctCount(question);
    if (question.type === "single" && correct !== 1) {
      issues.push({ level: "error", message: `${question.id} single-choice has ${correct} correct options` });
    }
    if (question.type === "multi") {
      if (question.options.length < 5) issues.push({ level: "error", message: `${question.id} multi has fewer than 5 options` });
      if (correct < 2) issues.push({ level: "error", message: `${question.id} multi has fewer than 2 correct options` });
      if (question.selectCount !== correct) issues.push({ level: "error", message: `${question.id} selectCount does not match correct options` });
      if (!/select (two|three|four)/i.test(question.stem)) {
        issues.push({ level: "error", message: `${question.id} multi stem does not say how many to select` });
      }
    }
    const grade = gradeSelection(question, question.options.filter((option) => option.correct).map((option) => option.id));
    if (!grade.correct) issues.push({ level: "error", message: `${question.id} answer key does not grade as correct` });
    const wrong = question.options.filter((option) => !option.correct).map((option) => option.id);
    if (wrong.length > 0 && gradeSelection(question, wrong).correct) {
      issues.push({ level: "error", message: `${question.id} grades an incorrect set as correct` });
    }
  }

  for (const domain of DOMAINS) {
    const bank = BANK_QUESTIONS.filter((question) => question.primaryDomainId === domain.id);
    if (bank.length < 30) issues.push({ level: "error", message: `${domain.id} has ${bank.length} bank questions (minimum 30)` });
    const scenario = bank.filter((question) => question.scenarioHeavy);
    if (scenario.length < 10) issues.push({ level: "error", message: `${domain.id} has ${scenario.length} scenario-heavy bank questions` });
    const multi = bank.filter((question) => question.type === "multi");
    if (multi.length < 10) issues.push({ level: "error", message: `${domain.id} has ${multi.length} multiple-response questions` });
    const cases = new Set(bank.map((question) => question.caseStudyId).filter(Boolean));
    if (cases.size < 5) issues.push({ level: "error", message: `${domain.id} has ${cases.size} case studies` });
    for (const caseId of cases) {
      const members = bank.filter((question) => question.caseStudyId === caseId);
      if (members.length < 2) issues.push({ level: "error", message: `Case ${caseId} has fewer than 2 questions` });
    }
    if (bank.length < MOCK_DOMAIN_COUNTS[domain.id]) {
      issues.push({ level: "error", message: `${domain.id} cannot fill a mock exam` });
    }
  }

  const cross = BANK_QUESTIONS.filter((question) => question.crossDomain);
  if (cross.length < 20) issues.push({ level: "error", message: `Only ${cross.length} cross-domain questions` });
  if (FLASHCARDS.length < 100) issues.push({ level: "error", message: `Only ${FLASHCARDS.length} flashcards` });
  if (SCENARIOS.length < 25) issues.push({ level: "error", message: `Only ${SCENARIOS.length} scenarios` });

  for (const scenario of SCENARIOS) {
    if (scenario.decisions.length < 2) issues.push({ level: "error", message: `${scenario.id} needs at least 2 decisions` });
    const nodeIds = new Set(scenario.diagram.nodes.map((node) => node.id));
    for (const edge of scenario.diagram.edges) {
      if (!nodeIds.has(edge.from) || !nodeIds.has(edge.to)) {
        issues.push({ level: "error", message: `${scenario.id} has a broken diagram edge` });
      }
    }
    for (const decision of scenario.decisions) {
      if (decision.selection === "single") {
        const best = decision.options.filter((option) => option.correct);
        if (best.length !== 1) issues.push({ level: "error", message: `${scenario.id}/${decision.id} should have one correct option` });
      }
      if (decision.selection === "order") {
        const order = decision.correctOrder ?? [];
        if (order.length !== decision.options.length) {
          issues.push({ level: "error", message: `${scenario.id}/${decision.id} order does not cover every step` });
        }
      }
    }
  }

  const exerciseTypes = new Set(SCENARIOS.flatMap((scenario) => scenario.decisions.map((decision) => decision.exerciseType)));
  const requiredExercises = ["select-service", "order-flow", "network", "identity", "encryption", "data-store", "event-pattern", "dr-strategy", "find-flaw", "reduce-cost", "deployment", "observability", "ai-workflow", "migration", "reject-design"];
  for (const exercise of requiredExercises) {
    if (!exerciseTypes.has(exercise as (typeof SCENARIOS)[number]["decisions"][number]["exerciseType"])) {
      issues.push({ level: "error", message: `Scenario lab is missing the ${exercise} exercise` });
    }
  }

  const domainIds = new Set<DomainId>(DOMAINS.map((domain) => domain.id));
  if (domainIds.size !== 5) issues.push({ level: "error", message: "Expected 5 domains" });
  return issues;
}
