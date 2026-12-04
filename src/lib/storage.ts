import AsyncStorage from "@react-native-async-storage/async-storage";
import { Bookmark, FavoriteVerse, VerseRef } from "../types/bible";

/**
 * Lokale Persistenz für Lesezeichen & Favoriten (MVP).
 * In Phase 2 kommt Supabase-Sync dazu, damit das über Geräte hinweg synchron bleibt.
 */

const BOOKMARKS_KEY = "bookmarks";
const FAVORITES_KEY = "favorites";
const ONBOARDING_KEY = "onboarding_profile";

async function readJson<T>(key: string, fallback: T): Promise<T> {
  const raw = await AsyncStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function sameRef(a: VerseRef, b: VerseRef) {
  return a.bookId === b.bookId && a.chapter === b.chapter && a.verse === b.verse;
}

export async function getBookmarks(): Promise<Bookmark[]> {
  return readJson<Bookmark[]>(BOOKMARKS_KEY, []);
}

export async function toggleBookmark(ref: VerseRef): Promise<Bookmark[]> {
  const current = await getBookmarks();
  const exists = current.some((b) => sameRef(b, ref));
  const next = exists
    ? current.filter((b) => !sameRef(b, ref))
    : [...current, { ...ref, createdAt: new Date().toISOString() }];
  await AsyncStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
  return next;
}

export async function getFavorites(): Promise<FavoriteVerse[]> {
  return readJson<FavoriteVerse[]>(FAVORITES_KEY, []);
}

export async function toggleFavorite(
  ref: VerseRef,
  text: string
): Promise<FavoriteVerse[]> {
  const current = await getFavorites();
  const exists = current.some((f) => sameRef(f, ref));
  const next = exists
    ? current.filter((f) => !sameRef(f, ref))
    : [...current, { ...ref, text, createdAt: new Date().toISOString() }];
  await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  return next;
}

export type OnboardingProfile = {
  name: string;
  source: string;
  // Glaubensbezogene Angaben: besondere Kategorie personenbezogener Daten (DSGVO Art. 9).
  // Jede Frage ist einzeln überspringbar; bleibt rein lokal auf dem Gerät.
  denomination: string;
  translation: string;
  wordFamiliarity: string;
  faithStage: string;
  contentTypes: string[];
  goals: string[];
  interests: string[];
  strugglingWith: string[];
  gratefulFor: string[];
  theme: string;
  iconStyle: string;
  textSize: "small" | "medium" | "large";
  streakDays: string[];
  habitHelper: string[];
  notificationCount: number;
  notificationStartTime: string; // "HH:mm"
  notificationEndTime: string; // "HH:mm"
  notificationPermissionGranted: boolean;
  completedAt: string;
};

export async function saveOnboardingProfile(profile: OnboardingProfile) {
  await AsyncStorage.setItem(ONBOARDING_KEY, JSON.stringify(profile));
}

export async function getOnboardingProfile(): Promise<OnboardingProfile | null> {
  return readJson<OnboardingProfile | null>(ONBOARDING_KEY, null);
}
