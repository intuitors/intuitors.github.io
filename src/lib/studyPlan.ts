import type { MasteryStatus, Skill } from "../types";
import { DOMAINS } from "../content/blueprint";

export interface PlanItem {
  skillId: string;
  minutes: number;
  week: number;
  day: number;
}

export interface PlanDay {
  week: number;
  day: number;
  label: string;
  items: PlanItem[];
  minutes: number;
}

const RANK: Record<MasteryStatus, number> = {
  needs_revision: 0,
  not_started: 1,
  learning: 2,
  practicing: 3,
  proficient: 4,
  mastered: 5,
};

export function orderedSkills(skills: Skill[], statusOf: (skillId: string) => MasteryStatus, weakFirstDomainIds: string[] = []): Skill[] {
  const domainRank = new Map(DOMAINS.map((domain) => [domain.id, domain.weight]));
  const remaining = new Map(skills.map((skill) => [skill.id, skill]));
  const placed: Skill[] = [];
  const placeable = () =>
    [...remaining.values()].filter((skill) => skill.prerequisites.every((id) => !remaining.has(id)));

  while (remaining.size > 0) {
    const ready = placeable();
    const pool = ready.length > 0 ? ready : [...remaining.values()];
    pool.sort((a, b) => {
      const statusDelta = RANK[statusOf(a.id)] - RANK[statusOf(b.id)];
      if (statusDelta !== 0) return statusDelta;
      const weakA = weakFirstDomainIds.indexOf(a.domainId);
      const weakB = weakFirstDomainIds.indexOf(b.domainId);
      const weakDelta = (weakA === -1 ? 99 : weakA) - (weakB === -1 ? 99 : weakB);
      if (weakDelta !== 0) return weakDelta;
      const weightDelta = (domainRank.get(b.domainId) ?? 0) - (domainRank.get(a.domainId) ?? 0);
      if (weightDelta !== 0) return weightDelta;
      return a.id.localeCompare(b.id);
    });
    const next = pool[0];
    if (!next) break;
    placed.push(next);
    remaining.delete(next.id);
  }
  return placed;
}

export function buildStudyPlan(
  skills: Skill[],
  statusOf: (skillId: string) => MasteryStatus,
  weeks: number,
  weakFirstDomainIds: string[] = [],
): PlanDay[] {
  const active = orderedSkills(skills, statusOf, weakFirstDomainIds).filter((skill) => {
    const status = statusOf(skill.id);
    return status !== "mastered" && status !== "proficient";
  });
  const safeWeeks = Math.max(1, Math.min(24, Math.round(weeks)));
  const dayCount = safeWeeks * 5;
  const days: PlanDay[] = Array.from({ length: dayCount }, (_, index) => {
    const week = Math.floor(index / 5) + 1;
    const day = (index % 5) + 1;
    return { week, day, label: `Week ${week} · Day ${day}`, items: [], minutes: 0 };
  });
  active.forEach((skill, index) => {
    const day = days[index % dayCount];
    if (!day) return;
    day.items.push({ skillId: skill.id, minutes: skill.minutes, week: day.week, day: day.day });
    day.minutes += skill.minutes;
  });
  return days;
}
