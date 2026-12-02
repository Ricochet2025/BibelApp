import AsyncStorage from "@react-native-async-storage/async-storage";
import { isEdition, type HistoricalEdition } from "../data/readingEditions";
import { Bookmark, FavoriteVerse, VerseRef } from "../types/bible";

/**
 * Lokale Persistenz für Lesezeichen & Favoriten (MVP).
 * In Phase 2 kommt Supabase-Sync dazu, damit das über Geräte hinweg synchron bleibt.
 */

const BOOKMARKS_KEY = "bookmarks";
const FAVORITES_KEY = "favorites";
const READING_KEY = "reading_position";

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

// Each list update reads its predecessor's committed state, including rapid taps.
const pending = new Map<string, Promise<unknown>>();
function changeList<T extends VerseRef>(key: string, entry: T): Promise<T[]> {
  const operation = (pending.get(key) ?? Promise.resolve()).catch(() => undefined).then(async () => {
    const current = await readJson<T[]>(key, []);
    const next = current.some((item) => sameRef(item, entry))
      ? current.filter((item) => !sameRef(item, entry)) : [...current, entry];
    await AsyncStorage.setItem(key, JSON.stringify(next));
    return next;
  });
  pending.set(key, operation);
  return operation;
}

export function getBookmarks() { return readJson<Bookmark[]>(BOOKMARKS_KEY, []); }
export function getFavorites() { return readJson<FavoriteVerse[]>(FAVORITES_KEY, []); }

export function toggleBookmark(ref: VerseRef) {
  return changeList<Bookmark>(BOOKMARKS_KEY, { ...ref, createdAt: new Date().toISOString() });
}
export function toggleFavorite(ref: VerseRef, text: string) {
  return changeList<FavoriteVerse>(FAVORITES_KEY, { ...ref, text, createdAt: new Date().toISOString() });
}
export type ReadingPosition = VerseRef | { edition: HistoricalEdition; bookId: string; section: number };

export async function getReadingPosition(): Promise<ReadingPosition | null> {
  const position = await readJson<ReadingPosition | null>(READING_KEY, null);
  if (!position || typeof position !== "object" || typeof position.bookId !== "string") return null;
  if ("edition" in position) {
    return isEdition(position.edition) && Number.isInteger(position.section) && position.section >= 0 ? position : null;
  }
  return Number.isInteger(position.chapter) && Number.isInteger(position.verse)
    && position.chapter > 0 && position.verse > 0 ? position : null;
}
export function saveReadingPosition(ref: ReadingPosition) {
  return AsyncStorage.setItem(READING_KEY, JSON.stringify(ref));
}

export { getOnboardingProfile, saveOnboardingProfile, updateOnboardingProfile, useProfile,
  useProfileSyncStatus, retryProfileSync } from "./profile";
export type { OnboardingProfile } from "./profileData";
