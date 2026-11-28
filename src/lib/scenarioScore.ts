import type { ScenarioDecision, ScenarioResponse } from "../types";

export function scoreDecision(decision: ScenarioDecision, selected: readonly string[], ordered?: readonly string[]): ScenarioResponse {
  const feedback: string[] = [];
  let points = 0;

  if (decision.selection === "order") {
    const expected = decision.correctOrder ?? [];
    const actual = ordered ?? [];
    const matches = expected.filter((id, index) => actual[index] === id).length;
    points = expected.length === 0 ? 0 : (matches / expected.length) * decision.maxPoints;
    feedback.push(
      matches === expected.length
        ? "The flow is in the model order."
        : `${matches} of ${expected.length} steps are in the model position.`,
    );
    if (matches !== expected.length) {
      const labels = new Map(decision.options.map((option) => [option.id, option.text]));
      feedback.push(`Model order: ${expected.map((id) => labels.get(id) ?? id).join(" → ")}`);
    }
  } else if (decision.selection === "multi") {
    const correctIds = decision.options.filter((option) => option.correct).map((option) => option.id);
    const selectedSet = new Set(selected);
    const wrongSelected = selected.filter((id) => !correctIds.includes(id));
    const correctSelected = correctIds.filter((id) => selectedSet.has(id));
    if (wrongSelected.length === 0 && correctSelected.length === correctIds.length) {
      points = decision.maxPoints;
      feedback.push("All required choices are selected and no distractor is selected.");
    } else if (wrongSelected.length === 0 && correctSelected.length > 0) {
      points = decision.maxPoints / 2;
      feedback.push("Partial credit: the selection is a subset of the model choices and includes no incorrect choice.");
    } else {
      points = 0;
      feedback.push("No credit: an incorrect choice was included, or nothing correct was selected.");
    }
    for (const option of decision.options) {
      if (selected.includes(option.id) || option.correct) feedback.push(`${option.text}: ${option.feedback}`);
    }
  } else {
    const chosen = decision.options.find((option) => option.id === selected[0]);
    points = chosen?.points ?? 0;
    feedback.push(chosen?.feedback ?? "No choice was submitted.");
    const best = [...decision.options].sort((a, b) => b.points - a.points)[0];
    if (best && chosen && best.id !== chosen.id) {
      feedback.push(`Higher-scoring choice: ${best.text}. ${best.feedback}`);
    }
  }

  return {
    decisionId: decision.id,
    selected: [...selected],
    ordered: ordered ? [...ordered] : undefined,
    points: Math.round(points * 100) / 100,
    maxPoints: decision.maxPoints,
    feedback,
  };
}

export function scoreScenario(decisions: ScenarioDecision[], answers: { decisionId: string; selected: string[]; ordered?: string[] }[]) {
  const responses = decisions.map((decision) => {
    const answer = answers.find((item) => item.decisionId === decision.id);
    return scoreDecision(decision, answer?.selected ?? [], answer?.ordered);
  });
  const points = responses.reduce((sum, item) => sum + item.points, 0);
  const maxPoints = responses.reduce((sum, item) => sum + item.maxPoints, 0);
  const percent = maxPoints === 0 ? 0 : Math.round((points / maxPoints) * 1000) / 10;
  return { responses, points, maxPoints, percent };
}
