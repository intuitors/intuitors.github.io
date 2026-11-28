import { DOMAINS } from "../content/blueprint";
import { FLASHCARDS } from "../content/cards";
import { COMPARISONS, GLOSSARY, PATTERNS, SERVICES } from "../content/handbook";
import { LESSONS } from "../content/lessons";
import { QUESTIONS } from "../content/questions";
import { SCENARIOS } from "../content/scenarios";
import type { SearchDocument } from "./search";

export function searchCorpus(): SearchDocument[] {
  const documents: SearchDocument[] = [];
  for (const domain of DOMAINS) {
    for (const task of domain.tasks) {
      for (const skill of task.skills) {
        const lesson = LESSONS.find((item) => item.skillId === skill.id);
        documents.push({
          id: skill.id,
          kind: "lesson",
          title: `${skill.id} ${task.name}`,
          body: `${skill.statement} ${lesson?.needToKnow ?? ""} ${lesson?.takeaways.join(" ") ?? ""}`,
          href: `/learn/${skill.id}`,
          aliases: [skill.id, domain.name],
        });
      }
    }
  }
  for (const service of SERVICES) {
    documents.push({
      id: service.id,
      kind: "service",
      title: service.name,
      body: `${service.summary} ${service.whenToUse.join(" ")} ${service.examTraps.join(" ")}`,
      href: `/handbook/services/${service.id}`,
      aliases: service.aliases,
    });
  }
  for (const pattern of PATTERNS) {
    documents.push({
      id: pattern.id,
      kind: "pattern",
      title: pattern.name,
      body: `${pattern.summary} ${pattern.chooseWhen.join(" ")}`,
      href: `/handbook/patterns/${pattern.id}`,
    });
  }
  for (const comparison of COMPARISONS) {
    documents.push({
      id: comparison.id,
      kind: "comparison",
      title: comparison.title,
      body: `${comparison.summary} ${comparison.boundary}`,
      href: `/handbook/compare/${comparison.id}`,
      aliases: comparison.services,
    });
  }
  for (const question of QUESTIONS) {
    documents.push({
      id: question.id,
      kind: "question",
      title: question.stem.slice(0, 96),
      body: `${question.stem} ${question.rationale}`,
      href: `/practice?question=${question.id}`,
      aliases: question.tags,
    });
  }
  for (const card of FLASHCARDS) {
    documents.push({
      id: card.id,
      kind: "flashcard",
      title: card.front,
      body: `${card.front} ${card.back}`,
      href: `/cards?card=${card.id}`,
      aliases: card.tags,
    });
  }
  for (const entry of GLOSSARY) {
    documents.push({
      id: entry.id,
      kind: "glossary",
      title: entry.term,
      body: `${entry.definition} ${entry.example}`,
      href: `/glossary/${entry.id}`,
      aliases: entry.aliases,
    });
  }
  for (const scenario of SCENARIOS) {
    documents.push({
      id: scenario.id,
      kind: "scenario",
      title: scenario.title,
      body: `${scenario.context} ${scenario.modelAnswer}`,
      href: `/lab/${scenario.id}`,
    });
  }
  return documents;
}
