import { createContext, useContext, useEffect, useReducer, useState, type ReactNode } from "react";
import { loadState, reduceLearner, saveState, type Action } from "../lib/learner";
import type { LearnerState } from "../types";

interface LearnerContextValue {
  state: LearnerState;
  dispatch: (action: Action) => void;
  storageError: string | null;
}

const LearnerContext = createContext<LearnerContextValue | null>(null);

export function LearnerProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reduceLearner, undefined, () => loadState(window.localStorage));
  const [storageError, setStorageError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    setStorageError(saveState(window.localStorage, state));
  }, [state, ready]);

  useEffect(() => {
    const root = document.documentElement;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      const preference = state.preferences.theme;
      const resolved = preference === "system" ? (media.matches ? "dark" : "light") : preference;
      root.dataset.theme = resolved;
      root.dataset.font = state.preferences.fontScale;
      root.dataset.motion = state.preferences.reducedMotion ? "reduce" : "full";
    };
    apply();
    media.addEventListener("change", apply);
    return () => media.removeEventListener("change", apply);
  }, [state.preferences]);

  return <LearnerContext.Provider value={{ state, dispatch, storageError }}>{children}</LearnerContext.Provider>;
}

export function useLearner(): LearnerContextValue {
  const value = useContext(LearnerContext);
  if (!value) throw new Error("useLearner must be used inside LearnerProvider");
  return value;
}
