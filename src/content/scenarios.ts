import type { ArchitectureScenario, SourceRef } from "../types";

const scenarioModules = import.meta.glob("./scenarios/*.json", { eager: true }) as Record<string, { default: ArchitectureScenario[] }>;

function sourceTitle(url: string): string {
  try {
    const host = new URL(url).hostname.replace(/^www\./, "");
    if (host.includes("solutions-architect-professional")) return "SAP-C03 exam guide";
    return host;
  } catch {
    return url;
  }
}

function normalizeScenario(raw: ArchitectureScenario): ArchitectureScenario {
  const alternatives = (raw.alternatives as unknown[]).map((item) => {
    if (typeof item === "string") return item;
    if (item && typeof item === "object" && "name" in item) {
      const named = item as { name?: string; note?: string };
      return [named.name, named.note].filter(Boolean).join(". ");
    }
    return "Alternative";
  });
  const sources = (raw.sources as unknown[]).map((item): SourceRef => {
    if (typeof item === "string") return { title: sourceTitle(item), url: item, kind: "official-service-doc" };
    if (item && typeof item === "object" && "url" in item) return item as SourceRef;
    return { title: "AWS documentation", url: "https://docs.aws.amazon.com/" };
  });
  return { ...raw, alternatives, sources };
}

export const SCENARIOS: ArchitectureScenario[] = Object.keys(scenarioModules)
  .sort()
  .flatMap((key) => scenarioModules[key]?.default ?? [])
  .map(normalizeScenario);
