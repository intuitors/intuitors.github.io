import { describe, expect, it } from "vitest";
import { COMPARISONS } from "./comparisons";
import { SCENARIO_MINUTES } from "./scenarioMinutes";
import { SCENARIOS } from "./scenarios";
import { validateContent } from "./validate";

describe("content catalogue", () => {
  it("has no structural errors", () => {
    const issues = validateContent();
    expect(issues.map((issue) => `${issue.level}: ${issue.message}`)).toEqual([]);
  });

  it("gives every comparison column one value", () => {
    const mismatches = COMPARISONS.flatMap((comparison) =>
      comparison.rows
        .filter((row) => row.values.length !== comparison.services.length)
        .map((row) => `${comparison.id}: ${row.aspect} has ${row.values.length} values for ${comparison.services.length} services`),
    );
    expect(mismatches).toEqual([]);
  });

  it("keeps scenario minutes aligned with the scenario catalogue", () => {
    expect(Object.keys(SCENARIO_MINUTES).sort()).toEqual(SCENARIOS.map((scenario) => scenario.id).sort());
    for (const scenario of SCENARIOS) {
      expect(SCENARIO_MINUTES[scenario.id]).toBe(scenario.minutes);
    }
  });
});
