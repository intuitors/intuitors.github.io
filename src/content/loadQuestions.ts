import type { Question } from "../types";

type BankFile = { default: Omit<Question, "origin">[] };

const DOMAIN_LOADERS = {
  d1: () => import("./questions/d1.json"),
  d2: () => import("./questions/d2.json"),
  d3: () => import("./questions/d3.json"),
  d4: () => import("./questions/d4.json"),
  d5: () => import("./questions/d5.json"),
} as const;

export type QuestionDomainId = keyof typeof DOMAIN_LOADERS;

function withOrigin(items: Omit<Question, "origin">[]): Question[] {
  return items.map((question) => ({ ...question, origin: "bank" as const }));
}

const domainPromises = new Map<QuestionDomainId, Promise<Question[]>>();

export function loadDomainQuestions(domainId: QuestionDomainId): Promise<Question[]> {
  const existing = domainPromises.get(domainId);
  if (existing) return existing;
  const pending = DOMAIN_LOADERS[domainId]().then((module) => withOrigin((module as BankFile).default));
  domainPromises.set(domainId, pending);
  return pending;
}

let bankPromise: Promise<Question[]> | null = null;

export function loadBankQuestions(): Promise<Question[]> {
  bankPromise ??= Promise.all(
    (Object.keys(DOMAIN_LOADERS) as QuestionDomainId[]).map((domainId) => loadDomainQuestions(domainId)),
  ).then((groups) => groups.flat());
  return bankPromise;
}

export interface QuestionCatalogue {
  bank: Question[];
  questions: Question[];
  byId: Map<string, Question>;
}

let cataloguePromise: Promise<QuestionCatalogue> | null = null;

export function loadQuestionCatalogue(): Promise<QuestionCatalogue> {
  cataloguePromise ??= Promise.all([loadBankQuestions(), import("./lessonChecks")]).then(([bank, checks]) => {
    const questions = [...bank, ...checks.LESSON_CHECK_QUESTIONS];
    return {
      bank,
      questions,
      byId: new Map(questions.map((question) => [question.id, question])),
    };
  });
  return cataloguePromise;
}

export function questionsForSkillFrom(questions: Question[], skillId: string): Question[] {
  const checks = questions.filter((question) => question.origin === "lesson-scenario-check" && question.primarySkillId === skillId);
  const bank = questions.filter((question) => question.origin === "bank" && question.skillIds.includes(skillId));
  return [...checks, ...bank];
}
