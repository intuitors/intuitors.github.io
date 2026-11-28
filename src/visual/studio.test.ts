import { describe, expect, it } from "vitest";
import { ALL_SKILLS } from "../content/blueprint";
import { SERVICES } from "../content/services";
import { searchDocuments } from "../lib/search";
import { searchCorpus } from "../lib/searchCorpus";
import { VISUALS } from "./catalog";
import { dbBack, dbResult, type DbAnswers } from "./database";
import { edgeEnds, nodeBox, type DiagramNode } from "./diagram";
import { adviseRecovery, drPicture } from "./recovery";

describe("visual studio catalogue", () => {
  it("maps every prototype to real skills and handbook services", () => {
    const skills = new Set(ALL_SKILLS.map((skill) => skill.id));
    const services = new Set(SERVICES.map((service) => service.id));
    expect(VISUALS.map((entry) => entry.id)).toEqual([
      "landing-zone",
      "transit-gateway",
      "disaster-recovery",
      "event-patterns",
      "database-tree",
    ]);
    for (const entry of VISUALS) {
      expect(entry.href).toBe(`/studio/${entry.id}`);
      expect(entry.skillIds.length).toBeGreaterThan(0);
      expect(entry.sources.length).toBeGreaterThan(0);
      for (const skillId of entry.skillIds) expect(skills.has(skillId), skillId).toBe(true);
      for (const service of entry.services) expect(services.has(service.id), service.id).toBe(true);
    }
  });

  it("is findable from search without opening a diagram module", async () => {
    const hits = searchDocuments(await searchCorpus(), "transit gateway");
    expect(hits.some((hit) => hit.document.kind === "visual" && hit.document.id === "transit-gateway")).toBe(true);
  });
});

describe("disaster recovery advice", () => {
  it("recommends backup and restore when hours and a backup interval are acceptable", () => {
    const advice = adviseRecovery({ rto: "hours", rpo: "interval", cost: "minimize", complexity: "low" });
    expect(advice.strategyId).toBe("backup");
    expect(advice.conflict).toBe(false);
  });

  it("recommends warm standby for a balanced minutes objective", () => {
    const advice = adviseRecovery({ rto: "minutes", rpo: "minutes", cost: "balanced", complexity: "accepted" });
    expect(advice.strategyId).toBe("warm");
  });

  it("recommends multi-site only when seconds are required and the footprint is accepted", () => {
    const advice = adviseRecovery({ rto: "seconds", rpo: "near-zero", cost: "resilience", complexity: "accepted" });
    expect(advice.strategyId).toBe("multi");
    expect(advice.reason.toLowerCase()).toContain("backup");
  });

  it("refuses to pretend one pattern meets seconds and minimum cost", () => {
    const advice = adviseRecovery({ rto: "seconds", rpo: "near-zero", cost: "minimize", complexity: "accepted" });
    expect(advice.conflict).toBe(true);
    expect(advice.strategyId).toBe("conflict");
  });

  it("keeps the pilot-light footprint from serving before traffic moves", () => {
    expect(drPicture("pilot", "steady").traffic).toMatch(/Primary/i);
    expect(drPicture("pilot", "steady").secondaryCompute.toLowerCase()).toContain("off");
    expect(drPicture("warm", "steady").secondaryCompute.toLowerCase()).toContain("scaled down");
  });
});

describe("database decision tree", () => {
  it("stops on an analytical job", () => {
    const result = dbResult({ job: "analytical" });
    expect(result?.status).toBe("recommendation");
    expect(result?.serviceIds).toEqual(["redshift"]);
  });

  it("says a mixed access pattern is not enough", () => {
    const result = dbResult({ job: "operational", model: "mixed" });
    expect(result?.status).toBe("insufficient");
  });

  it("starts a one-region relational commit at Aurora or RDS", () => {
    const result = dbResult(operational({ model: "relational", geo: "one" }));
    expect(result?.status).toBe("recommendation");
    expect(result?.serviceIds).toContain("aurora");
    expect(result?.serviceIds).toContain("rds");
  });

  it("treats relational writes in every Region as a conflict", () => {
    const result = dbResult(operational({ model: "relational", geo: "write" }));
    expect(result?.status).toBe("conflict");
    expect(result?.summary.toLowerCase()).toContain("read-only");
    expect(result?.summary.toLowerCase()).toContain("write forwarding");
  });

  it("shortlists global tables for multi-region key-value writes", () => {
    const result = dbResult(operational({ model: "key", geo: "write", transaction: "single" }));
    expect(result?.title).toMatch(/global tables/i);
    expect(result?.summary.toLowerCase()).not.toContain("quota of");
  });

  it("walks backward one answer at a time", () => {
    const answers: DbAnswers = { job: "operational", model: "relational" };
    expect(dbBack(answers)).toEqual({ job: "operational" });
    expect(dbBack({})).toEqual({});
  });
});

describe("diagram geometry", () => {
  it("joins the facing edges of two nodes", () => {
    const left = nodeBox(box("a", 0));
    const right = nodeBox(box("b", 200));
    const ends = edgeEnds(left, right);
    expect(ends.x1).toBe(left.x + left.w);
    expect(ends.x2).toBe(right.x);
    expect(ends.y1).toBe(left.cy);
    expect(ends.y2).toBe(right.cy);
  });
});

function operational(overrides: Partial<DbAnswers>): DbAnswers {
  return {
    job: "operational",
    model: "relational",
    transaction: "multi",
    scale: "steady",
    latency: "ordinary",
    geo: "one",
    cache: "none",
    ...overrides,
  };
}

function box(id: string, x: number): DiagramNode {
  return { id, label: id, kind: "Network", tone: "network", x, y: 0, w: 100, h: 50, note: "" };
}
