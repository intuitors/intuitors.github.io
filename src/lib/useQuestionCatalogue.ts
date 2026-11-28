import { useEffect, useState } from "react";
import { loadQuestionCatalogue, type QuestionCatalogue } from "../content/loadQuestions";

export function useQuestionCatalogue(enabled = true): QuestionCatalogue | null {
  const [catalogue, setCatalogue] = useState<QuestionCatalogue | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    void loadQuestionCatalogue().then((value) => {
      if (live) setCatalogue(value);
    });
    return () => {
      live = false;
    };
  }, [enabled]);
  return enabled ? catalogue : null;
}
