import type { Lesson } from "../types";

type LessonFile = { default: Lesson[] };

const DOMAIN_LOADERS = {
  d1: () => import("./lessons/d1.json"),
  d2: () => import("./lessons/d2.json"),
  d3: () => import("./lessons/d3.json"),
  d4: () => import("./lessons/d4.json"),
  d5: () => import("./lessons/d5.json"),
} as const;

export type LessonDomainId = keyof typeof DOMAIN_LOADERS;

const domainPromises = new Map<LessonDomainId, Promise<Lesson[]>>();

export function loadDomainLessons(domainId: LessonDomainId): Promise<Lesson[]> {
  const existing = domainPromises.get(domainId);
  if (existing) return existing;
  const pending = DOMAIN_LOADERS[domainId]().then((module) => (module as LessonFile).default);
  domainPromises.set(domainId, pending);
  return pending;
}

export function lessonDomainId(skillId: string): LessonDomainId | null {
  const number = skillId.split(".")[0];
  if (number === "1" || number === "2" || number === "3" || number === "4" || number === "5") {
    return `d${number}` as LessonDomainId;
  }
  return null;
}

export function loadLesson(skillId: string): Promise<Lesson | null> {
  const domainId = lessonDomainId(skillId);
  if (!domainId) return Promise.resolve(null);
  return loadDomainLessons(domainId).then((lessons) => lessons.find((lesson) => lesson.skillId === skillId) ?? null);
}

let allPromise: Promise<Lesson[]> | null = null;

export function loadAllLessons(): Promise<Lesson[]> {
  allPromise ??= Promise.all(
    (Object.keys(DOMAIN_LOADERS) as LessonDomainId[]).map((domainId) => loadDomainLessons(domainId)),
  ).then((groups) => groups.flat());
  return allPromise;
}
