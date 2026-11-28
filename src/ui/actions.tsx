import { useLearner } from "../state/LearnerContext";
import type { Bookmark } from "../types";

export function bookmarkHref(bookmark: Pick<Bookmark, "targetType" | "targetId">): string {
  switch (bookmark.targetType) {
    case "skill":
      return `/learn/${bookmark.targetId}`;
    case "question":
      return `/practice?question=${encodeURIComponent(bookmark.targetId)}`;
    case "service":
      return `/handbook/services/${bookmark.targetId}`;
    case "pattern":
      return `/handbook/patterns/${bookmark.targetId}`;
    case "scenario":
      return `/lab/${bookmark.targetId}`;
    case "flashcard":
      return `/cards?card=${encodeURIComponent(bookmark.targetId)}`;
    case "glossary":
      return `/glossary/${bookmark.targetId}`;
  }
}

export function BookmarkButton({ targetType, targetId }: { targetType: Bookmark["targetType"]; targetId: string }) {
  const { state, dispatch } = useLearner();
  const saved = state.bookmarks.some((item) => item.targetType === targetType && item.targetId === targetId);
  return (
    <button
      className="btn"
      type="button"
      aria-pressed={saved}
      onClick={() =>
        dispatch({
          type: "toggle-bookmark",
          at: new Date().toISOString(),
          bookmark: { id: "", targetType, targetId },
        })
      }
    >
      {saved ? "Bookmarked" : "Bookmark"}
    </button>
  );
}
