import { MIXED_QUIZ_COUNTS, MOCK_DOMAIN_COUNTS } from "../content/blueprint";
import type { DomainId, Question } from "../types";
import { hashSeed, mulberry32, sampleWithoutReplacement, shuffle } from "./random";

export interface BuiltPaper {
  questionIds: string[];
  optionOrder: Record<string, string[]>;
  shortages: { domainId: DomainId; requested: number; available: number }[];
}

function drawDomain(
  questions: readonly Question[],
  domainId: DomainId,
  count: number,
  avoid: ReadonlySet<string>,
  rng: () => number,
): { picked: Question[]; available: number } {
  const pool = questions.filter((question) => question.primaryDomainId === domainId);
  const fresh = pool.filter((question) => !avoid.has(question.id));
  const picked = sampleWithoutReplacement(fresh, count, rng);
  if (picked.length < count) {
    const rest = pool.filter((question) => !picked.some((item) => item.id === question.id));
    picked.push(...sampleWithoutReplacement(rest, count - picked.length, rng));
  }
  return { picked, available: fresh.length };
}

export function buildPaper(
  questions: readonly Question[],
  counts: Record<DomainId, number>,
  seed: string,
  avoidIds: readonly string[] = [],
): BuiltPaper {
  const rng = mulberry32(hashSeed(seed));
  const avoid = new Set(avoidIds);
  const shortages: BuiltPaper["shortages"] = [];
  const picked: Question[] = [];
  (Object.keys(counts) as DomainId[]).forEach((domainId) => {
    const requested = counts[domainId];
    const draw = drawDomain(questions, domainId, requested, avoid, rng);
    if (draw.picked.length < requested) {
      shortages.push({ domainId, requested, available: draw.picked.length });
    }
    picked.push(...draw.picked);
  });
  const ordered = shuffle(picked, rng);
  const optionOrder: Record<string, string[]> = {};
  for (const question of ordered) {
    optionOrder[question.id] = shuffle(question.options, rng).map((option) => option.id);
  }
  return { questionIds: ordered.map((question) => question.id), optionOrder, shortages };
}

export function buildMockExam(questions: readonly Question[], seed: string, avoidIds: readonly string[] = []): BuiltPaper {
  return buildPaper(questions, MOCK_DOMAIN_COUNTS, seed, avoidIds);
}

export function buildMixedQuiz(questions: readonly Question[], seed: string): BuiltPaper {
  return buildPaper(questions, MIXED_QUIZ_COUNTS, seed);
}

export function selectByFilter(
  questions: readonly Question[],
  filter: {
    domainId?: DomainId;
    skillId?: string;
    difficulty?: Question["difficulty"];
    type?: Question["type"];
    scenarioOnly?: boolean;
    ids?: string[];
  },
  count: number,
  seed: string,
): string[] {
  const rng = mulberry32(hashSeed(seed));
  let pool = [...questions];
  if (filter.ids) {
    const allowed = new Set(filter.ids);
    pool = pool.filter((question) => allowed.has(question.id));
  }
  if (filter.domainId) pool = pool.filter((question) => question.primaryDomainId === filter.domainId);
  if (filter.skillId) pool = pool.filter((question) => question.skillIds.includes(filter.skillId!));
  if (filter.difficulty) pool = pool.filter((question) => question.difficulty === filter.difficulty);
  if (filter.type) pool = pool.filter((question) => question.type === filter.type);
  if (filter.scenarioOnly) pool = pool.filter((question) => question.scenarioHeavy);
  return sampleWithoutReplacement(pool, count, rng).map((question) => question.id);
}

export function selectAdaptive(
  questions: readonly Question[],
  weakSkillIds: readonly string[],
  unseenSkillIds: readonly string[],
  recentCorrectIds: ReadonlySet<string>,
  count: number,
  seed: string,
): string[] {
  const rng = mulberry32(hashSeed(seed));
  const priority = new Set([...weakSkillIds, ...unseenSkillIds]);
  const preferred = questions.filter(
    (question) => question.skillIds.some((id) => priority.has(id)) && !recentCorrectIds.has(question.id),
  );
  const picked = sampleWithoutReplacement(preferred, count, rng);
  if (picked.length < count) {
    const rest = questions.filter((question) => !picked.some((item) => item.id === question.id));
    picked.push(...sampleWithoutReplacement(rest, count - picked.length, rng));
  }
  return picked.map((question) => question.id);
}
