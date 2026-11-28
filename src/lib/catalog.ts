import { ALL_SKILLS } from "../content/blueprint";
import { SCENARIO_MINUTES } from "../content/scenarioMinutes";
import type { LearnerState, MasteryStatus, QuestionAttempt, Skill } from "../types";
import { localDate } from "./dates";
import { masteryForSkill, type MasteryResult } from "./mastery";

export function skillAttempts(state: LearnerState, skillId: string): QuestionAttempt[] {
  return state.attempts.filter((attempt) => attempt.skillIds.includes(skillId));
}

export function masteryMap(state: LearnerState): Map<string, MasteryResult> {
  const map = new Map<string, MasteryResult>();
  for (const skill of ALL_SKILLS) {
    const progress = state.lessonProgress[skill.id];
    map.set(
      skill.id,
      masteryForSkill({
        lessonOpened: Boolean(progress?.openedAt),
        lessonCompleted: Boolean(progress?.completedAt),
        skipped: Boolean(progress?.skippedAt),
        attempts: skillAttempts(state, skill.id),
      }),
    );
  }
  return map;
}

export function statusOf(map: Map<string, MasteryResult>, skillId: string): MasteryStatus {
  return map.get(skillId)?.status ?? "not_started";
}

export function activityDates(state: LearnerState): string[] {
  const stamps = [
    ...state.attempts.map((attempt) => attempt.at),
    ...Object.values(state.lessonProgress).flatMap((progress) => [progress.openedAt, progress.completedAt, progress.skippedAt]),
    ...state.scenarios.map((attempt) => attempt.at),
    ...Object.values(state.cards).map((card) => card.lastAt),
    state.diagnostic?.completedAt,
  ].filter((value): value is string => Boolean(value));
  return stamps.map((stamp) => localDate(stamp));
}

export function minutesOnDate(state: LearnerState, day: string): number {
  let seconds = 0;
  for (const attempt of state.attempts) {
    if (localDate(attempt.at) === day) seconds += attempt.elapsedSeconds ?? 0;
  }
  let minutes = seconds / 60;
  for (const [skillId, progress] of Object.entries(state.lessonProgress)) {
    if (progress.completedAt && localDate(progress.completedAt) === day) {
      minutes += ALL_SKILLS.find((skill) => skill.id === skillId)?.minutes ?? 0;
    }
  }
  for (const attempt of state.scenarios) {
    if (localDate(attempt.at) === day) {
      minutes += SCENARIO_MINUTES[attempt.scenarioId] ?? 0;
    }
  }
  return Math.round(minutes);
}

export function weakSkillIds(map: Map<string, MasteryResult>): Skill[] {
  return ALL_SKILLS.filter((skill) => {
    const status = map.get(skill.id)?.status;
    return status === "needs_revision" || status === "practicing";
  }).sort((a, b) => {
    const rank = (status?: MasteryStatus) => (status === "needs_revision" ? 0 : 1);
    return rank(map.get(a.id)?.status) - rank(map.get(b.id)?.status);
  });
}

