import { normalizeCalendar, type CalendarPreference } from "../data/calendarOptions";
import { goalOptions, scriptureBooks, scriptureGroups, traditionOptions } from "../data/profileOptions";
import type { AppearancePreference } from "../theme";

export type OnboardingProfile = {
  chatConsent: boolean; chatPerspectives: string[];
  name: string; source: string; religiousDataConsent: boolean; denomination: string;
  translation: string; wordFamiliarity: string; faithStage: string;
  contentTypes: string[]; goals: string[]; interests: string[];
  strugglingWith: string[]; gratefulFor: string[]; streakDays: string[]; habitHelper: string[];
  theme: string; iconStyle: string; textSize: "small" | "medium" | "large";
  appearance: AppearancePreference;
  calendar: CalendarPreference;
  notificationCount: number; completedAt: string;
  notificationStartTime: string; notificationEndTime: string; notificationPermissionGranted: boolean;
  traditions: string[]; scriptureInterests: string[]; profileSyncEnabled: boolean; traditionsSyncEnabled: boolean;
};

type NewFields = "chatConsent" | "chatPerspectives" | "appearance" | "calendar" | "traditions" | "scriptureInterests" | "profileSyncEnabled" | "traditionsSyncEnabled";
export type ProfileInput = Omit<OnboardingProfile, NewFields> & Partial<Pick<OnboardingProfile, NewFields>>;

const legacyGoals: Record<string, string> = {
  "Kapitel lesen": "daily", "Eine tägliche Gewohnheit aufbauen": "daily", "Bibelstellen finden": "search",
  "Bibelfragen stellen": "chat", "Die Bibel besser verstehen": "study", "Durch eine schwierige Zeit gehen": "comfort",
};
const legacyDenominations: Record<string, string> = {
  Katholisch: "catholic", Evangelisch: "protestant", "Evangelisch / Protestantisch": "protestant",
  Orthodox: "orthodox", Freikirchlich: "free-church", "Freikirchlich / Evangelikal": "free-church",
};
const traditions = new Set(traditionOptions.map((option) => option.value));
const goals = new Set(goalOptions.map((option) => option.value));
const scriptures = new Set([...scriptureBooks, ...scriptureGroups].map((option) => option.value));

function strings(value: unknown): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((v): v is string => typeof v === "string"))] : [];
}

export function normalizeProfile(raw: Partial<OnboardingProfile>): OnboardingProfile {
  const religiousDataConsent = raw.religiousDataConsent === true;
  const denomination = religiousDataConsent && typeof raw.denomination === "string" ? raw.denomination : "";
  const legacyTradition = Object.prototype.hasOwnProperty.call(legacyDenominations, denomination)
    ? legacyDenominations[denomination] : undefined;
  const profileSyncEnabled = raw.profileSyncEnabled === true;
  return {
    name: typeof raw.name === "string" ? raw.name.trim().slice(0, 120) : "",
    source: typeof raw.source === "string" ? raw.source.slice(0, 120) : "",
    chatConsent: raw.chatConsent === true,
    chatPerspectives: raw.chatConsent === true ? strings(raw.chatPerspectives).filter((t) => traditions.has(t)) : [],
    denomination, religiousDataConsent, faithStage: religiousDataConsent && typeof raw.faithStage === "string" ? raw.faithStage : "",
    wordFamiliarity: typeof raw.wordFamiliarity === "string" ? raw.wordFamiliarity : "",
    contentTypes: strings(raw.contentTypes),
    goals: [...new Set(strings(raw.goals).map((g) => Object.prototype.hasOwnProperty.call(legacyGoals, g) ? legacyGoals[g] : g))],
    interests: strings(raw.interests), theme: raw.theme ?? "classic", translation: raw.translation ?? "luther1912", iconStyle: raw.iconStyle ?? "klassisch",
    strugglingWith: strings(raw.strugglingWith), gratefulFor: strings(raw.gratefulFor),
    streakDays: strings(raw.streakDays), habitHelper: strings(raw.habitHelper),
    notificationCount: Number.isInteger(raw.notificationCount) ? raw.notificationCount! : 0,
    notificationStartTime: typeof raw.notificationStartTime === "string" ? raw.notificationStartTime : "09:00",
    notificationEndTime: typeof raw.notificationEndTime === "string" ? raw.notificationEndTime : "22:00",
    notificationPermissionGranted: raw.notificationPermissionGranted === true,
    completedAt: raw.completedAt ?? new Date().toISOString(),
    calendar: normalizeCalendar(raw.calendar),
    appearance: raw.appearance === "light" || raw.appearance === "dark" ? raw.appearance : "system",
    textSize: raw.textSize === "large" || raw.textSize === "small" ? raw.textSize : "medium",
    traditions: raw.traditions === undefined && legacyTradition ? [legacyTradition]
      : strings(raw.traditions).filter((t) => traditions.has(t)),
    scriptureInterests: strings(raw.scriptureInterests).filter((s) => scriptures.has(s)),
    profileSyncEnabled, traditionsSyncEnabled: profileSyncEnabled && raw.traditionsSyncEnabled === true,
  };
}

export function remoteProfile(p: OnboardingProfile) {
  return { name: p.name, source: p.source, goals: p.goals.filter((g) => goals.has(g)),
    calendar: p.calendar, textSize: p.textSize, theme: p.theme, translation: p.translation, scriptureInterests: p.scriptureInterests,
    traditionsSyncEnabled: p.traditionsSyncEnabled, traditions: p.traditionsSyncEnabled ? p.traditions : [] };
}

export type RemoteFields = ReturnType<typeof remoteProfile>;
export function changedFields(before: RemoteFields, next: RemoteFields): Partial<RemoteFields> {
  const patch = Object.fromEntries(Object.entries(next).filter(([key, value]) =>
    JSON.stringify(before[key as keyof RemoteFields]) !== JSON.stringify(value)));
  if ("traditions" in patch) patch.traditionsSyncEnabled = next.traditionsSyncEnabled;
  return patch;
}
