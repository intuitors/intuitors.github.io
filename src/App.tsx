import { lazy } from "react";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { LearnerProvider } from "./state/LearnerContext";
import { Shell } from "./ui/Shell";
import { Empty } from "./ui/widgets";

const DashboardPage = lazy(() => import("./pages/DashboardPage").then((module) => ({ default: module.DashboardPage })));
const PathPage = lazy(() => import("./pages/LearnPages").then((module) => ({ default: module.PathPage })));
const ExplorerPage = lazy(() => import("./pages/LearnPages").then((module) => ({ default: module.ExplorerPage })));
const DomainPage = lazy(() => import("./pages/LearnPages").then((module) => ({ default: module.DomainPage })));
const LessonPage = lazy(() => import("./pages/LearnPages").then((module) => ({ default: module.LessonPage })));
const PracticePage = lazy(() => import("./pages/AssessPages").then((module) => ({ default: module.PracticePage })));
const PracticeSessionPage = lazy(() => import("./pages/AssessPages").then((module) => ({ default: module.PracticeSessionPage })));
const LabPage = lazy(() => import("./pages/AssessPages").then((module) => ({ default: module.LabPage })));
const ScenarioPage = lazy(() => import("./pages/AssessPages").then((module) => ({ default: module.ScenarioPage })));
const FlashcardPage = lazy(() => import("./pages/AssessPages").then((module) => ({ default: module.FlashcardPage })));
const ExamHomePage = lazy(() => import("./pages/AssessPages").then((module) => ({ default: module.ExamHomePage })));
const ExamSessionPage = lazy(() => import("./pages/AssessPages").then((module) => ({ default: module.ExamSessionPage })));
const ExamResultsPage = lazy(() => import("./pages/AssessPages").then((module) => ({ default: module.ExamResultsPage })));
const HandbookPage = lazy(() => import("./pages/ReferencePages").then((module) => ({ default: module.HandbookPage })));
const ServicePage = lazy(() => import("./pages/ReferencePages").then((module) => ({ default: module.ServicePage })));
const ComparePage = lazy(() => import("./pages/ReferencePages").then((module) => ({ default: module.ComparePage })));
const PatternPage = lazy(() => import("./pages/ReferencePages").then((module) => ({ default: module.PatternPage })));
const GlossaryPage = lazy(() => import("./pages/ReferencePages").then((module) => ({ default: module.GlossaryPage })));
const GlossaryTermPage = lazy(() => import("./pages/ReferencePages").then((module) => ({ default: module.GlossaryTermPage })));
const SearchPage = lazy(() => import("./pages/ReferencePages").then((module) => ({ default: module.SearchPage })));
const SourcesPage = lazy(() => import("./pages/ReferencePages").then((module) => ({ default: module.SourcesPage })));
const ProgressPage = lazy(() => import("./pages/StudyPages").then((module) => ({ default: module.ProgressPage })));
const NotesPage = lazy(() => import("./pages/StudyPages").then((module) => ({ default: module.NotesPage })));
const BookmarksPage = lazy(() => import("./pages/StudyPages").then((module) => ({ default: module.BookmarksPage })));
const SettingsPage = lazy(() => import("./pages/StudyPages").then((module) => ({ default: module.SettingsPage })));
const StudioIndexPage = lazy(() => import("./visual/StudioPage").then((module) => ({ default: module.StudioIndexPage })));
const VisualRoute = lazy(() => import("./visual/StudioPage").then((module) => ({ default: module.VisualRoute })));

export function App() {
  return (
    <LearnerProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Shell />}>
            <Route index element={<DashboardPage />} />
            <Route path="path" element={<PathPage />} />
            <Route path="domains" element={<ExplorerPage />} />
            <Route path="domains/:domainId" element={<DomainPage />} />
            <Route path="learn/:skillId" element={<LessonPage />} />
            <Route path="practice" element={<PracticePage />} />
            <Route path="practice/session" element={<PracticeSessionPage />} />
            <Route path="lab" element={<LabPage />} />
            <Route path="lab/:scenarioId" element={<ScenarioPage />} />
            <Route path="cards" element={<FlashcardPage />} />
            <Route path="exam" element={<ExamHomePage />} />
            <Route path="exam/session" element={<ExamSessionPage />} />
            <Route path="exam/results/:attemptId" element={<ExamResultsPage />} />
            <Route path="handbook" element={<HandbookPage />} />
            <Route path="handbook/services/:serviceId" element={<ServicePage />} />
            <Route path="handbook/compare" element={<ComparePage />} />
            <Route path="handbook/compare/:comparisonId" element={<ComparePage />} />
            <Route path="handbook/patterns/:patternId" element={<PatternPage />} />
            <Route path="glossary" element={<GlossaryPage />} />
            <Route path="glossary/:termId" element={<GlossaryTermPage />} />
            <Route path="search" element={<SearchPage />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="notes" element={<NotesPage />} />
            <Route path="bookmarks" element={<BookmarksPage />} />
            <Route path="sources" element={<SourcesPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="studio" element={<StudioIndexPage />} />
            <Route path="studio/:visualId" element={<VisualRoute />} />
            <Route
              path="*"
              element={
                <Empty title="Page not found" action={<Link className="btn primary" to="/">Dashboard</Link>}>
                  That address is not part of this workspace.
                </Empty>
              }
            />
          </Route>
        </Routes>
      </BrowserRouter>
    </LearnerProvider>
  );
}
