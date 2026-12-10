import React, { createContext, useContext, useEffect, useSyncExternalStore } from "react";

import { completeOnboardingDraft, getDraftState, getOnboardingDraft, initialOnboardingData,
  retryOnboardingDraft, setDraftStep, subscribeToDraft, updateDraftData,
  type OnboardingData, type OnboardingStep } from "../lib/onboardingDraft";
import { useAppearancePreview } from "../theme";

export type ThemePreference = string;
export type TextSizePreference = "small" | "medium" | "large";

type OnboardingContextValue = {
  data: OnboardingData;
  ready: boolean;
  draftError: string;
  retryDraft: () => Promise<void>;
  setStep: (step: OnboardingStep) => void;
  complete: () => Promise<void>;
  updateChoices: (change: Partial<OnboardingData>) => void;
  setName: (name: string) => void;
  setSource: (source: string) => void;
  setReligiousDataConsent: (consent: boolean) => void;
  setDenomination: (denomination: string) => void;
  setTranslation: (translation: string) => void;
  setFaithStage: (faithStage: string) => void;
  toggleGoal: (goal: string) => void;
  toggleInterest: (interest: string) => void;
  setTheme: (theme: ThemePreference) => void;
  setIconStyle: (iconStyle: string) => void;
  setTextSize: (size: TextSizePreference) => void;
  setNotifications: (count: number, times: string[]) => void;
};

const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined);

function toggleChoice(field: "goals" | "interests", id: string) {
  const values = getDraftState().draft?.data[field] ?? [];
  updateDraftData({ [field]: values.includes(id) ? values.filter((value) => value !== id) : [...values, id] });
}

const actions = {
  updateChoices: updateDraftData,
  setStep: setDraftStep,
  retryDraft: retryOnboardingDraft,
  complete: completeOnboardingDraft,
  setName: (name: string) => updateDraftData({ name }),
  setSource: (source: string) => updateDraftData({ source }),
  setReligiousDataConsent: (religiousDataConsent: boolean) => updateDraftData({ religiousDataConsent }),
  setDenomination: (denomination: string) => updateDraftData({ denomination }),
  setTranslation: (translation: string) => updateDraftData({ translation }),
  setFaithStage: (faithStage: string) => updateDraftData({ faithStage }),
  toggleGoal: (goal: string) => toggleChoice("goals", goal),
  toggleInterest: (interest: string) => toggleChoice("interests", interest),
  setTheme: (theme: string) => updateDraftData({ theme }),
  setIconStyle: (iconStyle: string) => updateDraftData({ iconStyle }),
  setTextSize: (textSize: TextSizePreference) => updateDraftData({ textSize }),
  setNotifications: (notificationCount: number, notificationTimes: string[]) => updateDraftData({ notificationCount, notificationTimes }),
};

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribeToDraft, getDraftState, getDraftState);
  useEffect(() => { void getOnboardingDraft().catch(() => undefined); }, []);
  useAppearancePreview(state.draft?.data.appearance);
  return (
    <OnboardingContext.Provider value={{
      ...actions, ready: !!state.draft, draftError: state.error, data: state.draft?.data ?? initialOnboardingData,
    }}>
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboarding must be used within OnboardingProvider");
  return ctx;
}
