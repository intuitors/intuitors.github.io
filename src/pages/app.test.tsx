/** @vitest-environment happy-dom */
import { cleanup, configure, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { App } from "../App";
import { QUESTIONS } from "../content/index";
import { buildMockExam } from "../lib/exam";
import { STORAGE_KEY } from "../lib/learner";

const mockPaper = buildMockExam(
  QUESTIONS.filter((question) => question.origin === "bank"),
  "ui-mock-seed",
);
const canMock = mockPaper.questionIds.length === 75 && mockPaper.shortages.length === 0;

configure({ asyncUtilTimeout: 4000 });

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, "", "/");
});

afterEach(() => {
  cleanup();
});

describe("app shell", () => {
  it("opens the dashboard, a handbook service, settings, and keeps the theme", async () => {
    const user = userEvent.setup();
    render(<App />);
    expect(await screen.findByRole("heading", { name: /architecture practice/i })).toBeTruthy();
    await user.click(screen.getByRole("link", { name: "Handbook" }));
    expect(await screen.findByRole("heading", { name: "Service handbook" })).toBeTruthy();
    await user.click(screen.getByRole("link", { name: /Amazon EventBridge/ }));
    expect(await screen.findByRole("heading", { name: "Amazon EventBridge" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Mark learned" }));
    await user.click(screen.getByRole("link", { name: "Settings" }));
    expect(await screen.findByText(/AI tutor is not connected/i)).toBeTruthy();
    await user.selectOptions(screen.getByLabelText("Theme"), "dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
    const saved = localStorage.getItem(STORAGE_KEY);
    expect(saved).toBeTruthy();
    expect(saved).toContain("\"theme\":\"dark\"");
    expect(saved).toContain("eventbridge");
  });

  it("answers a lesson check and restores progress after a remount", async () => {
    const user = userEvent.setup();
    const view = render(<App />);
    await user.click(screen.getByRole("link", { name: "Domains" }));
    await user.click(await screen.findByRole("link", { name: /^Domain 2/ }));
    const lesson = await screen.findByRole("link", { name: /2\.1\.1/ });
    await user.click(lesson);
    expect(await screen.findByRole("heading", { name: "2.1.1" })).toBeTruthy();
    const choice = await screen.findByRole("button", { name: /Identity Center|permission set|directory/i });
    expect(choice).toBeTruthy();
    await user.click(choice!);
    await user.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByText(/Correct|Incorrect/)).toBeTruthy();
    view.unmount();
    window.history.pushState({}, "", "/");
    render(<App />);
    expect(localStorage.getItem(STORAGE_KEY)).toContain("q-apply-2.1.1");
    expect(await screen.findByRole("heading", { name: /architecture practice/i })).toBeTruthy();
  });

  it("grades a practice item, a flashcard, and a search hit", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("link", { name: "Practice" }));
    await user.click(await screen.findByRole("button", { name: /Quick practice/ }));
    await screen.findByRole("button", { name: "Submit quiz" });
    const option = screen.getAllByRole("button").find((button) => button.className.includes("option"));
    expect(option).toBeTruthy();
    await user.click(option!);
    const check = screen.queryByRole("button", { name: "Check answer" });
    if (check && !check.hasAttribute("disabled")) await user.click(check);
    expect(screen.getByRole("button", { name: "Submit quiz" })).toBeTruthy();

    await user.click(screen.getByRole("link", { name: "Flashcards" }));
    await user.click(await screen.findByRole("button", { name: "Know" }));
    expect(localStorage.getItem(STORAGE_KEY)).toContain("\"lastGrade\":\"know\"");

    await user.click(screen.getByRole("link", { name: "Search" }));
    await user.type(await screen.findByLabelText("Search query"), "RTO");
    const searches = screen.getAllByRole("button", { name: "Search" });
    await user.click(searches[searches.length - 1]!);
    expect((await screen.findAllByRole("link", { name: /RTO/i })).length).toBeGreaterThan(1);
    expect(screen.getByRole("link", { name: /^RTO/ })).toBeTruthy();
  });

  it("records a deferred-reveal quiz, including the blank items, after submit", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("link", { name: "Practice" }));
    const count = await screen.findByLabelText("Count");
    await user.clear(count);
    await user.type(count, "2");
    await user.click(screen.getByRole("checkbox", { name: /Explain after each question/i }));
    await user.click(screen.getByRole("button", { name: "Start quiz" }));
    await screen.findByRole("button", { name: "Submit quiz" });
    const option = screen.getAllByRole("button").find((button) => button.className.includes("option"));
    expect(option).toBeTruthy();
    await user.click(option!);
    await user.click(screen.getByRole("button", { name: "Submit quiz" }));
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByRole("heading", { name: "Result" })).toBeTruthy();
    const saved = localStorage.getItem(STORAGE_KEY) ?? "";
    expect(saved).toContain("\"attempts\"");
    const parsed = JSON.parse(saved) as { attempts: { questionId: string; correct: boolean }[] };
    expect(parsed.attempts).toHaveLength(2);
    expect(parsed.attempts.some((attempt) => attempt.correct === false)).toBe(true);
    await user.click(screen.getByRole("link", { name: "Progress" }));
    expect(await screen.findByRole("heading", { name: "How the answers break down" })).toBeTruthy();
    expect(screen.getByText(/First attempts: [01]\/2/)).toBeTruthy();
    await user.click(screen.getByRole("link", { name: "Domains" }));
    await user.selectOptions(screen.getByLabelText("Time"), "long");
    expect(await screen.findByText("0 skills")).toBeTruthy();
  });

  it("scores a scenario with no selections and keeps the attempt", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("link", { name: "Scenario lab" }));
    expect(await screen.findByRole("heading", { name: "Scenario lab" })).toBeTruthy();
    let link: HTMLElement | undefined;
    await waitFor(() => {
      link = screen.getAllByRole("link").find((item) => item.getAttribute("href")?.startsWith("/lab/sc-"));
      expect(link).toBeTruthy();
    });
    await user.click(link!);
    await user.click(await screen.findByRole("button", { name: "Score this design" }));
    expect(await screen.findByRole("heading", { name: /points/i })).toBeTruthy();
    expect(localStorage.getItem(STORAGE_KEY)).toContain("\"scenarios\"");
    expect(localStorage.getItem(STORAGE_KEY)).not.toContain("\"scenarios\":[]");
  });

  it("opens the visual studio without changing the learner schema", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("link", { name: "Visual studio" }));
    expect(await screen.findByRole("heading", { name: "Visual learning studio" })).toBeTruthy();
    await user.click(screen.getByRole("link", { name: "Open Multi-account landing zone" }));
    expect(await screen.findByRole("heading", { name: "Multi-account landing zone" })).toBeTruthy();
    const saved = localStorage.getItem(STORAGE_KEY) ?? "";
    expect(saved).toContain("\"version\":1");
    expect(saved).not.toContain("\"version\":2");
  });

  it("links a lesson and a service page to a prototype", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/learn/2.3.1");
    render(<App />);
    expect(await screen.findByText(/Explore the architecture/)).toBeTruthy();
    await user.click(screen.getByRole("link", { name: "Handbook" }));
    await user.click(await screen.findByRole("link", { name: /AWS Transit Gateway/ }));
    expect(await screen.findByRole("link", { name: /Transit Gateway and hybrid connectivity/ })).toBeTruthy();
  });

  it("links a wrong answer to the matching prototype and finds it in search", async () => {
    const user = userEvent.setup();
    window.history.pushState({}, "", "/practice?question=q-d1-001");
    render(<App />);
    await user.click(await screen.findByRole("button", { name: "Try this question" }));
    await user.click(await screen.findByRole("button", { name: /single worker/ }));
    await user.click(screen.getByRole("button", { name: "Check answer" }));
    expect(await screen.findByRole("link", { name: "Event-driven patterns" })).toBeTruthy();
    await user.click(screen.getByRole("link", { name: "Search" }));
    await user.type(await screen.findByLabelText("Search query"), "landing zone");
    const searches = screen.getAllByRole("button", { name: "Search" });
    await user.click(searches[searches.length - 1]!);
    const hits = await screen.findAllByRole("link", { name: /Multi-account landing zone/ });
    expect(hits.some((hit) => hit.getAttribute("href") === "/studio/landing-zone")).toBe(true);
  });

  it.skipIf(!canMock)("submits a timed mock and restores the result", async () => {
    const user = userEvent.setup();
    const view = render(<App />);
    await user.click(screen.getAllByRole("link", { name: "Mock exam" })[0]!);
    await user.click(await screen.findByRole("button", { name: /Start a 75-question exam/ }));
    await screen.findByText(/explanations stay hidden/i);
    const option = screen.getAllByRole("button").find((button) => button.className.includes("option"));
    expect(option).toBeTruthy();
    await user.click(option!);
    await user.click(screen.getByRole("button", { name: "Submit exam" }));
    await user.click(screen.getByRole("checkbox", { name: /unanswered questions are incorrect/i }));
    await user.click(screen.getByRole("button", { name: "Submit" }));
    expect(await screen.findByRole("heading", { name: "Mock result" }, { timeout: 8000 })).toBeTruthy();
    expect(screen.getByText(/not the official scaled score/i)).toBeTruthy();
    view.unmount();
    window.history.pushState({}, "", "/exam");
    render(<App />);
    expect(await screen.findByRole("link", { name: /\/75/ })).toBeTruthy();
  });
});
