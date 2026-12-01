"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { OnboardingData } from "./onboarding.config";

const STORAGE_KEY = "wf_onboarding";

type Ctx = {
  state: OnboardingData;
  hydrated: boolean;
  patch: (payload: Partial<OnboardingData>) => void;
  clear: () => void;
  setBasics: (payload: {
    email: string;
    role: OnboardingData["role"];
    displayName?: string;
    country?: string;
  }) => void;
  displayName: string;
};

const OnboardingContext = createContext<Ctx | null>(null);

function load(): OnboardingData {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as OnboardingData) : {};
  } catch {
    return {};
  }
}

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<OnboardingData>({});
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(load());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  const patch = useCallback((payload: Partial<OnboardingData>) => {
    setState((prev) => ({ ...prev, ...payload }));
  }, []);

  const clear = useCallback(() => {
    setState({});
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const setBasics = useCallback(
    (payload: {
      email: string;
      role: OnboardingData["role"];
      displayName?: string;
      country?: string;
    }) => {
      setState((prev) => ({
        ...prev,
        email: payload.email,
        role: payload.role,
        displayName: payload.displayName,
        country: payload.country,
      }));
    },
    [],
  );

  const displayName = useMemo(() => {
    if (state.displayName) return state.displayName;
    const email = state.email || "demo@wefundco.com";
    const name = email.split("@")[0] || "there";
    return name.charAt(0).toUpperCase() + name.slice(1);
  }, [state.displayName, state.email]);

  const value = useMemo(
    () => ({ state, hydrated, patch, clear, setBasics, displayName }),
    [state, hydrated, patch, clear, setBasics, displayName],
  );

  return (
    <OnboardingContext.Provider value={value}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) {
    throw new Error("useOnboarding must be used within OnboardingProvider");
  }
  return ctx;
}
