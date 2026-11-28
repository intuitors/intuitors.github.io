import type { Lesson } from "../types";

const lessonModules = import.meta.glob("./lessons/*.json", { eager: true }) as Record<string, { default: Lesson[] }>;

function collect<T>(modules: Record<string, { default: T[] }>): T[] {
  return Object.keys(modules)
    .sort()
    .flatMap((key) => modules[key]?.default ?? []);
}

export const LESSONS: Lesson[] = collect(lessonModules);
export const LESSON_BY_SKILL = new Map(LESSONS.map((lesson) => [lesson.skillId, lesson]));
