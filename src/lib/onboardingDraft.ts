import AsyncStorage from "@react-native-async-storage/async-storage";
import { createOnboardingProfile } from "./profile";
import { normalizeProfile, type OnboardingProfile } from "./profileData";

export const onboardingSteps = [
  "welcome", "journey-verse", "name", "summary", "source", "verse-1", "denomination", "translation",
  "faith-stage", "content-type", "goals-intro", "goals", "interests", "struggling-with", "grateful-for",
  "verse-2", "habit-helper", "verse-3", "home-widgets-intro", "notification-setup", "bible-chat-demo",
  "paywall-intro", "paywall-reminder", "paywall-plans",
] as const;
export type OnboardingStep = typeof onboardingSteps[number];
export function isOnboardingStep(value: unknown): value is OnboardingStep {
  return onboardingSteps.some((step) => step === value);
}

type DraftPreferences = { planPreference: "monthly" | "yearly"; trialReminderRequested: boolean; demoListened: boolean };
export type OnboardingData = Omit<OnboardingProfile, "completedAt" | "chatConsent" | "chatPerspectives"> & DraftPreferences;
type Draft = { step: OnboardingStep; data: OnboardingData };
type State = { draft: Draft | null; error: string };
const key = "onboarding_draft_v1";
const listeners = new Set<() => void>();
let state: State = { draft: null, error: "" };
let loading: Promise<Draft> | null = null;
let writing = Promise.resolve();
let completion: Promise<void> | null = null;

function readData(raw: Partial<OnboardingData>): OnboardingData {
  const p = normalizeProfile(raw);
  return {
    name: p.name, source: p.source, translation: p.translation, goals: p.goals, interests: p.interests,
    denomination: p.denomination, religiousDataConsent: p.religiousDataConsent, faithStage: p.faithStage,
    faithExperience: p.faithExperience, contentTypes: p.contentTypes, strugglingWith: p.strugglingWith,
    gratefulFor: p.gratefulFor, habitHelper: p.habitHelper, traditions: p.traditions, scriptureInterests: p.scriptureInterests,
    theme: p.theme, iconStyle: p.iconStyle, textSize: p.textSize, calendar: p.calendar, appearance: p.appearance,
    profileSyncEnabled: p.profileSyncEnabled, traditionsSyncEnabled: p.traditionsSyncEnabled,
    notificationCount: p.notificationCount, notificationTimes: p.notificationTimes,
    planPreference: raw.planPreference === "monthly" ? "monthly" : "yearly",
    trialReminderRequested: raw.trialReminderRequested === true, demoListened: raw.demoListened === true,
  };
}

export const initialOnboardingData = readData({});
export const getDraftState = () => state;

export function subscribeToDraft(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function publish(draft: Draft | null, error = "") {
  state = { draft, error };
  listeners.forEach((listener) => listener());
}

export async function getOnboardingDraft(): Promise<Draft> {
  if (state.draft) return state.draft;
  if (!loading) loading = AsyncStorage.getItem(key).then((value) => {
    let saved: Partial<Draft> | null = null;
    if (value) {
      try { saved = JSON.parse(value); } catch { /* Start again if the stored JSON is invalid. */ }
    }
    const draft: Draft = {
      step: isOnboardingStep(saved?.step) ? saved.step : "welcome",
      data: readData(saved?.data ?? {}),
    };
    publish(draft);
    return draft;
  }).catch((error) => {
    publish(null, "Der lokale Onboarding-Entwurf konnte nicht geladen werden.");
    throw error;
  }).finally(() => { loading = null; });
  return loading;
}

function persist(draft: Draft) {
  const operation = writing.then(async () => {
    if (state.draft !== draft) return;
    await AsyncStorage.setItem(key, JSON.stringify(draft));
    if (state.draft === draft && state.error) publish(draft);
  });
  writing = operation.catch(() => {
    if (state.draft === draft) publish(draft, "Der Fortschritt konnte auf diesem Gerät nicht gespeichert werden.");
  });
  return operation;
}

function change(draft: Draft) {
  if (completion) return;
  publish(draft);
  void persist(draft).catch(() => undefined);
}

export function updateDraftData(fields: Partial<OnboardingData>) {
  const draft = state.draft;
  if (draft) change({ ...draft, data: { ...draft.data, ...fields } });
}

export function setDraftStep(step: OnboardingStep) {
  const draft = state.draft;
  if (draft && draft.step !== step) change({ ...draft, step });
}

export async function retryOnboardingDraft() {
  if (state.draft) await persist(state.draft);
  else await getOnboardingDraft();
}

export function completeOnboardingDraft(): Promise<void> {
  if (!completion) completion = finish().catch((error) => {
    completion = null;
    throw error;
  });
  return completion;
}

async function finish() {
  const draft = await getOnboardingDraft();
  if (!draft.data.demoListened) throw new Error("Höre zuerst die Beispielantwort im Bibelchat an.");
  await writing;
  await createOnboardingProfile({
    ...draft.data, completedAt: new Date().toISOString(),
    religiousDataConsent: false, chatConsent: false, profileSyncEnabled: false, traditionsSyncEnabled: false,
  });
  await AsyncStorage.removeItem(key);
  // Keep the mounted route stable until navigation finishes, without keeping the survey in memory.
  publish({ step: draft.step, data: { ...initialOnboardingData, demoListened: true } });
}
