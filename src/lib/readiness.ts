import type { DomainId, QuestionAttempt, Skill } from "../types";
import { DOMAINS } from "../content/blueprint";

const DAY_MS = 24 * 60 * 60 * 1000;
export const MIN_DOMAIN_FIRST_ATTEMPTS = 8;

export interface DomainPerformance {
  domainId: DomainId;
  weight: number;
  sampleSize: number;
  coverage: number;
  skillsTouched: number;
  skillCount: number;
  accuracy: number | null;
  scenarioAccuracy: number | null;
  sufficient: boolean;
  score: number | null;
}

export interface ReadinessReport {
  estimate: number | null;
  domainsIncluded: number;
  domainCount: number;
  sampleSize: number;
  confidenceLabel: "low" | "medium" | "high";
  domains: DomainPerformance[];
  formula: string;
}

export const READINESS_FORMULA =
  "For each domain, use first attempts only. Weight an attempt by 1.25 if it is scenario-style and by 0.7 if it is older than 30 days. Domain score = 75% of that weighted accuracy + 25% of scenario-only accuracy (or the same accuracy when no scenario item exists). A domain is included only after 8 first attempts. The practice readiness estimate is the average of included domain scores, weighted by the official blueprint weights and renormalized over the domains that have enough evidence. It is not an AWS scaled score and it is not a pass prediction.";

function weightedAccuracy(attempts: QuestionAttempt[], now: Date): number | null {
  let numerator = 0;
  let denominator = 0;
  for (const attempt of attempts) {
    const ageDays = (now.getTime() - new Date(attempt.at).getTime()) / DAY_MS;
    const recency = ageDays <= 30 ? 1 : 0.7;
    const scenario = attempt.scenarioHeavy ? 1.25 : 1;
    const weight = recency * scenario;
    denominator += weight;
    if (attempt.correct) numerator += weight;
  }
  return denominator === 0 ? null : numerator / denominator;
}

export function readinessReport(
  skills: Skill[],
  attempts: QuestionAttempt[],
  now: Date,
): ReadinessReport {
  const firstByKey = new Map<string, QuestionAttempt>();
  const ordered = [...attempts].sort((a, b) => a.at.localeCompare(b.at));
  for (const attempt of ordered) {
    for (const domainId of attempt.domainIds) {
      const key = `${domainId}:${attempt.questionId}`;
      if (!firstByKey.has(key)) firstByKey.set(key, attempt);
    }
  }

  const domains: DomainPerformance[] = DOMAINS.map((domain) => {
    const domainSkills = skills.filter((skill) => skill.domainId === domain.id);
    const domainAttempts = [...firstByKey.values()].filter((attempt) => attempt.domainIds.includes(domain.id));
    const touched = new Set<string>();
    for (const attempt of domainAttempts) {
      for (const skillId of attempt.skillIds) {
        if (domainSkills.some((skill) => skill.id === skillId)) touched.add(skillId);
      }
    }
    const scenarioAttempts = domainAttempts.filter((attempt) => attempt.scenarioHeavy);
    const accuracy = weightedAccuracy(domainAttempts, now);
    const scenarioAccuracy = scenarioAttempts.length
      ? scenarioAttempts.filter((attempt) => attempt.correct).length / scenarioAttempts.length
      : null;
    const sufficient = domainAttempts.length >= MIN_DOMAIN_FIRST_ATTEMPTS && accuracy !== null;
    const score = !sufficient || accuracy === null
      ? null
      : Math.round((accuracy * 0.75 + (scenarioAccuracy ?? accuracy) * 0.25) * 1000) / 10;
    return {
      domainId: domain.id,
      weight: domain.weight,
      sampleSize: domainAttempts.length,
      coverage: domainSkills.length === 0 ? 0 : touched.size / domainSkills.length,
      skillsTouched: touched.size,
      skillCount: domainSkills.length,
      accuracy,
      scenarioAccuracy,
      sufficient,
      score,
    };
  });

  const included = domains.filter((domain) => domain.sufficient && domain.score !== null);
  const weightSum = included.reduce((sum, domain) => sum + domain.weight, 0);
  const estimate = weightSum === 0
    ? null
    : Math.round(
        (included.reduce((sum, domain) => sum + (domain.score ?? 0) * domain.weight, 0) / weightSum) * 10,
      ) / 10;
  const sampleSize = included.reduce((sum, domain) => sum + domain.sampleSize, 0);
  const confidenceLabel = included.length < 3 || sampleSize < 40 ? "low" : included.length < 5 || sampleSize < 80 ? "medium" : "high";

  return {
    estimate,
    domainsIncluded: included.length,
    domainCount: domains.length,
    sampleSize,
    confidenceLabel,
    domains,
    formula: READINESS_FORMULA,
  };
}
