import type { Flashcard } from "../types";

const cardModules = import.meta.glob("./flashcards/*.json", { eager: true }) as Record<string, { default: Flashcard[] }>;

export const FLASHCARDS: Flashcard[] = Object.keys(cardModules)
  .sort()
  .flatMap((key) => cardModules[key]?.default ?? []);
