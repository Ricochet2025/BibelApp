import React, { createContext, useContext, useState } from "react";

import { defaultCalendar, type CalendarPreference } from "../data/calendarOptions";
import { useAppearancePreview, type AppearancePreference } from "../theme";

export type ThemePreference = string;
export type TextSizePreference = "small" | "medium" | "large";

type OnboardingData = {
  name: string;
  source: string;
  religiousDataConsent: boolean;
  denomination: string;
  translation: string;
  faithStage: string;
  goals: string[];
  interests: string[];
  traditions: string[];
  scriptureInterests: string[];
  calendar: CalendarPreference;
  profileSyncEnabled: boolean;
  traditionsSyncEnabled: boolean;
  theme: ThemePreference;
  appearance: AppearancePreference;
  iconStyle: string;
  textSize: TextSizePreference;
  notificationCount: number;
  notificationTimes: string[]; // "HH:mm"
};

type OnboardingContextValue = {
  data: OnboardingData;
  updateChoices: (change: Partial<Pick<OnboardingData, "goals" | "appearance" | "calendar" | "traditions" | "scriptureInterests" | "profileSyncEnabled" | "traditionsSyncEnabled">>) => void;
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

const initialData: OnboardingData = {
  name: "",
  source: "",
  religiousDataConsent: false,
  denomination: "",
  translation: "luther1912",
  faithStage: "",
  goals: [],
  interests: [],
  traditions: [],
  scriptureInterests: [],
  calendar: defaultCalendar,
  profileSyncEnabled: false,
  traditionsSyncEnabled: false,
  theme: "classic",
  appearance: "system",
  iconStyle: "klassisch",
  textSize: "medium",
  notificationCount: 0,
  notificationTimes: [],
};

const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined);

function toggleInArray(list: string[], value: string) {
  return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
}

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<OnboardingData>(initialData);
  useAppearancePreview(data.appearance);

  return (
    <OnboardingContext.Provider
      value={{
        data,
        updateChoices: (change) => setData((d) => ({ ...d, ...change })),
        setName: (name) => setData((d) => ({ ...d, name })),
        setSource: (source) => setData((d) => ({ ...d, source })),
        setReligiousDataConsent: (consent) =>
          setData((d) => ({ ...d, religiousDataConsent: consent })),
        setDenomination: (denomination) => setData((d) => ({ ...d, denomination })),
        setTranslation: (translation) => setData((d) => ({ ...d, translation })),
        setFaithStage: (faithStage) => setData((d) => ({ ...d, faithStage })),
        toggleGoal: (goal) => setData((d) => ({ ...d, goals: toggleInArray(d.goals, goal) })),
        toggleInterest: (interest) =>
          setData((d) => ({ ...d, interests: toggleInArray(d.interests, interest) })),
        setTheme: (theme) => setData((d) => ({ ...d, theme })),
        setIconStyle: (iconStyle) => setData((d) => ({ ...d, iconStyle })),
        setTextSize: (textSize) => setData((d) => ({ ...d, textSize })),
        setNotifications: (notificationCount, notificationTimes) =>
          setData((d) => ({ ...d, notificationCount, notificationTimes })),
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

export function useOnboarding() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboarding must be used within OnboardingProvider");
  return ctx;
}
