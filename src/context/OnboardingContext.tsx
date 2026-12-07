import React, { createContext, useContext, useState } from "react";

import { defaultCalendar, type CalendarPreference } from "../data/calendarOptions";
import { useAppearancePreview, type AppearancePreference } from "../theme";

export type ThemePreference = string;
export type TextSizePreference = "small" | "medium" | "large";

type OnboardingData = {
  name: string;
  source: string;
  denomination: string;
  translation: string;
  wordFamiliarity: string;
  faithStage: string;
  contentTypes: string[];
  goals: string[];
  interests: string[];
  strugglingWith: string[];
  gratefulFor: string[];
  traditions: string[];
  scriptureInterests: string[];
  calendar: CalendarPreference;
  profileSyncEnabled: boolean;
  traditionsSyncEnabled: boolean;
  theme: ThemePreference;
  appearance: AppearancePreference;
  iconStyle: string;
  textSize: TextSizePreference;
  streakDays: string[];
  habitHelper: string[];
  notificationCount: number;
  notificationStartTime: string; // "HH:mm"
  notificationEndTime: string; // "HH:mm"
  notificationPermissionGranted: boolean;
};

type OnboardingContextValue = {
  data: OnboardingData;
  updateChoices: (change: Partial<Pick<OnboardingData, "goals" | "appearance" | "calendar" | "traditions" | "scriptureInterests" | "profileSyncEnabled" | "traditionsSyncEnabled">>) => void;
  setName: (name: string) => void;
  setSource: (source: string) => void;
  setDenomination: (denomination: string) => void;
  setTranslation: (translation: string) => void;
  setWordFamiliarity: (familiarity: string) => void;
  setFaithStage: (faithStage: string) => void;
  toggleContentType: (contentType: string) => void;
  toggleGoal: (goal: string) => void;
  toggleInterest: (interest: string) => void;
  toggleStrugglingWith: (value: string) => void;
  toggleGratefulFor: (value: string) => void;
  setTheme: (theme: ThemePreference) => void;
  setIconStyle: (iconStyle: string) => void;
  setTextSize: (size: TextSizePreference) => void;
  toggleStreakDay: (day: string) => void;
  toggleHabitHelper: (value: string) => void;
  setNotificationCount: (count: number) => void;
  setNotificationWindow: (startTime: string, endTime: string) => void;
  setNotificationPermissionGranted: (granted: boolean) => void;
};

const initialData: OnboardingData = {
  name: "",
  source: "",
  denomination: "",
  translation: "luther1912",
  wordFamiliarity: "",
  faithStage: "",
  contentTypes: [],
  goals: [],
  interests: [],
  strugglingWith: [],
  gratefulFor: [],
  traditions: [],
  scriptureInterests: [],
  calendar: defaultCalendar,
  profileSyncEnabled: false,
  traditionsSyncEnabled: false,
  theme: "classic",
  appearance: "system",
  iconStyle: "klassisch",
  textSize: "medium",
  streakDays: [],
  habitHelper: [],
  notificationCount: 10,
  notificationStartTime: "09:00",
  notificationEndTime: "22:00",
  notificationPermissionGranted: false,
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
        setDenomination: (denomination) => setData((d) => ({ ...d, denomination })),
        setTranslation: (translation) => setData((d) => ({ ...d, translation })),
        setWordFamiliarity: (wordFamiliarity) => setData((d) => ({ ...d, wordFamiliarity })),
        setFaithStage: (faithStage) => setData((d) => ({ ...d, faithStage })),
        toggleContentType: (contentType) =>
          setData((d) => ({ ...d, contentTypes: toggleInArray(d.contentTypes, contentType) })),
        toggleGoal: (goal) => setData((d) => ({ ...d, goals: toggleInArray(d.goals, goal) })),
        toggleInterest: (interest) =>
          setData((d) => ({ ...d, interests: toggleInArray(d.interests, interest) })),
        toggleStrugglingWith: (value) =>
          setData((d) => ({ ...d, strugglingWith: toggleInArray(d.strugglingWith, value) })),
        toggleGratefulFor: (value) =>
          setData((d) => ({ ...d, gratefulFor: toggleInArray(d.gratefulFor, value) })),
        setTheme: (theme) => setData((d) => ({ ...d, theme })),
        setIconStyle: (iconStyle) => setData((d) => ({ ...d, iconStyle })),
        setTextSize: (textSize) => setData((d) => ({ ...d, textSize })),
        toggleStreakDay: (day) =>
          setData((d) => ({ ...d, streakDays: toggleInArray(d.streakDays, day) })),
        toggleHabitHelper: (value) =>
          setData((d) => ({ ...d, habitHelper: toggleInArray(d.habitHelper, value) })),
        setNotificationCount: (notificationCount) =>
          setData((d) => ({ ...d, notificationCount })),
        setNotificationWindow: (notificationStartTime, notificationEndTime) =>
          setData((d) => ({ ...d, notificationStartTime, notificationEndTime })),
        setNotificationPermissionGranted: (notificationPermissionGranted) =>
          setData((d) => ({ ...d, notificationPermissionGranted })),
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
