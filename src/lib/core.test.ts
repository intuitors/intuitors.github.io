import { describe, expect, it } from "vitest";
import { ALL_SKILLS } from "../content/blueprint";
import { attemptsCsv, defaultState, parseImport, reduceLearner, STORAGE_KEY } from "./learner";
import { buildMockExam, buildMixedQuiz } from "./exam";
import { masteryForSkill } from "./mastery";
import { hashSeed, shuffle } from "./random";
import { readinessReport } from "./readiness";
import { scoreDecision } from "./scenarioScore";
import { searchDocuments } from "./search";
import { confidenceCalibration, distractorPatterns, splitAttempts } from "./analytics";
import { gradeSelection } from "./scoring";
import { isDue, reviewCard } from "./srs";
import { buildStudyPlan } from "./studyPlan";
import { studyStreak } from "./dates";
import type { Option, Question, QuestionAttempt, ScenarioDecision } from "../types";

function option(id: string, correct: boolean): Option {
  return { id, text: id, correct, why: id };
}

function question(partial: Partial<Question> & Pick<Question, "id" | "type" | "options" | "selectCount">): Question {
  return {
    primarySkillId: "1.1.1",
    skillIds: ["1.1.1"],
    primaryDomainId: "d1",
    domainIds: ["d1"],
    taskIds: ["1.1"],
    difficulty: "intermediate",
    scenarioLength: "short",
    scenarioHeavy: false,
    crossDomain: false,
    caseStudyId: null,
    caseStudyTitle: null,
    caseStudyBrief: null,
    stem: "Stem",
    rationale: "Because",
    decisiveClues: [],
    services: [],
    sources: [],
    estimatedMinutes: 2,
    tags: [],
    version: 1,
    explanationVersion: 1,
    verificationStatus: "reviewed",
    lastReviewed: "2026-11-28",
    contentKind: "original-practice",
    origin: "bank",
    ...partial,
  };
}

function attempt(partial: Partial<QuestionAttempt> & Pick<QuestionAttempt, "questionId" | "correct" | "at">): QuestionAttempt {
  return {
    id: partial.questionId,
    skillIds: ["1.1.1"],
    domainIds: ["d1"],
    selected: ["a"],
    mode: "practice",
    sessionId: "s",
    firstAttempt: true,
    scenarioHeavy: false,
    ...partial,
  };
}

describe("scoring", () => {
  const multi = question({
    id: "q",
    type: "multi",
    selectCount: 2,
    options: [option("a", true), option("b", true), option("c", false), option("d", false), option("e", false)],
  });

  it("requires every correct option on a multiple-response item", () => {
    expect(gradeSelection(multi, ["a", "b"]).correct).toBe(true);
    expect(gradeSelection(multi, ["b", "a"]).correct).toBe(true);
    expect(gradeSelection(multi, ["a"]).correct).toBe(false);
    expect(gradeSelection(multi, ["a", "b", "c"]).correct).toBe(false);
    expect(gradeSelection(multi, []).correct).toBe(false);
  });
});

describe("mastery", () => {
  const now = "2026-11-28T12:00:00.000Z";
  const answers = (count: number, correctEvery: boolean, scenario = false): QuestionAttempt[] =>
    Array.from({ length: count }, (_, index) =>
      attempt({
        questionId: `q${index}`,
        correct: correctEvery,
        at: index === count - 1 ? "2026-11-29T12:00:00.000Z" : now,
        scenarioHeavy: scenario && index === 0,
      }),
    );

  it("does not master a skill after one correct answer", () => {
    const result = masteryForSkill({
      lessonOpened: true,
      lessonCompleted: true,
      skipped: false,
      attempts: [attempt({ questionId: "q1", correct: true, at: now, scenarioHeavy: true })],
    });
    expect(result.status).not.toBe("mastered");
    expect(result.status).toBe("learning");
  });

  it("marks revision after two misses in the last three", () => {
    const result = masteryForSkill({
      lessonOpened: true,
      lessonCompleted: false,
      skipped: false,
      attempts: [
        attempt({ questionId: "a", correct: true, at: now }),
        attempt({ questionId: "b", correct: false, at: now }),
        attempt({ questionId: "c", correct: false, at: now }),
      ],
    });
    expect(result.status).toBe("needs_revision");
  });

  it("masters only with accuracy, a scenario, and two local dates", () => {
    const result = masteryForSkill({
      lessonCompleted: true,
      lessonOpened: true,
      skipped: false,
      attempts: answers(8, true, true),
    });
    expect(result.status).toBe("mastered");
  });
});

describe("readiness", () => {
  it("stays empty until a domain has eight first attempts", () => {
    const report = readinessReport(ALL_SKILLS, [attempt({ questionId: "only", correct: true, at: "2026-11-28T12:00:00.000Z" })], new Date("2026-11-28T12:00:00.000Z"));
    expect(report.estimate).toBeNull();
    expect(report.formula.length).toBeGreaterThan(40);
  });

  it("weights the domains that have enough evidence", () => {
    const attempts = Array.from({ length: 8 }, (_, index) =>
      attempt({ questionId: `d1-${index}`, correct: true, at: "2026-11-28T12:00:00.000Z", scenarioHeavy: true }),
    );
    const report = readinessReport(ALL_SKILLS, attempts, new Date("2026-11-28T12:00:00.000Z"));
    expect(report.domainsIncluded).toBe(1);
    expect(report.estimate).toBe(100);
    expect(report.confidenceLabel).toBe("low");
  });
});

describe("srs and exam construction", () => {
  const now = new Date("2026-11-28T12:00:00.000Z");

  it("schedules Again immediately and Know at least a day later", () => {
    const again = reviewCard(undefined, "again", now);
    const know = reviewCard(undefined, "know", now);
    expect(isDue(again, now)).toBe(true);
    expect(again.lapses).toBe(1);
    expect(know.intervalDays).toBeGreaterThanOrEqual(1);
    expect(isDue(know, now)).toBe(false);
  });

  it("keeps option identity when shuffling and fills the blueprint counts", () => {
    const questions = (["d1", "d2", "d3", "d4", "d5"] as const).flatMap((domainId) =>
      Array.from({ length: 30 }, (_, index) =>
        question({
          id: `${domainId}-${index}`,
          primaryDomainId: domainId,
          domainIds: [domainId],
          type: "single",
          selectCount: 1,
          options: [option("a", true), option("b", false), option("c", false), option("d", false)],
        }),
      ),
    );
    const paper = buildMockExam(questions, "seed");
    expect(paper.questionIds).toHaveLength(75);
    expect(paper.shortages).toEqual([]);
    expect(new Set(paper.questionIds).size).toBe(75);
    const mixed = buildMixedQuiz(questions, "mix");
    expect(mixed.questionIds).toHaveLength(20);
    const sample = questions[0]!;
    const order = shuffle(sample.options, () => 0.5).map((item) => item.id).sort();
    expect(order).toEqual(["a", "b", "c", "d"]);
    expect(hashSeed("same")).toBe(hashSeed("same"));
  });
});

describe("scenario credit, plans, search, and persistence", () => {
  const decision: ScenarioDecision = {
    id: "d",
    exerciseType: "select-service",
    prompt: "Choose",
    selection: "multi",
    selectCount: 2,
    maxPoints: 2,
    idealRubric: {
      requirementCoverage: "",
      technicalCorrectness: "",
      security: "",
      resilience: "",
      performance: "",
      cost: "",
      operations: "",
      tradeoffReasoning: "",
    },
    options: [
      { id: "a", text: "A", correct: true, points: 1, feedback: "yes" },
      { id: "b", text: "B", correct: true, points: 1, feedback: "yes" },
      { id: "c", text: "C", correct: false, points: 0, feedback: "no" },
    ],
  };

  it("gives half credit only for a clean subset", () => {
    expect(scoreDecision(decision, ["a"]).points).toBe(1);
    expect(scoreDecision(decision, ["a", "c"]).points).toBe(0);
    expect(scoreDecision(decision, ["a", "b"]).points).toBe(2);
  });

  it("builds five study days for each requested week", () => {
    const days = buildStudyPlan(ALL_SKILLS.slice(0, 6), () => "not_started", 2);
    expect(days).toHaveLength(10);
    expect(days.reduce((sum, day) => sum + day.items.length, 0)).toBe(6);
  });

  it("matches DMS to Database Migration Service", () => {
    const hits = searchDocuments(
      [{ id: "dms", kind: "service", title: "AWS Database Migration Service", body: "Move a database.", href: "/handbook/services/dms" }],
      "DMS",
    );
    expect(hits.map((hit) => hit.document.id)).toContain("dms");
  });

  it("rejects a non-v1 import and round-trips attempts to CSV", () => {
    expect(parseImport("{\"version\":2}").ok).toBe(false);
    const state = reduceLearner(defaultState(), {
      type: "record-attempt",
      question: question({ id: "q1", type: "single", selectCount: 1, options: [option("a", true), option("b", false), option("c", false), option("d", false)] }),
      selected: ["a"],
      at: "2026-11-28T12:00:00.000Z",
      mode: "lesson",
    });
    expect(state.attempts[0]?.firstAttempt).toBe(true);
    expect(state.attempts[0]?.correct).toBe(true);
    const again = reduceLearner(state, {
      type: "record-attempt",
      question: question({ id: "q1", type: "single", selectCount: 1, options: [option("a", true), option("b", false), option("c", false), option("d", false)] }),
      selected: ["b"],
      at: "2026-11-28T13:00:00.000Z",
      mode: "lesson",
    });
    expect(again.attempts[1]?.firstAttempt).toBe(false);
    expect(attemptsCsv(again).split("\n")).toHaveLength(3);
    const exported = JSON.stringify({ ...again, version: 1 });
    const imported = parseImport(exported);
    expect(imported.ok).toBe(true);
    if (imported.ok) expect(imported.state.attempts).toHaveLength(2);
    expect(STORAGE_KEY).toBe("sap-c03-learner-v1");
  });

  it("records an end-of-quiz submission once, including a blank", () => {
    const first = question({ id: "end-1", type: "single", selectCount: 1, options: [option("a", true), option("b", false), option("c", false), option("d", false)] });
    const second = question({ id: "end-2", type: "single", selectCount: 1, options: [option("a", true), option("b", false), option("c", false), option("d", false)] });
    const started = reduceLearner(defaultState(), {
      type: "start-practice",
      session: {
        id: "quiz-end",
        mode: "diagnostic",
        label: "Diagnostic",
        timed: false,
        questionIds: ["end-1", "end-2"],
        optionOrder: {},
        startedAt: "2026-11-28T00:00:00.000Z",
        currentIndex: 0,
        responses: { "end-1": { selected: ["a"], confidence: 4 } },
        revealMode: "end",
      },
    });
    const submitted = reduceLearner(started, { type: "submit-practice", at: "2026-11-28T00:10:00.000Z", questions: [first, second] });
    expect(submitted.attempts).toHaveLength(2);
    expect(submitted.attempts.find((item) => item.questionId === "end-1")).toMatchObject({ correct: true, firstAttempt: true, mode: "diagnostic", confidence: 4 });
    expect(submitted.attempts.find((item) => item.questionId === "end-2")?.correct).toBe(false);
    const again = reduceLearner(submitted, { type: "submit-practice", at: "2026-11-28T00:11:00.000Z", questions: [first, second] });
    expect(again.attempts).toHaveLength(2);
  });

  it("does not record a checked question a second time when the quiz is submitted", () => {
    const item = question({ id: "each-1", type: "single", selectCount: 1, options: [option("a", true), option("b", false), option("c", false), option("d", false)] });
    const started = reduceLearner(defaultState(), {
      type: "start-practice",
      session: {
        id: "quiz-each",
        mode: "quick",
        label: "Quick",
        timed: false,
        questionIds: ["each-1"],
        optionOrder: {},
        startedAt: "2026-11-28T00:00:00.000Z",
        currentIndex: 0,
        responses: {},
        revealMode: "each",
      },
    });
    const answered = reduceLearner(started, { type: "answer-practice", question: item, selected: ["a"], at: "2026-11-28T00:01:00.000Z", mode: "practice" });
    const submitted = reduceLearner(answered, { type: "submit-practice", at: "2026-11-28T00:02:00.000Z", questions: [item] });
    expect(submitted.attempts).toHaveLength(1);
  });

  it("measures time on the open exam question instead of the whole sitting", () => {
    const item = question({ id: "ex-1", type: "single", selectCount: 1, options: [option("a", true), option("b", false), option("c", false), option("d", false)] });
    const other = question({ id: "ex-2", type: "single", selectCount: 1, options: [option("a", true), option("b", false), option("c", false), option("d", false)] });
    const started = reduceLearner(defaultState(), {
      type: "start-exam",
      session: {
        id: "exam-1",
        questionIds: ["ex-1", "ex-2"],
        optionOrder: {},
        startedAt: "2026-11-28T00:00:00.000Z",
        durationSeconds: 180 * 60,
        currentIndex: 0,
        responses: {},
      },
    });
    const moved = reduceLearner(started, { type: "navigate-exam", index: 1, at: "2026-11-28T00:00:30.000Z" });
    const submitted = reduceLearner(moved, { type: "submit-exam", questions: [item, other], at: "2026-11-28T00:01:30.000Z" });
    const record = submitted.exams[0];
    expect(record?.elapsedByQuestion["ex-1"]).toBe(30);
    expect(record?.elapsedByQuestion["ex-2"]).toBe(60);
  });

  it("separates first attempts from repeats and repeated distractors", () => {
    const attempts = [
      attempt({ questionId: "q", correct: false, at: "2026-11-28T01:00:00.000Z", firstAttempt: true, selected: ["b"], confidence: 5 }),
      attempt({ questionId: "q", correct: true, at: "2026-11-28T02:00:00.000Z", firstAttempt: false, selected: ["a"], confidence: 2 }),
      attempt({ questionId: "q2", correct: false, at: "2026-11-28T03:00:00.000Z", firstAttempt: true, selected: ["b"], confidence: 5 }),
    ];
    expect(splitAttempts(attempts).firstRate).toBe(0);
    expect(splitAttempts(attempts).repeatRate).toBe(1);
    expect(confidenceCalibration(attempts).find((bucket) => bucket.level === 5)?.correct).toBe(0);
    expect(distractorPatterns(attempts, () => "Use a single queue for every subscriber")).toEqual([
      { text: "Use a single queue for every subscriber", count: 2 },
    ]);
  });

  it("counts a streak through today and drops a gap", () => {
    expect(studyStreak(["2026-11-26", "2026-11-27", "2026-11-28"], "2026-11-28").count).toBe(3);
    expect(studyStreak(["2026-11-20"], "2026-11-28").count).toBe(0);
  });
});
