export type CardGrade = "know" | "almost" | "again";

export interface SrsState {
  ease: number;
  intervalDays: number;
  reps: number;
  lapses: number;
  dueAt: string;
  lastGrade?: CardGrade;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function newCardState(now: Date): SrsState {
  return {
    ease: 2.5,
    intervalDays: 0,
    reps: 0,
    lapses: 0,
    dueAt: now.toISOString(),
  };
}

/**
 * Simplified SM-2.
 * Again: due again immediately, ease down, lapse counted.
 * Almost: due in one day, ease slightly down.
 * Know: interval grows by ease, minimum one day, then at least the previous interval + 1.
 */
export function reviewCard(previous: SrsState | undefined, grade: CardGrade, now: Date): SrsState {
  const current = previous ?? newCardState(now);
  let ease = current.ease;
  let intervalDays = current.intervalDays;
  let reps = current.reps;
  let lapses = current.lapses;

  if (grade === "again") {
    ease = Math.max(1.3, ease - 0.2);
    intervalDays = 0;
    reps = 0;
    lapses += 1;
  } else if (grade === "almost") {
    ease = Math.max(1.3, ease - 0.05);
    intervalDays = 1;
    reps += 1;
  } else {
    ease = Math.min(3, ease + 0.05);
    if (reps === 0) intervalDays = 1;
    else intervalDays = Math.max(intervalDays + 1, Math.round(intervalDays * ease));
    reps += 1;
  }

  const dueAt = new Date(now.getTime() + intervalDays * DAY_MS).toISOString();
  return { ease, intervalDays, reps, lapses, dueAt, lastGrade: grade };
}

export function isDue(state: SrsState | undefined, now: Date): boolean {
  if (!state) return true;
  return new Date(state.dueAt).getTime() <= now.getTime();
}
